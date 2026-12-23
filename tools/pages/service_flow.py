"""백엔드 > 외전 > 로직 밖에서 서비스를 완성하기 (Day25 2026-11-20).
①의 한 함수짜리 API에서 시작해, 사고를 실제로 일으키고 ②~④에서 하나씩 떼어 낸다. DB는 단계마다 임시 SQLite 파일.
실행: python tools/pages/service_flow.py
"""
import json
import os
import sys
from html import escape
from importlib.metadata import version
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402
from sqlalchemy import event  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
EX = K.ROOT / "examples" / "service_flow"
FILE = "service.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
os.environ.pop("NOTES_DB_URL", None)
run = lambda k: S.run(code, k, EX, filename=FILE)  # noqa: E731
j = lambda x: f"<code>{escape(json.dumps(x, ensure_ascii=False))}</code>"  # noqa: E731
show = lambda d: ", ".join(f"{k} {v}" for k, v in d.items())  # noqa: E731
diff = lambda a, b: {k: b[k] - a[k] for k in a}  # noqa: E731
outs = {}
NEW = {"title": "질문 작성", "content": "오류 글을 함께 적어요."}


def break_history(ns):
    """변경 기록을 저장하는 순간 오류가 나게 한다."""
    @event.listens_for(ns["Change"], "before_insert")
    def boom(*_):
        raise RuntimeError("기록 저장 중 오류")


# ---------- ① ----------
ns1 = run(1)
S.claim(ns1["first"].status_code == 201 and ns1["after_first"] == {"노트": 1, "기록": 1}, "① 노트와 기록이 하나씩")
outs["s1"] = S.box("① 노트 하나 등록", [(f"POST /notes → {ns1['first'].status_code} {json.dumps(ns1['first'].json())}", 1), (f"DB에 들어 있는 것 → {show(ns1['after_first'])}", 2, "newf")],
                   ["201은 \"만들었어요\"예요.", "응답만 믿지 않고 DB를 직접 세어 봤어요. 노트와 변경 기록이 짝이 맞아요. 여기까지는 아무 문제가 없어요."])
# ---------- ② ----------
break_history(ns1)
from fastapi.testclient import TestClient  # noqa: E402
r = TestClient(ns1["app"], raise_server_exceptions=False).post("/notes", json=NEW)
bad = diff(ns1["after_first"], ns1["counts"]())
retry = TestClient(ns1["app"], raise_server_exceptions=False).post("/notes", json=NEW)
S.claim((r.status_code, bad, retry.status_code) == (500, {"노트": 1, "기록": 0}, 409), "② ①은 실패했다면서 노트만 남기고, 다시 보내면 중복이라고 한다")
outs["b2"] = S.box("①에서 기록을 저장하다가 오류가 나면", [(f"POST /notes → {r.status_code}", 1, "bad"), (f"그런데 DB에 늘어난 것 → {show(bad)}", 2, "bad"), (f"그래서 다시 보내면 → {retry.status_code} {retry.json()['detail']}", 3, "bad")],
                   ["사용자는 등록에 실패했다고 봐요.", "노트는 이미 저장됐어요. 기록만 없어요.", "실패했다고 해서 다시 했더니 이미 있대요. 사용자로서는 어쩔 수가 없어요."])
ns2 = run(2)
S.claim(ns2["after_second"] == {"노트": 2, "기록": 2}, "② 정상일 때는 둘 다 하나씩 늘어난다")
break_history(ns2)
try:
    with ns2["Sessions"].begin() as db:
        ns2["add_note"](db, **NEW)
except RuntimeError:
    pass
good = diff(ns2["after_second"], ns2["counts"]())
S.claim(good == {"노트": 0, "기록": 0}, "② 묶으면 둘 다 남지 않는다")
outs["s2"] = S.table("② 같은 자리에서 똑같이 오류를 냈을 때 DB에 남은 것", ["", "노트", "기록"], [["① <code>commit</code> 두 번", f"<span class=\"bad\">{bad['노트']}개 남음</span>", bad["기록"]], ["② 한 묶음", good["노트"], good["기록"]]],
                     ["노트를 DB에 보낸 뒤에 오류가 났는데도 노트까지 취소됐어요. 아직 확정하지 않았기 때문이에요.", "아무것도 남지 않았으니 다시 보내면 처음부터 제대로 돼요."])
# ---------- ③ ----------
ns1b, ns3 = run(1), run(3)
start = ns1b["after_first"]
try:                                                     # ①의 함수를 파일 등록에 그대로 쓰면
    for t, c in ns3["ROWS"]:
        ns1b["post_note"](ns1b["NoteIn"](title=t, content=c))
except Exception as e:  # noqa: BLE001
    http_err = e
half = diff(start, ns1b["counts"]())
S.claim(type(http_err).__name__ == "HTTPException" and half == {"노트": 2, "기록": 2}, "③ ①의 함수로는 앞의 둘이 남는다")
S.claim(ns3["after_import"] == ns3["after_second"] and ns3["import_error"] == "환경 준비" and ns3["again"].status_code == 409, "③ 묶어서 부르면 아무것도 안 남고, HTTP로는 409")
outs["b3"] = S.box("①의 post_note로 노트 3개를 한꺼번에 넣으면 (셋째 제목이 이미 있음)", [(f"{type(http_err).__name__}: {http_err.status_code}", 1, "bad"), (f"DB에 늘어난 것 → {show(half)}", 2, "bad")],
                   ["웹 요청이 아닌데 HTTP 오류가 튀어나왔어요.", "앞의 둘은 이미 저장됐어요. 제목을 고쳐서 다시 돌리면 이번에는 첫째부터 중복이라고 멈춰요."])
outs["s3"] = S.table("③ 업무 함수 하나를 두 곳에서", ["부르는 쪽", "한 묶음의 크기", "제목이 겹치면", "DB에 늘어난 것"], [
    ["<code>POST /notes</code>", "노트 1개", f"{ns3['again'].status_code} {j(ns3['again'].json())}", "없음"],
    ["<code>import_notes</code>", f"노트 {len(ns3['ROWS'])}개", f"<code>TitleTaken({ns3['import_error']})</code>", "없음. 앞의 둘도 함께 취소"],
], ["어디까지 한 묶음인지는 부르는 쪽이 정해요. 그래서 <code>add_note</code> 안에서는 확정(commit)하지 않아요.", "같은 오류도 웹에서는 409로, 스크립트에서는 파이썬 예외로 받아요."])
# ---------- ④ ----------
folder = S.workdir(EX)
test_url = f"sqlite:///{(folder / 'test.db').as_posix()}"
os.environ["NOTES_DB_URL"] = test_url
before, after = run(3), run(4)
del os.environ["NOTES_DB_URL"]
default = run(4)
nm = lambda ns: Path(ns["engine"].url.database).name  # noqa: E731
S.claim((nm(before), nm(after), nm(default)) == ("notes.db", "test.db", "notes.db") and after["used_db"].endswith("test.db"), "④ 읽는 줄이 있어야 환경 변수의 DB를 쓴다")
outs["s4"] = S.table("④ 환경 변수 <code>NOTES_DB_URL</code>에 test.db를 적고 실행하면".replace("<code>", "").replace("</code>", ""), ["", "실제로 쓴 DB"], [["③까지의 코드", f"<span class=\"bad\">{nm(before)}</span> (환경 변수를 안 봐요)"], ["④의 코드", f"<b>{nm(after)}</b>"], ["④의 코드, 환경 변수 없이", nm(default)]],
                     ["③까지는 주소가 코드에 박혀 있어서, 시험 삼아 돌려도 늘 같은 DB에 써요. 그게 진짜 DB였다면 시험용 노트가 섞였을 거예요.", "코드를 한 글자도 고치지 않고 실행할 때 정한 DB로 바뀌었어요."])
for n in (ns1, ns2, ns1b, ns3, before, after, default):
    n["engine"].dispose()

outs["final"] = S.table("떼어 낸 것과 이유", ["단계", "떼어 낸 것", "그대로 두면"], [
    ["<b>① 한 함수에 다 넣기</b>", "없음. 돌아가는 API", "작을 때는 이걸로 충분해요"], ["② 함께 저장하기", "언제 확정(commit)하나", "실패했다면서 반만 저장돼요"],
    ["③ 업무와 HTTP", "노트 등록 규칙", "웹 말고 다른 곳에서 못 써요"], ["④ 설정", "DB 주소", "시험이 진짜 DB에 써요"],
], ["나누는 것 자체가 목적이 아니에요. 사고가 날 자리에서만 떼어 내요."])
flow = [[1, "시작", "한 함수에 다 넣기", "POST /notes"], [2, "함께 저장", "트랜잭션", "모두 아니면 전무"], [3, "업무와 HTTP", "add_note", "두 곳에서 사용"], [4, "설정", "환경 변수", "DB 주소"]]
env = "Python " + sys.version.split()[0] + ", " + ", ".join(f"{p} {version(p)}" for p in ("fastapi", "SQLAlchemy", "pydantic", "httpx")) + ", SQLite (임시 파일)"
S.save(K.ROOT / "topics" / "backend" / "service-flow-data.js", {"code": code, "names": names, "range": [1, 4], "outs": outs, "flow": flow, "env": env})

why = """<p><b>이 쪽의 질문은 하나예요. 잘 돌아가는 API 함수를, 왜 여러 조각으로 나눌까?</b></p>
<p>프로젝트 코드를 열어 보면 요청을 받는 곳, 업무를 하는 곳, DB를 만지는 곳, 설정을 읽는 곳이 따로 있어요. 노트 하나를 등록하려고 파일을 서너 개 넘나드니, 처음 보면 일부러 어렵게 만든 것 같아요.</p>
<p>이유는 나누지 않은 코드로 사고를 겪어 보면 알 수 있어요. 그래서 이 쪽은 <b>한 함수에 다 넣은 API</b>에서 시작해요. 사고가 날 때마다 꼭 필요한 만큼만 떼어 내요.</p>
<p>예제는 작은 노트 서비스예요. 노트를 등록하면 두 곳에 저장해요.</p>
""" + K.table(["테이블", "담는 것", "예"], [["<code>notes</code>", "노트", "환경 준비, 가상환경을 만들어요."], ["<code>changes</code>", "어느 노트가 언제 등록되고 바뀌었는지 따질 때 볼 기록", "1번 노트, 등록"]]) + """
<p>DB는 설치가 필요 없는 SQLite 파일을 써요. 테이블을 클래스로 쓰는 법과 Session은 <a href="fastapi-postgres.html">FastAPI와 PostgreSQL</a>에서 다뤄요. 여기서는 그 위에서 코드를 어떻게 나눌지만 봐요.</p>"""
whole = f"""<p>①에서 시작해 하나씩 떼어 내요. 상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "요청 받기, 중복 확인, 노트 저장, 기록 저장, 응답까지 <code>post_note</code> 하나가 다 해요.",
           K.idea("혼자 하는 작은 가게와 같아요. 주문받고, 만들고, 장부 적고, 내주는 걸 한 사람이 다 해요. 손님이 적으면 이게 제일 빨라요.",
                  "나쁜 코드가 아니에요. 위에서 아래로 읽으면 무슨 일을 하는지 다 보이고, 실제로 잘 돌아가요.")
           + "<p><code>commit()</code>이 두 번 나오는 걸 눈여겨봐요. 기록에는 노트 번호가 필요한데, 번호는 노트를 저장해야 정해지니까 노트를 먼저 확정했어요. 자연스러워 보이지만 여기서 첫 사고가 나요.</p>"
           + K.result("s1")
           + K.code_table([("sessionmaker(engine)", "부를 때마다 새 Session을 만들어 주는 것"), ("db.add(…); db.commit()", "DB에 넣고 확정하기"), ("raise HTTPException(409, …)", "이미 있는 것과 부딪힘"),
                           ("counts()", "응답이 아니라 DB를 직접 세어 확인하기")]), "s1"),
    K.step(2, names[2], "노트와 기록을 한 묶음으로 만들어서, 둘 다 저장되거나 둘 다 안 되게 해요.",
           K.idea("계좌 이체를 떠올려 봐요. 내 돈은 빠졌는데 상대에게 안 들어가면 큰일이에요. 둘 다 되거나, 둘 다 없던 일이 되어야 해요.",
                  "이렇게 하나로 묶은 DB 작업을 <b>트랜잭션</b>이라고 해요. 확정이 <b>commit</b>, 없던 일로 하는 게 <b>rollback</b>이에요.")
           + K.out("b2")
           + "<p>고치는 방법은 확정을 <b>한 번만, 맨 끝에</b> 하는 거예요. 번호가 필요한 자리에는 <code>flush()</code>를 써요. DB에 보내서 번호는 받지만, 아직 확정은 아니에요.</p>"
           "<p><code>with Sessions.begin() as db</code> 블록은 끝까지 잘 가면 commit하고, 중간에 오류가 나면 전부 rollback해요. 이 규칙을 직접 짜지 않아도 돼요.</p>"
           + K.result("s2")
           + K.code_table([("with Sessions.begin() as db:", "블록 하나가 트랜잭션 하나. 끝나면 commit, 오류면 rollback"), ("db.flush()", "확정하지 않고 DB에 보내기. <code>note.id</code>가 정해져요"), ("class TitleTaken(Exception)", "이 업무에서 나는 오류의 이름. HTTP 번호는 아직 없어요")]), "s2"),
    K.step(3, names[3], "노트를 등록하는 규칙은 <code>add_note</code>에 두고, 웹 주소는 그걸 부르기만 해요.",
           K.idea("가게가 커져서 배달 주문도 받게 됐어요. 요리법이 홀 직원 머릿속에만 있으면 배달 주문은 못 만들어요. 요리법은 주방에 두고, 홀과 배달 창구가 같이 써야 해요.",
                  "여기서 요리법은 \"제목이 겹치면 안 되고, 등록하면 기록도 남긴다\"예요. 웹으로 등록하든 파일로 한꺼번에 넣든 똑같이 지켜야 해요.")
           + K.out("b3")
           + "<p>②에서 만든 <code>add_note</code>에는 HTTP가 하나도 없어요. 그래서 웹 주소도, 스크립트도 부를 수 있어요. 409라는 번호는 웹에서만 필요하니까 <code>exception_handler</code>에서 붙여요.</p>"
           + K.result("s3")
           + "<p>프로젝트에서는 이 조각들에 이름이 붙어 있고, 보통 파일도 나눠요.</p>"
           + K.table(["흔한 이름", "맡는 일", "이 예제에서"], [["Router", "요청과 응답, HTTP 번호", "<code>post_note</code>, <code>title_taken</code>"], ["Service", "업무 규칙, 어디까지 한 묶음인지", "<code>add_note</code>, <code>import_notes</code>"], ["Repository", "DB에서 찾고 넣기", "따로 두지 않았어요. <code>add_note</code> 안의 두세 줄이라서요"]])
           + K.code_table([("return add_note(db, body.title, body.content)", "HTTP에서 받은 값을 업무 함수에 넘기기만"), ("@app.exception_handler(TitleTaken)", "업무 오류 → HTTP 번호. 한 곳에만 적어요")]), "s3"),
    K.step(4, names[4], "DB 주소처럼 실행하는 곳마다 달라지는 값은 코드 밖에서 받아요. ①의 <code>DB_URL</code> 아래에 한 줄을 끼워 넣어요.",
           K.idea("요리법에 \"우리 동네 시장에서 산 양파\"라고 적으면 다른 지점에서는 못 써요. 요리법에는 \"양파\"라고만 적고, 어디서 살지는 지점마다 정해요.",
                  "내 PC, 시험, 실제 서비스는 코드가 같고 DB만 달라요. 달라지는 것만 밖으로 빼면 코드는 하나로 충분해요.")
           + "<p>프로그램을 실행할 때 밖에서 넘겨주는 값을 <b>환경 변수</b>라고 해요. PowerShell에서는 이렇게 넘겨요.</p>"
           "<pre><code>$env:NOTES_DB_URL = \"sqlite:///test.db\"\npython -i service.py</code></pre>"
           "<p>이번에는 임시 폴더가 아니라 지금 폴더에 <code>test.db</code>가 남아요. 그래서 한 번 더 실행하면 \"서버 실행\" 노트가 이미 있다고 <code>TitleTaken</code>으로 멈춰요. 다시 해 보려면 <code>test.db</code>를 지워요. 원래대로 돌아가려면 터미널을 새로 열면 돼요.</p>"
           + K.result("s4")
           + "<p>비밀번호가 든 주소라면 더 중요해요. 코드에 적으면 저장소에 그대로 올라가요.</p>"
           + K.code_table([("os.environ.get(\"NOTES_DB_URL\", DB_URL)", "환경 변수가 있으면 그 값, 없으면 연습용 임시 DB"), ("engine.url.database", "지금 쓰는 DB의 이름. 주소를 통째로 찍으면 비밀번호까지 나올 수 있어서 이름만 봐요")]), "s4"),
]
practice = [
    ("언제 나눌까", "처음부터 파일 네 개로 시작할 필요는 없어요. 함께 저장할 것이 둘 이상이면 ②, 같은 업무를 부르는 곳이 둘 이상이면 ③을 해요. DB 주소는 처음부터 밖에 두는 편이 편해요."),
    ("설정은 .env 파일로", "환경 변수를 매번 치기 번거로우면 <code>.env</code>에 적고 <code>python-dotenv</code>의 <code>load_dotenv()</code>로 읽어요. <code>.env</code>는 <code>.gitignore</code>에 넣고, 이름만 적은 <code>.env.example</code>을 공유해요. 고친 뒤에는 서버를 다시 켜야 반영돼요. 실제 서비스라면 값이 없을 때 연습용으로 넘어가지 말고 멈추게 해요."),
    ("DB 주소의 함정", "<code>sqlite:///notes.db</code>처럼 짧게 적으면 <b>터미널이 있는 폴더</b>에 파일이 생겨요. 다른 폴더에서 실행하면 빈 DB가 새로 생겨서 \"저장한 게 사라졌다\"고 보여요."),
    ("테이블 준비는 따로", "여기서는 켤 때마다 <code>create_all</code>로 테이블을 만들었어요. 이건 없는 테이블만 만들고, 이미 있는 테이블의 열은 바꾸지 않아요. 실제로는 Alembic 같은 도구로 바꾸고, 서버를 켜는 일과 따로 실행해요."),
    ("켜진 것과 쓸 수 있는 것", "서버가 켜졌어도 DB가 멈춰 있으면 등록은 안 돼요. 그래서 <code>GET /health</code>에서 DB에 <code>SELECT 1</code>을 보내 보고, 안 되면 503을 돌려주는 확인용 주소를 둬요."),
    ("동시에 같은 제목이 오면", "두 요청이 동시에 \"없네\"를 확인하고 함께 저장하려 할 수 있어요. 마지막에 막아 주는 건 DB의 <code>unique=True</code>예요. 그때 나는 <code>IntegrityError</code>도 409로 바꿔요(<a href=\"fastapi-postgres.html#s6\">FastAPI와 PostgreSQL ⑥</a>)."),
    ("테스트로 남기기", "등록 → 다시 읽기 → 중복 등록 → 삭제 → 없는지 확인. 이 순서를 pytest나 Postman에 저장해 두면 고칠 때마다 다시 돌릴 수 있어요. 응답 번호만 보지 말고 ②처럼 DB에 남은 것까지 확인해요."),
]
K.build(
    K.ROOT / "topics" / "backend" / "service-flow.html", title="로직 밖에서 서비스를 완성하기", h1="로직 밖에서 서비스를 완성하기: 왜 나눌까",
    track="백엔드", crumb="백엔드 &gt; 외전",
    one_line="서비스 코드를 나누는 건 보기 좋으라고가 아니에요. <b>반만 저장되는 일</b>을 막고, <b>같은 업무를 여러 곳에서</b> 쓰고, <b>실행하는 곳마다 다른 값</b>을 갈아 끼우려고 필요한 만큼만 떼어 내는 거예요.",
    why=why, whole=whole, steps=steps, code_file=f"examples/service_flow/{FILE}", practice=practice,
    libs=[
        ("①", "<code>FastAPI</code>, <code>HTTPException</code>, <code>TestClient</code>", "주소, 오류 응답, 요청 보내 보기 (fastapi)"), ("①", "<code>create_engine</code>, <code>sessionmaker</code>", "DB 연결과 Session (SQLAlchemy)"),
        ("②", "<code>sessionmaker.begin</code>, <code>flush</code>", "한 묶음으로 저장, 확정 전에 번호 받기 (SQLAlchemy)"), ("③", "<code>exception_handler</code>, <code>JSONResponse</code>", "업무 오류를 HTTP로 (fastapi)"), ("④", "<code>os.environ</code>", "환경 변수 읽기 (표준 라이브러리)"),
    ],
    next_rows=[
        ("<a href=\"fastapi-postgres.html\">FastAPI와 PostgreSQL</a>", "테이블 클래스, Session, DB 오류를 자세히"), ("<a href=\"rag-api.html\">FastAPI로 RAG 서비스 연결하기</a>", "업무 자리에 RAG를 넣고, 무거운 준비는 한 번만"),
        ("<a href=\"principles.html\">만들 때 지킬 것</a>", "실패 드러내기, 설정, 남의 자원 건드리지 않기"),
    ],
    sources=[
        "다루는 범위: Day25 (2026-11-20) 프로젝트 구현 흐름. 트랜잭션, 업무와 HTTP의 분리, 설정. 준비 명령, Health, 요청 순서 검사는 🛠️ 실제로 할 때에 정리했어요",
        f"예제: <code>examples/service_flow/{FILE}</code> (이 파일 하나로 실행돼요). 노트는 가상 자료예요",
        f"결과 값: <code>tools/pages/service_flow.py</code>가 실제 실행한 결과 ({env}). ②의 오류는 기록을 저장하는 순간에 일부러 낸 거예요. PostgreSQL이나 동시 요청은 시험하지 않았어요",
        "공식 문서: <a href=\"https://docs.sqlalchemy.org/en/21/orm/session_basics.html\">SQLAlchemy Session Basics</a>, <a href=\"https://docs.sqlalchemy.org/en/21/orm/session_transaction.html\">Transactions</a>, "
        "<a href=\"https://fastapi.tiangolo.com/tutorial/handling-errors/\">FastAPI Handling Errors</a>",
    ],
)
