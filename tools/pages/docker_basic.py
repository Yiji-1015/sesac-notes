"""백엔드 > 배포와 실행 환경 > Docker 기초 (2부 Day05 2026-12-24).
Dockerfile 을 단계 k 까지만 써서 실제로 빌드하고 실행한다. Docker Desktop 이 켜져 있어야 한다.
이미지 memo 와 컨테이너 memo 를 만들고 마지막에 지운다 (tools/notes_docker.py).
실행: python tools/pages/docker_basic.py
"""
import re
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
EX = K.ROOT / "examples" / "docker_basic"
FILE = "Dockerfile"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
outs = {}
D.must_be_free("container", "memo")
D.must_be_free("image", "memo")
wd = D.folder(EX)


def upto(k):
    return "\n".join(c["t"] for c in code if c["s"] <= k) + "\n"


def build(dockerfile):
    """빌드하고 (줄 → CACHED 또는 걸린 시간, 전체 초)를 돌려준다."""
    (wd / FILE).write_text(dockerfile, encoding="utf-8")
    t = time.time()
    log = D.sh("docker", "build", "--progress=plain", "-t", "memo", ".", cwd=wd)
    sec = time.time() - t
    head = dict(re.findall(r"^#(\d+) \[\d+/\d+\] (.+)$", log, re.M))
    end = dict(re.findall(r"^#(\d+) (CACHED|DONE [\d.]+s)$", log, re.M))
    return [(re.sub(r"@sha256:\w+", "", h).replace("docker.io/library/", ""), end.get(n, "")) for n, h in head.items()], sec


def once(*cmd):
    return D.sh("docker", "run", "--rm", "memo", *cmd)


def start(*opts, cmd=()):
    D.sh("docker", "rm", "-f", "memo", ok=False)
    D.sh("docker", "run", "-d", "--name", "memo", *opts, "memo", *cmd)


def cached(rows, word):
    return next(v for h, v in rows if word in h) == "CACHED"


def show(v):
    return "저장해 둔 것을 씀 (CACHED)" if v == "CACHED" else v.replace("DONE ", "").replace("s", "초") + " 걸려 새로 실행"


try:
    # ---------- ① ----------
    build(upto(1))
    here = sys.version.split()[0]
    py = once("python", "--version")
    osname = re.search(r'PRETTY_NAME="(.+)"', once("sh", "-c", "cat /etc/os-release")).group(1)
    pip1 = [x.split()[0] for x in once("pip", "list", "--disable-pip-version-check").splitlines()[2:]]
    S.claim(pip1 == ["pip"] and here not in py and once("pwd") == "/app", "① 라이브러리는 pip뿐이고, 내 PC와 다른 Python, 시작 위치는 /app")
    outs["s1"] = S.table("① 바탕 이미지로 만든 컨테이너 안", ["확인한 것", "명령", "결과"], [
        ["운영체제", "<code>docker run --rm memo sh -c \"cat /etc/os-release\"</code>", osname], ["Python", "<code>docker run --rm memo python --version</code>", f"{py} (내 PC는 {here})"],
        ["설치된 라이브러리", "<code>docker run --rm memo pip list</code>", "pip 하나뿐"]],
        ["Windows에서 명령을 쳤는데 답한 건 Linux예요.", "내 PC에 깔린 Python과 버전이 달라요. 컨테이너는 내 PC의 Python을 쓰지 않아요.", "FastAPI가 없으니 아직 앱을 켤 수 없어요."])
    # ---------- ② ----------
    build(upto(2))
    fa = re.search(r"Version: (.+)", once("pip", "show", "fastapi")).group(1)
    ls2 = once("ls").split()
    n2 = len(once("pip", "list", "--disable-pip-version-check").splitlines()) - 2
    S.claim(ls2 == ["requirements.txt"], "② 폴더에는 requirements.txt 하나")
    outs["s2"] = S.table("② 다시 빌드한 뒤", ["확인한 것", "명령", "결과"], [["FastAPI", "<code>docker run --rm memo pip show fastapi</code>", f"{fa} 설치됨"], ["전체 라이브러리", "<code>docker run --rm memo pip list</code>", f"{n2}개"], ["파일", "<code>docker run --rm memo ls</code>", "<code>requirements.txt</code>"]],
                         ["내 PC가 아니라 이미지 안에 설치됐어요. 이 이미지로 만드는 컨테이너는 모두 FastAPI를 가지고 시작해요.", "내 폴더에는 <code>main.py</code>도 있지만 이미지에는 없어요. <code>COPY</code>에 적은 것만 들어가요."])
    # ---------- ③ ----------
    build(upto(3))
    S.claim(once("ls").split() == ["main.py", "requirements.txt"], "③ main.py 가 들어갔다")
    outs["s3"] = S.box("③ 이미지 안의 파일", ["> docker build -t memo .", "> docker run --rm memo ls", ("main.py", 1), "requirements.txt"], ["방금 들어간 앱 코드예요."])
    src = (EX / "main.py").read_text(encoding="utf-8")
    bad_df = "FROM python:3.13-slim\nWORKDIR /app\nCOPY . .\nRUN pip install --no-cache-dir -r requirements.txt\n"
    res = {}
    for label, df in (("라이브러리 먼저", upto(3)), ("한꺼번에", bad_df)):
        (wd / "main.py").write_text(f"{src}\n# 고치기 전 {time.time()}\n", encoding="utf-8")
        build(df)
        (wd / "main.py").write_text(f"{src}\n# 한 줄 고침 {time.time()}\n", encoding="utf-8")
        rows, sec = build(df)
        res[label] = (rows, sec)
    (wd / "main.py").write_text(src, encoding="utf-8")
    good, bad = res["라이브러리 먼저"], res["한꺼번에"]
    S.claim(cached(good[0], "RUN pip") and not cached(bad[0], "RUN pip") and good[1] < bad[1], "③ 라이브러리를 먼저 두면 다시 설치하지 않고 더 빠르다")
    outs["cache"] = S.table("main.py만 한 줄 고치고 다시 빌드하면", ["", "지금 순서 (②, ③을 나눔)", "<code>COPY . .</code> 다음에 설치"], [
        ["<code>pip install</code>", show(next(v for h, v in good[0] if "RUN pip" in h)), f"<span class=\"bad\">{show(next(v for h, v in bad[0] if 'RUN pip' in h))}</span>"], ["빌드 전체", f"{good[1]:.1f}초", f"{bad[1]:.1f}초"]],
        ["라이브러리가 두 개뿐인데도 차이가 나요. PyTorch처럼 큰 라이브러리면 고칠 때마다 몇 GB를 다시 받아요."])
    # ---------- ④ ----------
    build(upto(4))
    start("-p", "8000:8000")
    first = D.ask()
    added = D.ask("/memos", {"text": "milk"})
    S.claim(first["os"] == "Linux" and first["memos"] == [] and added["memos"] == ["milk"], "④ Linux에서 돌고 메모가 추가된다")
    ps = D.sh("docker", "ps", "--filter", "name=^memo$", "--format", "{{.Names}}|{{.Image}}|{{.Status}}|{{.Ports}}").split("|")
    import json
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))  # noqa: E731
    outs["s4"] = S.box("④ 빌드하고 켜서 요청하기", ["> docker build -t memo .", ("> docker run -d --name memo -p 8000:8000 memo", 1), "> curl.exe http://localhost:8000/", (j(first), 2), '> curl.exe -X POST "http://localhost:8000/memos?text=milk"', (j(added), 3)],
                       ["컨테이너가 켜지고, 시작 명령이 저절로 실행돼요.", "내 PC의 브라우저나 <code>curl</code>에서 요청했는데, 답한 앱은 Linux 안에 있어요.", "메모가 컨테이너 안의 <code>memos.txt</code>에 적혔어요."])
    # 고친 코드는 저절로 반영되지 않는다
    (wd / "main.py").write_text(src.replace('"memos": memos}', '"memos": memos, "count": len(memos)}'), encoding="utf-8")
    old = D.ask()
    D.sh("docker", "restart", "memo")
    again = D.ask()
    build(upto(4))
    built = D.ask()
    start("-p", "8000:8000")
    new = D.ask()
    S.claim("count" not in old and "count" not in again and "count" not in built and "count" in new, "④ 다시 빌드하고 컨테이너를 새로 만들어야 고친 코드가 보인다")
    outs["edit"] = S.table("main.py가 count도 답하게 고친 뒤", ["한 일", "답에 count가 있나"], [["파일만 저장", "없음"], ["<code>docker restart memo</code>", "없음"], ["<code>docker build</code>까지", "없음"], ["<code>docker rm -f memo</code> 뒤 <code>docker run</code>", "<b class=\"newf\">있음</b>"]],
                           ["이미지에 들어간 <code>main.py</code>는 빌드할 때 복사한 것이에요. 켜 둔 컨테이너는 만들 때의 이미지를 계속 써요."])
    (wd / "main.py").write_text(src, encoding="utf-8")
    build(upto(4))
    # 연결이 안 되는 두 경우
    start()
    no_p = D.ask(wait=4)
    inside = D.sh("docker", "exec", "memo", "python", "-c", "import urllib.request as u; print(u.urlopen('http://localhost:8000/').status)")
    start("-p", "8000:8000", cmd=("uvicorn", "main:app", "--port", "8000"))
    no_host = D.ask(wait=4)
    log = D.sh("docker", "logs", "memo")
    inside2 = D.sh("docker", "exec", "memo", "python", "-c", "import urllib.request as u; print(u.urlopen('http://localhost:8000/').status)")
    S.claim(no_p is None and no_host is None and inside == inside2 == "200" and "Uvicorn running on http://127.0.0.1:8000" in log, "④ 둘 다 밖에서는 안 되고 안에서는 된다")
    outs["port"] = S.table("하나씩 빼 보면", ["뺀 것", "컨테이너 안에서 요청", "내 PC에서 요청"], [["<code>-p 8000:8000</code>", inside, "<span class=\"bad\">연결 안 됨</span>"], ["<code>--host 0.0.0.0</code>", inside2, "<span class=\"bad\">연결 안 됨</span>"], ["아무것도 안 뺌", "200", "200"]],
                          ["세 경우 모두 앱은 멀쩡히 켜져 있어요. 로그에도 오류가 없어서, 길이 막힌 걸 놓치기 쉬워요."])
    # 끄기와 지우기
    start("-p", "8000:8000")
    D.ask("/memos", {"text": "milk"})
    D.sh("docker", "stop", "memo")
    D.sh("docker", "start", "memo")
    kept = D.ask()["memos"]
    D.sh("docker", "rm", "-f", "memo")
    start("-p", "8000:8000")
    gone = D.ask()["memos"]
    S.claim(kept == ["milk"] and gone == [], "④ 껐다 켜면 남고, 지우고 새로 만들면 사라진다")
    outs["life"] = S.table("milk를 적어 둔 컨테이너를", ["한 일", "메모"], [["껐다 켬: <code>docker stop memo</code>, <code>docker start memo</code>", f"<code>{j(kept)}</code>"], ["지우고 새로 만듦: <code>docker rm -f memo</code>, <code>docker run …</code>", f"<span class=\"bad\"><code>{j(gone)}</code></span>"]],
                          ["새 컨테이너는 이미지에서 다시 시작해요. 이미지에는 <code>memos.txt</code>가 없어요."])
    # 파일로 넘기기
    tar = wd / "memo.tar"
    D.sh("docker", "save", "-o", tar, "memo")
    mb = tar.stat().st_size / 1e6
    D.sh("docker", "rm", "-f", "memo")
    D.sh("docker", "rmi", "memo")
    S.claim("memo" not in D.sh("docker", "image", "ls", "--format", "{{.Repository}}").split(), "이미지를 지웠다")
    loaded = D.sh("docker", "load", "-i", tar)
    start("-p", "8000:8000")
    S.claim(D.ask()["os"] == "Linux", "파일에서 되살린 이미지로 앱이 켜진다")
    outs["save"] = S.box("이미지를 지운 뒤 파일에서 되살리기", ["> docker save -o memo.tar memo", ("> docker load -i memo.tar", 1), loaded.splitlines()[-1], "> docker run -d --name memo -p 8000:8000 memo"], [f"<code>memo.tar</code> {mb:.0f}MB 하나에 Linux 파일, Python, 라이브러리, 앱이 다 들어 있어요. 빌드도 <code>pip install</code>도 다시 하지 않고 켜졌어요."])
    docker_v = D.sh("docker", "version", "--format", "{{.Server.Version}}")
finally:
    D.sh("docker", "rm", "-f", "memo", ok=False)
    D.sh("docker", "rmi", "memo", ok=False)
    shutil.rmtree(wd.parent, ignore_errors=True)

outs["final"] = S.table("Dockerfile 네 덩어리", ["단계", "이미지에 들어가는 것", "없으면"], [["<b>① 바탕 이미지</b>", "Linux와 Python", "시작할 수 없어요"], ["<b>② 라이브러리</b>", "FastAPI, uvicorn", "<code>import fastapi</code>에서 멈춰요"], ["<b>③ 앱 코드</b>", "<code>main.py</code>", "켤 앱이 없어요"], ["<b>④ 시작 명령</b>", "켜는 방법", "켤 때마다 명령을 손으로 적어야 해요"]],
                        ["다 쓴 다음 <code>docker build</code>로 이미지를 만들고, <code>docker run</code>으로 켜요."])
flow = [[1, "바탕", "Linux + Python", "FROM"], [2, "라이브러리", "pip install", "RUN"], [3, "앱", "main.py", "COPY"], [4, "켜기", "build, run", "CMD"]]
env = f"Docker Engine {docker_v} (Docker Desktop, Windows 11), python:3.13-slim ({py}), FastAPI {fa}"
S.save(K.ROOT / "topics" / "backend" / "docker-data.js", {"code": code, "names": names, "range": [1, 4], "outs": outs, "flow": flow, "env": env})

why = f"""<p><b>이 쪽의 질문은 하나예요. 내 PC에서 되는 앱을 다른 PC에서도 똑같이 켜려면?</b></p>
<p>켤 앱은 메모를 파일에 적는 작은 API예요. 이 파일은 끝까지 그대로 써요.</p>
<pre><code>{K.escape(src.strip())}</code></pre>
<p>이 파일만 보내면 받은 사람은 Python을 깔고, 버전을 맞추고, 라이브러리를 설치하고, 켜는 명령까지 알아내야 해요. 하나라도 다르면 "내 PC에서는 되는데"가 시작돼요.</p>
<p>그래서 앱과 함께 <b>앱이 돌아가는 데 필요한 것까지 한 덩어리로</b> 묶어요. Docker에서는 세 가지 이름만 구분하면 돼요.</p>
""" + K.table(["이름", "무엇", "비유"], [["<b>Dockerfile</b>", "덩어리를 만드는 순서를 적은 글", "조리법"], ["<b>이미지</b>(image)", "그 순서대로 만들어 둔 덩어리. 만든 뒤에는 바뀌지 않아요", "포장해 둔 밀키트"], ["<b>컨테이너</b>(container)", "이미지로 켠 것. 하나의 이미지로 여러 개를 켤 수 있어요", "밀키트로 차린 한 상"]])
whole = f"""<p>상자를 누르면 그 단계로 가요. 오른쪽에서 자라는 건 Dockerfile이에요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "Linux와 Python이 이미 들어 있는 이미지에서 시작해요. 내 PC에 무엇이 깔려 있는지는 상관없어져요.",
           K.idea("빈 컴퓨터에 운영체제부터 까는 대신, Python까지 깔린 컴퓨터를 한 대 받아 오는 것과 같아요. 이런 이미지는 <b>Docker Hub</b>라는 저장소에 올라와 있고, 없으면 빌드할 때 자동으로 내려받아요.")
           + "<p>오른쪽 두 줄만 있는 Dockerfile로도 이미지를 만들 수 있어요. 터미널에서 Dockerfile이 있는 폴더로 가서 <code>docker build -t memo .</code>를 실행해요. <code>-t memo</code>는 이미지에 붙일 이름이고, 끝의 점은 \"지금 폴더의 파일을 재료로\"라는 뜻이에요.</p>"
           + K.result("s1")
           + K.code_table([("python:3.13-slim", "이름:태그. 태그는 판을 골라요. slim은 자주 안 쓰는 도구를 뺀 작은 판이에요"), ("WORKDIR /app", "이 뒤의 명령이 실행될 폴더. 없으면 만들어요"), ("docker run --rm memo 명령", "컨테이너를 켜서 명령 하나를 실행하고, 끝나면 컨테이너를 지워요(--rm)")])
           + K.more("가상 환경(venv)이나 가상 머신과 다른 점", "venv는 Python 라이브러리만 나눠요. 운영체제와 Python 자체는 내 PC의 것을 그대로 써요. 가상 머신은 운영체제를 통째로 하나 더 켜요. 그만큼 무겁고 켜는 데 오래 걸려요.",
                    "컨테이너는 그 사이예요. 파일과 프로세스는 따로 나누고, 운영체제의 핵심인 <b>커널</b>은 같이 써요. Windows에는 Linux 커널이 없어서, Docker Desktop이 WSL 2로 Linux를 하나 켜 두고 그 위에서 컨테이너를 돌려요."), "s1"),
    K.step(2, names[2], "필요한 라이브러리 목록을 넣고, 이미지를 만들 때 설치해 둬요.",
           K.idea("설치는 켤 때가 아니라 <b>만들 때</b> 한 번만 해요. 그래서 받은 사람은 설치를 기다리지 않고, 설치하다 실패할 일도 없어요.")
           + "<p><code>requirements.txt</code>에는 <code>fastapi</code>와 <code>uvicorn</code> 두 줄이 있어요.</p>" + K.result("s2")
           + K.code_table([("COPY requirements.txt .", "내 폴더의 파일을 이미지의 지금 폴더(<code>/app</code>)로 복사"), ("RUN …", "이미지를 만드는 동안 실행할 명령"), ("--no-cache-dir", "pip이 받은 설치 파일을 남기지 않게 해서 이미지를 작게 해요")]), "s2"),
    K.step(3, names[3], "앱 코드를 라이브러리보다 뒤에 넣어요. 그래야 코드를 고칠 때마다 라이브러리를 다시 설치하지 않아요.",
           K.idea("Docker는 Dockerfile을 한 줄씩 실행하며 줄마다 결과를 저장해 둬요. 이 저장된 층을 <b>레이어</b>라고 해요. 다시 빌드할 때 재료가 그대로인 줄은 저장해 둔 것을 쓰고, <b>바뀐 줄부터 끝까지</b>는 새로 실행해요.",
                  "앱 코드는 하루에도 몇 번씩 바뀌고 라이브러리 목록은 가끔 바뀌어요. 그러니 자주 바뀌는 것을 뒤에 둬요.")
           + K.result("s3") + K.out("cache")
           + "<p>표의 오른쪽처럼 폴더 전체를 먼저 복사하면, 코드 한 글자만 바뀌어도 그 뒤의 설치까지 다시 해요.</p>", "s3"),
    K.step(4, names[4], "컨테이너가 켜질 때 실행할 명령을 적어요. 이제 빌드하고 켜면 앱에 요청할 수 있어요.",
           K.idea("컨테이너는 바깥과 나뉜 작은 컴퓨터예요. 안에서 앱이 8000번 포트로 기다려도 바깥에서는 보이지 않아요. 켤 때 <b>내 PC의 포트와 컨테이너의 포트를 이어 줘야</b> 해요.")
           + K.result("s4")
           + K.code_table([("CMD [\"uvicorn\", …]", "켤 때 실행할 명령을 단어마다 나눠 적어요. RUN은 만들 때, CMD는 켤 때 실행돼요"), ("-d", "뒤에서 돌리고 터미널을 바로 돌려받아요"), ("--name memo", "컨테이너 이름. 이미지 이름과 같아도 돼요"), ("-p 8000:8000", "내 PC의 포트:컨테이너의 포트. 앞의 수만 바꾸면 내 PC에서 쓰는 포트가 바뀌어요")])
           + "<h4>켜졌는데 연결이 안 될 때</h4><p><code>-p</code>와 <code>--host 0.0.0.0</code>은 둘 다 있어야 해요.</p>" + K.out("port")
           + "<p>uvicorn은 따로 정하지 않으면 <code>127.0.0.1</code>, 곧 <b>자기 자신이 보낸 요청</b>만 받아요. 컨테이너에게 자기 자신은 컨테이너 안이에요. 내 PC에서 온 요청은 바깥에서 온 것이라 받지 않아요. <code>0.0.0.0</code>은 어디서 온 요청이든 받는다는 뜻이에요.</p>"
           + "<h4>끄는 것과 지우는 것</h4>" + K.out("life")
           + "<p>그래서 남겨야 할 데이터는 컨테이너 밖에 둬요. 방법은 <a href=\"docker-compose.html\">Docker Compose</a>에서 다뤄요.</p>"
           + K.try_("main.py를 고치면 켜 둔 앱에 언제 반영될까요?", "edit", "저장만 하면 될까요, 다시 켜면 될까요? 먼저 예상해 보고 펼쳐 보세요.")
           + K.more("다른 PC로 넘기기", "Dockerfile과 재료 파일을 모두 보내서 받은 쪽에서 빌드해도 되고, 다 만든 이미지를 보내도 돼요. 이미지를 보내면 똑같은 라이브러리 버전으로 켜져요.") + K.out("save")
           + "<p>파일 대신 Docker Hub 같은 저장소에 <code>docker push</code>로 올리고 <code>docker pull</code>로 받는 방법을 더 자주 써요. 받는 PC에도 Docker가 있어야 하고, CPU 종류가 같아야 해요. 인텔이나 AMD에서 만든 이미지는 애플 M 칩에서 느리게 돌거나 안 돌 수 있어요.</p>", "s4"),
]
practice = [
    ("켜자마자 꺼질 때", "<code>docker ps</code>에는 켜진 것만 나와요. <code>docker ps -a</code>로 꺼진 것까지 보고, <code>docker logs memo</code>로 마지막 오류를 읽어요."),
    ("안에 들어가 확인할 때", "<code>docker exec -it memo bash</code>로 들어가고 <code>exit</code>로 나와요. 안에서 고친 것은 컨테이너를 지우면 사라지니, 고칠 것은 Dockerfile에 적어요."),
    ("API 키와 비밀번호", "이미지에 넣지 않아요. 이미지를 받은 사람은 안의 파일을 다 볼 수 있어요. 켤 때 <code>docker run --env-file .env …</code>로 넘겨요."),
    ("폴더 전체를 복사해야 할 때", "<code>COPY . .</code>를 쓴다면 <code>.dockerignore</code>에 <code>.env</code>, <code>.venv</code>, <code>.git</code>을 적어 빼요."),
    ("몇 달 뒤에도 같게 만들려면", "<code>requirements.txt</code>에 <code>fastapi==버전</code>처럼 적어요. 버전이 없으면 빌드하는 날의 최신 버전이 들어가요."),
    ("GPU를 쓸 때", "PC에 NVIDIA 드라이버가 있어야 하고, 켤 때 <code>--gpus all</code>을 붙여요. 이미지에는 CUDA용 PyTorch를 설치해요. 하나라도 빠지면 <code>torch.cuda.is_available()</code>이 False예요."),
    ("Git Bash에서 경로가 이상하게 바뀔 때", "Windows의 Git Bash는 <code>/app</code>처럼 <code>/</code>로 시작하는 인수를 Windows 경로로 바꿔서 넘겨요. <code>sh -c \"ls /app\"</code>처럼 따옴표 안에 넣으면 그대로 가요."),
    ("디스크가 찰 때", "<code>docker system df</code>로 무엇이 큰지 먼저 봐요. <code>docker system prune -a --volumes</code>는 다른 프로젝트의 이미지와 데이터까지 지울 수 있어서, 이름을 적어 하나씩 지우는 게 안전해요."),
]
K.build(
    K.ROOT / "topics" / "backend" / "docker.html", title="Docker 기초: 앱을 이미지로 만들어 켜기", h1="Docker 기초: 앱을 이미지로 만들어 켜기",
    track="백엔드", crumb="백엔드 &gt; 배포와 실행 환경",
    one_line="<b>Docker</b>는 앱과 그 앱에 필요한 운영체제 파일, Python, 라이브러리를 <b>이미지</b> 하나로 묶고, 그 이미지를 <b>컨테이너</b>로 켜는 도구예요. 그래서 어느 PC에서 켜도 같은 환경이에요.",
    why=why, whole=whole, steps=steps, code_file=f"examples/docker_basic/{FILE}", practice=practice,
    libs=[("①", "<code>docker build -t 이름 .</code>", "Dockerfile대로 이미지 만들기"), ("①", "<code>docker run --rm 이미지 명령</code>", "명령 하나만 실행하고 지우기"), ("④", "<code>docker run -d -p … --name …</code>", "앱을 뒤에서 켜고 포트 잇기"),
          ("④", "<code>docker ps -a</code>, <code>docker logs</code>", "켜진 것과 꺼진 것, 앱이 남긴 글 보기"), ("④", "<code>docker stop</code>, <code>start</code>, <code>rm -f</code>", "끄기, 다시 켜기, 지우기"), ("④", "<code>docker save</code>, <code>load</code>", "이미지를 파일로 만들고 되살리기")],
    libs_note="이 쪽은 파이썬 라이브러리 대신 Docker 명령을 정리했어요.",
    next_rows=[("<a href=\"docker-compose.html\">Docker Compose</a>", "앱과 DB를 함께 켜고 데이터 남기기"), ("<a href=\"fastapi.html\">FastAPI 지식 관리 API</a>", "여기서 켠 것 같은 API를 만드는 법")],
    sources=[
        "다루는 범위: 2부 Day05 (2026-12-24) 중 Docker, 이미지와 컨테이너, Dockerfile, 이미지 전달. GPU 이미지와 클라우드는 실행하지 않았어요",
        "예제: <code>examples/docker_basic/</code>의 <code>Dockerfile</code>, <code>main.py</code>, <code>requirements.txt</code>",
        f"결과 값: <code>tools/pages/docker_basic.py</code>가 Dockerfile을 단계마다 실제로 빌드하고 켠 결과 ({env}). 다시 켜기는 같은 PC에서 이미지를 지운 뒤 파일로 되살려 확인했고, 다른 PC에서는 시험하지 않았어요. GPU 줄은 실행하지 않았어요",
        "공식 문서: <a href=\"https://docs.docker.com/get-started/\">Docker Get started</a>, <a href=\"https://docs.docker.com/reference/dockerfile/\">Dockerfile reference</a>, <a href=\"https://docs.docker.com/build/cache/\">Build cache</a>, <a href=\"https://fastapi.tiangolo.com/deployment/docker/\">FastAPI in Containers</a>",
    ],
)
print("완료", env)
