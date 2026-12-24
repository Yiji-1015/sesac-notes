"""백엔드 > 배포와 실행 환경 > Docker Compose (2부 Day05 2026-12-24).
compose.yaml 을 단계 k 까지만 써서 실제로 켠다. Docker Desktop 이 켜져 있어야 한다.
임시 폴더의 Compose 프로젝트 docker_compose 만 만들고, 끝나면 그 컨테이너, 볼륨, 이미지를 지운다.
실행: python tools/pages/docker_compose.py
"""
import json
import shutil
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import notes_docker as D  # noqa: E402
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
EX = K.ROOT / "examples" / "docker_compose"
FILE = "compose.yaml"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
outs, anon = {}, set()
D.must_be_free("container", "docker_compose-db-1", "docker_compose-app-1")
D.must_be_free("image", "docker_compose-app")
D.must_be_free("volume", "docker_compose_memo-data")
wd = D.folder(EX)
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))  # noqa: E731


def dc(*args, ok=True):
    return D.sh("docker", "compose", *args, cwd=wd, ok=ok)


def write(k, patch=None):
    text = "\n".join(c["t"] for c in code if c["s"] <= k) + "\n"
    for a, b in patch or []:
        assert a in text, a
        text = text.replace(a, b)
    (wd / FILE).write_text(text, encoding="utf-8")


def up():
    """켜고, 이번 DB 컨테이너가 쓰는 볼륨 이름을 기억한다 (끝나고 내가 만든 것만 지우려고)."""
    t = time.time()
    dc("up", "-d")
    sec = time.time() - t
    m = json.loads(D.sh("docker", "inspect", "docker_compose-db-1", "--format", "{{json .Mounts}}"))
    anon.update(x["Name"] for x in m if x["Type"] == "volume")
    return sec, [x["Name"] for x in m]


def state(service):
    return D.sh("docker", "inspect", f"docker_compose-{service}-1", "--format", "{{.State.Status}}")


def settle(service, want, sec=10):
    end = time.time() + sec
    while state(service) != want and time.time() < end:
        time.sleep(0.3)
    return state(service)


def err_line(word):
    return next(x.split("|", 1)[1].strip() for x in dc("logs", "app").splitlines() if word in x)


try:
    dc("build", "-q")
    # ---------- ① ----------
    write(1)
    up()
    for _ in range(40):
        v = dc("exec", "db", "psql", "-U", "postgres", "-h", "127.0.0.1", "-Atc", "SHOW server_version", ok=False)
        if v.startswith("18"):
            break
        time.sleep(0.5)
    ports = D.sh("docker", "ps", "--filter", "name=^docker_compose-db-1$", "--format", "{{.Ports}}")
    S.claim(v.startswith("18") and "->" not in ports, "① PostgreSQL 18이 켜졌고 내 PC로 열린 포트는 없다")
    outs["s1"] = S.box("① DB 하나 켜기", [("> docker compose up -d", 1), "> docker compose exec db psql -U postgres -c \"SHOW server_version\"", ("server_version: " + v, 2)],
                       ["<code>compose.yaml</code>이 있는 폴더에서 실행해요. 처음에는 이미지를 내려받느라 시간이 걸려요.", "컨테이너 안의 <code>psql</code>로 물어본 답이에요. 내 PC에는 PostgreSQL을 설치하지 않아도 돼요."])
    # ---------- ② ----------
    write(2)
    up()
    a0 = D.ask("/memos")
    a1 = D.ask("/memos", {"text": "milk"})
    S.claim(a0 == [] and a1 == ["milk"], "② 앱이 DB에 저장하고 읽는다")
    outs["s2"] = S.box("② 앱을 더해서 다시 켜기", [("> docker compose up -d", 1), '> curl.exe -X POST "http://localhost:8000/memos?text=milk"', (j(a1), 2)], ["DB는 이미 켜져 있으니 그대로 두고, 앱만 빌드해서 켜요.", "앱이 DB에 저장하고 다시 읽어 온 메모예요."])
    write(2, [("@db:5432", "@localhost:5432")])
    up()
    S.claim(settle("app", "exited") == "exited", "② localhost로 적으면 앱이 꺼진다")
    lh = err_line("hostaddr: '127.0.0.1'")
    S.claim("Connection refused" in lh, "② localhost는 연결 거부")
    outs["local"] = S.box("DB 주소를 localhost로 적으면", [("app 컨테이너: 꺼짐", 0, "bad"), (lh[lh.index("connection to server"):], 0, "bad")], ["DB는 멀쩡히 켜져 있어요. 앱이 엉뚱한 곳을 두드렸어요."])
    # ---------- ③ ----------
    dc("down")
    write(2)
    up()
    S.claim(settle("app", "exited") == "exited" and state("db") == "running", "③ 처음부터 함께 켜면 앱이 먼저 연결하다 꺼진다")
    cold = err_line("port 5432 failed")
    S.claim("Connection refused" in cold, "③ 준비 안 된 DB는 연결 거부")
    outs["cold"] = S.table("모두 지우고 처음부터 함께 켜면", ["컨테이너", "상태"], [["db", "켜짐"], ["app", "<span class=\"bad\">꺼짐</span>: <code>port 5432 failed: Connection refused</code>"]], ["②에서는 DB가 먼저 켜져 있어서 됐어요. 파일은 한 글자도 바뀌지 않았는데 결과가 달라졌어요."])
    dc("down")
    write(3)
    sec, _ = up()
    b0 = D.ask("/memos")
    S.claim(b0 == [] and state("app") == "running", "③ 기다리면 앱이 켜진다")
    outs["s3"] = S.table("③ 기다리게 한 뒤, 다시 처음부터 함께 켜면", ["컨테이너", "상태"], [["db", "켜짐, 준비됨(healthy)"], ["app", "<b class=\"newf\">켜짐</b>"]], [f"앱은 DB가 준비됐다는 답을 받은 뒤에 켜졌어요. 모두 켜지는 데 {sec:.1f}초 걸렸어요."])
    # ---------- ④ ----------
    D.ask("/memos", {"text": "milk"})
    _, vol_a = up()
    dc("down")
    _, vol_b = up()
    lost = D.ask("/memos")
    S.claim(lost == [] and vol_a != vol_b, "④ 볼륨 이름이 없으면 새 저장 공간으로 시작해 빈 목록")
    dc("down")
    write(4)
    _, vol_c = up()
    D.ask("/memos", {"text": "milk"})
    dc("down")
    _, vol_d = up()
    kept = D.ask("/memos")
    S.claim(kept == ["milk"] and vol_c == vol_d == ["docker_compose_memo-data"], "④ 이름 붙인 볼륨은 다시 이어진다")
    dc("down", "-v")
    up()
    wiped = D.ask("/memos")
    S.claim(wiped == [], "④ down -v 는 볼륨까지 지운다")
    outs["s4"] = S.table("④ milk를 저장한 뒤", ["compose.yaml", "한 일", "메모"], [["③까지", "<code>down</code> 뒤 <code>up -d</code>", f"<span class=\"bad\"><code>{j(lost)}</code></span>"], ["④까지", "<code>down</code> 뒤 <code>up -d</code>", f"<b class=\"newf\"><code>{j(kept)}</code></b>"], ["④까지", "<code>down -v</code> 뒤 <code>up -d</code>", f"<span class=\"bad\"><code>{j(wiped)}</code></span>"]],
                         ["컨테이너가 지워지면서 메모가 안 보여요.", "컨테이너는 새것인데 메모는 그대로예요.", "<code>-v</code>는 볼륨까지 지우라는 뜻이에요. 되돌릴 수 없어요."])
    pgv = v
    versions = D.sh("docker", "version", "--format", "{{.Server.Version}}"), D.sh("docker", "compose", "version", "--short")
finally:
    dc("down", "-v", ok=False)
    left = set(D.sh("docker", "volume", "ls", "-q").split()) & anon
    if left:
        D.sh("docker", "volume", "rm", *left, ok=False)
    D.sh("docker", "rmi", "docker_compose-app", ok=False)
    shutil.rmtree(wd.parent, ignore_errors=True)

outs["final"] = S.table("compose.yaml 네 덩어리", ["단계", "하는 일", "없으면"], [["<b>① DB</b>", "공식 이미지로 PostgreSQL 켜기", "저장할 곳이 없어요"], ["<b>② 앱</b>", "이름 <code>db</code>로 DB에 연결", "둘이 따로 놀아요"], ["③ 기다리기", "DB가 준비된 뒤 앱 켜기", "처음 켤 때 앱이 꺼져요"], ["<b>④ 볼륨</b>", "데이터를 컨테이너 밖에 두기", "컨테이너를 지우면 메모가 사라져요"]], ["다 쓰면 <code>docker compose up -d</code> 한 줄로 모두 켜져요."])
flow = [[1, "DB", "postgres", "image"], [2, "앱", "main.py", "build"], [3, "순서", "준비되면 시작", "healthcheck"], [4, "데이터", "memo-data", "volumes"]]
env = f"Docker Engine {versions[0]}, Docker Compose {versions[1]} (Docker Desktop, Windows 11), PostgreSQL {pgv} (postgres:18-alpine)"
S.save(K.ROOT / "topics" / "backend" / "docker-compose-data.js", {"code": code, "names": names, "range": [1, 4], "outs": outs, "flow": flow, "env": env})

read = lambda f: K.escape((EX / f).read_text(encoding="utf-8").strip())  # noqa: E731
why = f"""<p><b>이 쪽의 질문은 하나예요. 앱과 DB를 함께 켜고, 컨테이너를 지워도 데이터를 남기려면?</b></p>
<p>앱은 메모를 PostgreSQL에 저장하는 작은 API예요. DB 주소는 코드에 적지 않고 <code>DATABASE_URL</code>이라는 환경 변수에서 읽어요.</p>
<pre><code>{read("main.py")}</code></pre>
<p>앱을 이미지로 만드는 파일은 이거예요. 앱 하나를 담는 방법은 <a href="docker.html">Docker 기초</a>에서 한 줄씩 다뤄요.</p>
<pre><code>{read("Dockerfile")}</code></pre>
<p>이제 켤 것이 둘이에요. 하나씩 켜려면 둘을 이어 줄 네트워크를 만들고, DB를 켜고, 비밀번호와 주소를 옵션으로 길게 적어 앱을 켜야 해요. 다음에 켤 때도 그 명령을 그대로 기억해야 하고요.</p>
<p><b>Docker Compose</b>는 그 내용을 <code>compose.yaml</code> 파일 하나에 적어 두고 한 명령으로 켜고 꺼요.</p>
"""
whole = f"""<p>상자를 누르면 그 단계로 가요. 오른쪽에서 자라는 건 <code>compose.yaml</code>이에요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "이미 만들어진 PostgreSQL 이미지를 골라 켜요. 설치 과정이 없어요.",
           K.idea("<code>services</code> 아래에 켤 것을 하나씩 적어요. 서비스 하나가 컨테이너 하나예요. 이름은 내가 정하는데, 여기서는 <code>db</code>예요. 이 이름은 다음 단계에서 주소로 쓰여요.")
           + K.result("s1")
           + K.code_table([("image: postgres:18-alpine", "내려받아 쓸 이미지. alpine은 작은 Linux로 만든 판이에요"), ("POSTGRES_PASSWORD", "이 이미지가 처음 켜질 때 읽어 관리자 비밀번호로 정하는 환경 변수. 없으면 켜지지 않아요"), ("up -d", "파일에 적힌 것을 뒤에서 모두 켜기"), ("exec db …", "켜져 있는 <code>db</code> 컨테이너 안에서 명령 실행")]), "s1"),
    K.step(2, names[2], "앱을 두 번째 서비스로 더해요. 앱은 DB를 <code>db</code>라는 이름으로 찾아요.",
           K.idea("Compose는 같은 파일에 적힌 서비스들을 하나의 네트워크에 넣어 줘요. 그 안에서는 서비스 이름이 곧 주소예요. 사내 전화에서 번호 대신 부서 이름으로 거는 것과 같아요.")
           + K.result("s2")
           + K.code_table([("build: .", "내려받는 대신 이 폴더의 Dockerfile로 만들기"), ("postgresql://postgres:memo-pass@db:5432/postgres", "사용자:비밀번호@<b>주소</b>:포트/DB 이름")])
           + "<h4>localhost라고 적으면</h4><p>내 PC에서 개발할 때 쓰던 <code>localhost</code>를 그대로 두면 앱이 켜지지 않아요.</p>" + K.out("local")
           + "<p><code>localhost</code>는 \"나 자신\"이에요. 앱 컨테이너에게 나 자신은 앱 컨테이너고, 그 안에는 PostgreSQL이 없어요.</p>"
           + "<p><code>ports</code>는 앱에만 적었어요. 컨테이너끼리는 포트를 열지 않아도 통해요. DB까지 밖에 열 필요가 없고, 내 PC에 이미 PostgreSQL이 5432번을 쓰고 있어도 부딪히지 않아요.</p>", "s2"),
    K.step(3, names[3], "DB가 연결을 받을 준비가 됐는지 확인하고, 그다음에 앱을 켜요.",
           K.idea("가게 불이 켜졌다고 바로 주문을 받는 건 아니에요. DB 컨테이너도 켜진 뒤 데이터 폴더를 만들고 준비하는 데 몇 초가 걸려요. 앱은 그보다 빨리 켜져서 문을 두드려요.")
           + K.out("cold")
           + "<p>그래서 두 가지를 적어요. <code>healthcheck</code>는 준비됐는지 묻는 방법이고, <code>depends_on</code>은 누구를 기다릴지예요.</p>" + K.result("s3")
           + K.code_table([("pg_isready", "PostgreSQL에 들어 있는 확인 명령. 연결을 받을 수 있으면 성공해요"), ("-h 127.0.0.1", "처음 준비하는 동안 이 이미지는 컨테이너 안에서만 통하는 임시 DB를 잠깐 켜요. 네트워크로 물어야 진짜로 켜진 걸 알 수 있어요"), ("interval, retries", "1초마다 묻고, 30번 이어서 실패하면 문제가 있다고 봐요"), ("condition: service_healthy", "켜질 때까지가 아니라 <b>준비될 때까지</b> 기다려요. <code>depends_on</code>에 이름만 적으면 켜지는 순서만 지켜요")]), "s3"),
    K.step(4, names[4], "DB가 파일을 쓰는 폴더를 이름 있는 저장 공간에 이어요. 컨테이너를 지워도 메모가 남아요.",
           K.idea("컨테이너는 언제든 지우고 새로 만드는 것이에요. 이미지를 새 판으로 바꿀 때도 그렇게 해요. 그러니 남길 데이터는 컨테이너 안에 두지 않고, Docker가 따로 관리하는 저장 공간인 <b>볼륨</b>(volume)에 둬요. 노트북을 바꿔도 외장 하드를 옮겨 꽂으면 파일이 그대로인 것과 같아요.")
           + K.result("s4")
           + K.code_table([("memo-data:/var/lib/postgresql", "볼륨 이름:컨테이너 안의 폴더"), ("volumes: (맨 아래)", "이 파일에서 쓸 볼륨 이름 등록. 값은 비워 둬도 돼요")])
           + K.more("③까지의 메모는 정말 지워졌을까", "이 이미지는 볼륨을 적지 않아도 이름 없는 볼륨을 하나 만들어 써요. <code>down</code>을 해도 그 볼륨은 디스크에 남지만, 새 컨테이너는 또 다른 볼륨으로 시작해서 옛 메모를 찾지 못해요. 이름을 붙이면 다음에도 같은 볼륨을 이어요.")
           + K.more("볼륨과 폴더 연결", "<code>./data:/app/data</code>처럼 왼쪽에 내 PC의 폴더를 적으면 그 폴더를 그대로 이어요(<b>bind mount</b>). 편집 중인 코드나 설정 파일처럼 내가 직접 열어 볼 것에 써요. DB 파일처럼 직접 열 일이 없는 것은 볼륨에 둬요."), "s4"),
]
practice = [
    ("비밀번호를 파일에서 빼기", "<code>compose.yaml</code>에 <code>${POSTGRES_PASSWORD}</code>라고 적고 값은 같은 폴더의 <code>.env</code>에 둬요. Compose가 알아서 채워요. <code>.env</code>는 git에 올리지 않아요. 여기서는 흐름이 보이게 연습용 값을 그대로 적었어요."),
    ("비밀번호를 바꿨는데 안 될 때", "<code>POSTGRES_PASSWORD</code>는 볼륨이 비어 있는 <b>첫 실행</b>에만 읽어요. 이미 만들어진 DB는 <code>ALTER USER</code>로 바꿔요."),
    ("코드를 고쳤을 때", "<code>docker compose up -d --build</code>로 켜요. <code>--build</code>가 없으면 전에 만든 이미지를 그대로 써요."),
    ("무엇이 잘못됐는지 볼 때", "<code>docker compose ps -a</code>로 꺼진 것을 찾고, <code>docker compose logs app</code>으로 오류를 읽어요."),
    ("PostgreSQL 17 이하를 쓸 때", "연결할 폴더가 <code>/var/lib/postgresql/data</code>예요. 18부터 한 칸 위로 바뀌어서, 옛 예제를 그대로 옮기면 어긋나요."),
    ("백업", "볼륨은 같은 PC 안에만 있어요. <code>docker compose exec db sh -c \"pg_dump -U postgres &gt; /tmp/memo.sql\"</code>로 파일을 만들고 <code>docker compose cp db:/tmp/memo.sql .</code>로 꺼내요."),
    ("켜져 있는 중에 DB가 끊길 때", "③은 처음 켤 때만 지켜 줘요. 여기 앱은 연결 하나를 계속 써서, DB가 다시 켜지면 앱도 다시 켜야 해요. 실제 서비스는 끊긴 연결을 새로 맺어 주는 연결 풀을 써요(<a href=\"fastapi-postgres.html\">FastAPI와 PostgreSQL 연동</a>)."),
]
K.build(
    K.ROOT / "topics" / "backend" / "docker-compose.html", title="Docker Compose: 앱과 DB를 함께 켜기", h1="Docker Compose: 앱과 DB를 함께 켜기",
    track="백엔드", crumb="백엔드 &gt; 배포와 실행 환경",
    one_line="<b>Docker Compose</b>는 함께 켜야 하는 컨테이너들을 파일 하나에 적어 두고 <b>한 명령으로</b> 켜고 끄는 도구예요. 서로는 이름으로 찾고, 남길 데이터는 <b>볼륨</b>에 둬요.",
    why=why, whole=whole, steps=steps, code_file=f"examples/docker_compose/{FILE}", practice=practice,
    libs=[("①", "<code>docker compose up -d</code>", "파일에 적힌 것을 모두 켜기. 이미 켜진 것은 바뀐 것만 새로 만들어요"), ("①", "<code>docker compose exec 서비스 명령</code>", "켜진 컨테이너 안에서 실행"), ("②", "<code>docker compose logs 서비스</code>", "앱이 남긴 글 보기"),
          ("④", "<code>docker compose down</code>", "컨테이너와 네트워크 지우기. 이름 있는 볼륨은 남아요"), ("④", "<code>docker compose down -v</code>", "볼륨까지 지우기")],
    libs_note="이 쪽은 파이썬 라이브러리 대신 Docker 명령을 정리했어요.",
    next_rows=[("<a href=\"docker.html\">Docker 기초</a>", "앱 하나를 이미지로 만드는 법"), ("<a href=\"postgres.html\">PostgreSQL 입문</a>", "켠 DB에서 쓰는 SQL"), ("<a href=\"service-flow.html\">로직 밖에서 서비스를 완성하기</a>", "DB 주소 같은 설정을 코드에서 빼는 이유")],
    sources=[
        "다루는 범위: 2부 Day05 (2026-12-24) 중 Compose, 서비스 이름, 준비 확인, 볼륨. GPU 설정과 클라우드 배포는 다루지 않았어요",
        "예제: <code>examples/docker_compose/</code>의 <code>compose.yaml</code>, <code>Dockerfile</code>, <code>main.py</code>, <code>requirements.txt</code>",
        f"결과 값: <code>tools/pages/docker_compose.py</code>가 <code>compose.yaml</code>을 단계마다 실제로 켜고 끈 결과 ({env})",
        "공식 문서: <a href=\"https://docs.docker.com/compose/\">Docker Compose</a>, <a href=\"https://docs.docker.com/compose/how-tos/startup-order/\">Control startup order</a>, <a href=\"https://docs.docker.com/engine/storage/volumes/\">Volumes</a>, <a href=\"https://hub.docker.com/_/postgres\">postgres 이미지</a>",
    ],
)
print("완료", env)
