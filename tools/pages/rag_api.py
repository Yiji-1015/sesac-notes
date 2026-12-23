"""백엔드 > 검색과 RAG > FastAPI로 RAG 서비스 연결하기 (Day31 2026-11-30).
주제는 RAG 바깥이다. ①에서 답하는 함수를 주소로 열고, ②~④는 이상한 요청, 매번 준비하기, 고장을 다룬다.
실행: python tools/pages/rag_api.py
"""
from html import escape
from importlib.metadata import version
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
EX = K.ROOT / "examples" / "rag_api"
FILE = "service.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
runs = {k: S.run(code, k, EX, filename=FILE) for k in range(1, 5)}
env = ", ".join([f"Python {sys.version.split()[0]}"] + [f"{p} {version(p)}" for p in ("fastapi", "pydantic", "httpx")])
j = lambda x: f"<code>{escape(json.dumps(x, ensure_ascii=False))}</code>"  # noqa: E731
Q = "신청 마감 시간은 언제인가요?"
outs = {}

# ---------- ① ----------
ns = runs[1]
a, b = ns["first"], ns["no_answer"]
S.claim((a.status_code, b.status_code) == (200, 200) and a.json()["sources"] == ["신청 마감"] and b.json() == {"answer": "자료에 없어요.", "sources": []}, "① 답이 있든 없든 200")
outs["s1"] = S.table("① POST /ask", ["보낸 JSON", "HTTP", "받은 JSON"], [[j({"question": Q}), a.status_code, j(a.json())], [j({"question": "주차 요금은 얼마인가요?"}), b.status_code, j(b.json())]],
                     ["파이썬 dict가 JSON이 되어 나갔어요. 이제 웹 화면이든 휴대폰 앱이든 이 주소로 물어볼 수 있어요.",
                      "자료에 답이 없어도 200이에요. 서버는 할 일을 제대로 했고, \"없다\"가 그 결과니까요."])
# ---------- ② ----------
loose = S.run(code, 1, EX, [("Field(min_length=5, max_length=300)", "Field()")], filename=FILE)
long_q = "가" * 100_000
lr = [loose["client"].post("/ask", json={"question": q}) for q in ("", long_q)]
strict_long = runs[2]["client"].post("/ask", json={"question": long_q})
S.claim([r.status_code for r in lr] == [200, 200] and strict_long.status_code == 422, "② 길이를 정하지 않으면 빈 질문도 10만 자도 RAG까지 간다")
outs["b2"] = S.table("길이를 정하지 않고 question: str만 쓰면", ["보낸 질문", "HTTP", "RAG를 불렀나"], [["빈 글자", lr[0].status_code, "<span class=\"bad\">예</span>"], [f"{len(long_q):,}자", lr[1].status_code, "<span class=\"bad\">예</span>"]],
                     ["둘 다 RAG까지 갔어요. 진짜 모델이었다면 빈 질문에도, 책 한 권 길이의 질문에도 돈을 냈을 거예요."])
bad = runs[2]["bad"]
det = {k: v.json()["detail"][0] for k, v in bad.items()}
S.claim([v.status_code for v in bad.values()] == [422, 422] and [d["type"] for d in det.values()] == ["string_too_short", "missing"], "② 422와 이유")
KO = {"string_too_short": "5글자보다 짧아요", "missing": "꼭 있어야 할 칸이 없어요", "string_too_long": "300글자보다 길어요"}
rows = [[k, v.status_code, f"<code>{'.'.join(det[k]['loc'])}</code>", f"<code>{det[k]['type']}</code> ({KO[det[k]['type']]})"] for k, v in bad.items()]
d = strict_long.json()["detail"][0]
rows.append([f"질문이 {len(long_q):,}자", strict_long.status_code, f"<code>{'.'.join(d['loc'])}</code>", f"<code>{d['type']}</code> ({KO[d['type']]})"])
outs["s2"] = S.table("② 길이를 정해 두면", ["요청", "HTTP", "어디가", "왜"], rows, ["우리 함수는 실행되지 않았어요. FastAPI가 먼저 검사하고, 어느 칸이 왜 틀렸는지까지 적어서 돌려줬어요."])
# ---------- ③ ----------
ns = runs[3]
S.claim((ns["made_each_time"], ns["made_once"]) == (3, 1), "③ 요청 3번에 준비 3번 → 1번")
outs["s3"] = S.table("③ 질문을 세 번 보냈을 때 RAG를 준비한 횟수", ["", "준비한 횟수", "준비에 5초가 걸린다면"], [["①의 앱 (요청마다 <code>Rag()</code>)", f"{ns['made_each_time']}번", f"질문마다 5초씩, 모두 {5 * ns['made_each_time']}초"], ["lifespan을 쓴 앱", f"<b>{ns['made_once']}번</b>", "켤 때 5초, 그 뒤로는 0초"]],
                     ["준비한 횟수는 실제로 센 값이고, 5초는 이해를 돕는 가정이에요."])
# ---------- ④ ----------
from fastapi.testclient import TestClient  # noqa: E402
ns["Rag"].broken = True
with TestClient(ns["app"], raise_server_exceptions=False) as client:   # ③까지의 앱, 처리 함수 없음
    before = client.post("/ask", json={"question": Q})
after = runs[4]["down"]
S.claim((before.status_code, before.text) == (500, "Internal Server Error") and after.status_code == 503, "④ 500에서 503으로")
outs["b4"] = S.box("모델이 답하지 않으면, ③까지의 앱은", [(f"HTTP → {before.status_code}", 1, "bad"), (f"본문 → {before.text}", 2, "bad")],
                   ["서버에 버그가 있을 때와 똑같은 번호예요.", "무슨 일인지, 다시 해 봐도 되는지 알 수 없어요."])
outs["s4"] = S.table("④ 네 가지 결과를 받는 쪽에서 보면", ["상황", "HTTP", "받은 것", "받는 쪽이 할 일"], [
    ["답을 찾음", a.status_code, escape(a.json()["answer"]), "답을 보여 줘요"], ["자료에 답이 없음", b.status_code, escape(b.json()["answer"]), "없다고 보여 줘요"],
    ["요청이 이상함", bad["질문이 빈 글자"].status_code, "어느 칸이 왜 틀렸는지", "질문을 고쳐 보내요"], ["<b>모델이 고장</b>", f"<b>{after.status_code}</b>", escape(after.json()["detail"]), "잠시 뒤 다시 보내요"],
], ["\"자료에 없어요\"와 \"지금은 답할 수 없어요\"가 다른 번호로 나가요. 고장까지 200으로 보내면, 모델이 하루 종일 멈춰 있어도 아무도 몰라요."])
outs["final"] = S.table("핵심과, 붙인 것", ["단계", "하는 일", "없으면"], [
    ["<b>① 주소에 연결</b>", "함수에 <code>@app.post</code>", "다른 프로그램이 못 불러요"], ["② 이상한 요청", "<code>Field</code>로 길이 정하기", "빈 질문에도 모델 비용을 내요"],
    ["③ 한 번만 준비", "<code>lifespan</code>", "질문마다 몇 초씩 기다려요"], ["④ 고장 알리기", "<code>exception_handler</code>", "고장인지 버그인지 알 수 없어요"],
], ["①만 있어도 API예요. ②~④는 여러 사람이 실제로 쓰기 시작하면 필요해져요."])
flow = [[1, "핵심", "함수를 주소에 연결", "POST /ask"], [2, "이상한 요청", "먼저 돌려보내기", "422"], [3, "한 번만 준비", "lifespan", "3번 → 1번"], [4, "고장", "다른 번호로 알리기", "503"]]
S.save(K.ROOT / "topics" / "backend" / "rag-api-data.js", {"code": code, "names": names, "range": [1, 4], "outs": outs, "flow": flow, "env": env})

why = f"""<p><b>이 쪽의 질문은 하나예요. 내 파이썬 안에서만 도는 RAG를, 다른 프로그램이 쓰게 하려면?</b></p>
<p>질문을 넣으면 답이 나오는 함수를 만들었다고 해 볼게요(<a href="rag-service.html">RAG 서비스</a>의 <code>ask</code>처럼요). 그런데 이 함수는 내 파이썬 안에서만 부를 수 있어요. 웹 화면이나 휴대폰 앱에서 쓰려면 <b>주소</b>가 있어야 해요. 그 주소로 질문을 보내면 답이 돌아오게 하는 것이 <b>API</b>이고, 파이썬에서 이걸 쉽게 만들어 주는 게 <b>FastAPI</b>예요.</p>
<p>이 쪽에서는 RAG를 다시 만들지 않아요. RAG 자리에는 안내문 3개에서 제목이 질문에 들어 있는지만 보는 작은 클래스를 넣었어요. 진짜 RAG로 바꿔도 바깥 코드는 그대로예요.</p>
{K.table(["안내문 제목", "내용"], runs[1]["NOTES"].items())}"""
whole = f"""<p>①이 핵심이고 나머지는 그 위에 붙인 거예요. 상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "주고받을 모양을 정하고, 함수 위에 <code>@app.post(\"/ask\")</code>를 붙여요.",
           K.idea("식당 주방(RAG)은 있는데 주문받는 창구가 없는 상태예요. 창구를 열고, 주문서에 무엇을 적는지와 무엇을 내주는지를 정해요.",
                  "주문서가 <code>Question</code>, 내주는 접시가 <code>Reply</code>예요. 창구는 주문을 주방에 넘기고 나온 것을 내줄 뿐, 요리를 하지 않아요.")
           + "<p>그래서 <code>ask</code> 함수는 한 줄이에요. JSON을 파이썬 객체로 바꾸고, 결과를 다시 JSON으로 바꾸는 일은 타입 힌트를 보고 FastAPI가 해요.</p>"
           + K.result("s1")
           + K.code_table([("@app.post(\"/ask\")", "POST로 /ask에 온 요청을 이 함수가 처리해요"), ("body: Question", "요청의 JSON을 이 모양으로 읽기"), ("-> Reply", "이 모양으로 돌려주기. 여기 없는 칸은 나가지 않아요"),
                           ("TestClient(app)", "서버를 켜지 않고 코드로 요청 보내 보기. 실제로는 <code>uvicorn service:app</code>으로 켜요")]), "s1"),
    K.step(2, names[2], "질문의 길이를 정해 두면, 어긋난 요청은 RAG까지 가지 않아요. ①에 이미 있는 <code>Field</code>가 하는 일이에요.",
           K.idea("창구에서 주문서를 먼저 훑어보고, 빈 주문서면 주방에 보내지 않고 돌려줘요.", "RAG는 부를 때마다 돈과 시간이 들어요. 답할 수 없는 게 뻔한 요청은 창구에서 거르는 게 싸요.")
           + K.out("b2")
           + "<p>누구나 부를 수 있는 주소라서, 보내는 쪽이 늘 제대로 보낼 거라고 믿을 수 없어요. <code>Field(min_length=5, max_length=300)</code>이 그 선이에요.</p>"
           + K.result("s2")
           + K.code_table([("Field(min_length=5, max_length=300)", "글자 수의 아래와 위"), ("422", "\"읽기는 했는데 내용이 약속과 달라요\". 보낸 쪽이 고쳐야 해요")]), "s2"),
    K.step(3, names[3], "시간이 걸리는 준비는 서버가 켜질 때 한 번만 하고, 요청이 오면 꺼내 써요.",
           K.idea("손님이 올 때마다 오븐을 새로 데우는 식당은 없어요. 문 열기 전에 한 번 데워 두고 하루 종일 써요.",
                  "RAG도 모델과 색인을 불러오는 데 몇 초씩 걸려요. ①은 요청마다 <code>Rag()</code>를 새로 만들었어요.")
           + "<p>FastAPI에는 \"켜질 때\"와 \"꺼질 때\" 할 일을 적는 자리가 있어요. <code>lifespan</code> 함수에서 <code>yield</code> 위가 켜질 때, 아래가 꺼질 때예요. 만든 것은 <code>app.state</code>에 두고, 요청에서는 <code>request.app.state</code>로 꺼내요.</p>"
           + K.result("s3")
           + K.code_table([("FastAPI(lifespan=lifespan)", "켜고 끌 때 이 함수를 실행"), ("app.state.rag = Rag()", "앱에 물건을 매달아 두기. 이름은 자유예요"), ("with TestClient(app) as client", "<code>with</code>에 들어갈 때 켜지고 나올 때 꺼져요. <code>with</code> 없이 쓰면 lifespan이 실행되지 않아요")]), "s3"),
    K.step(4, names[4], "모델이 멈추면, 버그와 구별되는 번호와 안내를 돌려줘요. ③의 앱에 처리 함수 하나를 끼워 넣어요.",
           K.idea("재료가 떨어졌으면 \"오늘은 그 메뉴가 안 돼요\"라고 말해 줘야 해요. 아무 말 없이 문을 닫거나, 빈 접시를 내주면 손님은 무슨 일인지 몰라요.",
                  "HTTP에서는 번호가 그 말을 대신해요. 4로 시작하면 보낸 쪽이 고칠 일, 5로 시작하면 서버 쪽 일이에요.")
           + K.out("b4")
           + "<p><code>@app.exception_handler(TimeoutError)</code>는 \"처리 중에 이 오류가 나면 이렇게 답해라\"예요. 주소가 여러 개여도 한 번만 적으면 돼요. 503은 \"지금은 잠시 안 돼요\"라는 뜻이라, 받는 쪽이 조금 뒤 다시 보내도 된다는 걸 알 수 있어요.</p>"
           + K.result("s4")
           + K.code_table([("@app.exception_handler(TimeoutError)", "이 종류의 오류만 맡아요. 예상 못 한 버그는 그대로 500으로 나가게 둬요"), ("JSONResponse({…}, status_code=503)", "본문과 번호를 직접 정해 돌려주기"),
                           ("raise_server_exceptions=False", "시험할 때, 서버 오류를 파이썬 예외가 아니라 HTTP 응답으로 받아 보기")]), "s4"),
]
practice = [
    ("진짜 RAG 끼우기", "<code>Rag.__init__</code>에서 검색 모델과 색인을 불러오고, <code>Rag.ask</code>에서 <a href=\"rag-service.html#s3\">RAG 서비스 ③</a>의 순서를 실행해요. 바깥의 주소, 모양, 오류 처리는 그대로 써요."),
    ("출처가 잘못된 답", "<a href=\"rag-service.html#s5\">RAG 서비스 ⑤</a>처럼 모델이 준 적 없는 자료를 출처로 댔을 때도 200으로 내보내지 않아요. 전용 오류를 만들어 ④처럼 502(뒤에서 일하는 쪽이 이상한 답을 줌) 같은 번호로 바꿔요."),
    ("설정은 요청으로 받지 않기", "몇 개를 찾을지, 어떤 모델을 쓸지를 요청에서 받으면 보내는 사람이 비용을 정하게 돼요. 서버 설정에 둬요. 모르는 칸이 섞인 요청을 아예 거절하려면 <code>ConfigDict(extra=\"forbid\")</code>를 써요."),
    ("시험할 때 바꿔 끼우기", "<code>Depends</code>로 RAG를 받게 하면, 테스트에서만 가짜 RAG로 바꿀 수 있어요(<code>app.dependency_overrides</code>). 주소가 늘어나면 이 방식이 편해요."),
    ("오래 걸리는 답", "모델이 답을 쓰는 몇 초 동안 빈 화면을 보여 주기보다, 쓰는 대로 조금씩 보내는 방법(스트리밍)이 있어요. 외부 모델을 부를 때는 시간 제한을 꼭 걸어요. 그래야 ④의 오류가 나고, 한없이 기다리지 않아요."),
    ("서버를 여러 개 띄우면", "프로세스마다 lifespan이 따로 실행돼요. 넷을 띄우면 모델도 네 번 올라가니 메모리를 확인해요."),
    ("느린 곳 찾기", "요청마다 번호를 붙이고 찾기와 답하기에 걸린 시간을 남겨요. 이 기록은 <code>app.state</code>가 아니라 요청 안에서 만들어야 동시에 온 요청끼리 섞이지 않아요. 키와 질문 원문은 남기지 않아요."),
]
K.build(
    K.ROOT / "topics" / "backend" / "rag-api.html", title="FastAPI로 RAG 서비스 연결하기", h1="FastAPI로 RAG 서비스 연결하기",
    track="백엔드", crumb="백엔드 &gt; 검색과 RAG",
    one_line="답하는 함수에 <b>주소를 붙이면</b> 다른 프로그램이 쓸 수 있는 API가 돼요. API는 요청을 받아 RAG에 넘기고 결과를 돌려줄 뿐이고, 이상한 요청과 고장을 <b>다른 번호로</b> 알려 줘요.",
    why=why, whole=whole, steps=steps, code_file=f"examples/rag_api/{FILE}", practice=practice,
    libs=[
        ("①", "<code>FastAPI</code>, <code>@app.post</code>", "주소와 함수 연결 (fastapi)"), ("①", "<code>BaseModel</code>, <code>Field</code>", "주고받을 모양과 길이 (Pydantic)"),
        ("①", "<code>TestClient</code>", "서버 없이 요청 보내기 (fastapi, httpx)"), ("③", "<code>asynccontextmanager</code>, <code>app.state</code>", "켤 때 준비, 끌 때 정리"), ("④", "<code>exception_handler</code>, <code>JSONResponse</code>", "오류를 HTTP 응답으로"),
    ],
    next_rows=[
        ("<a href=\"rag-service.html\">RAG 서비스</a>", "이 안에 들어갈 RAG 만들기"), ("<a href=\"fastapi.html\">FastAPI 지식 관리 API</a>", "주소를 여러 개 만들고 데이터를 넣고 고치기"),
        ("<a href=\"service-flow.html\">로직 밖에서 서비스를 완성하기</a>", "설정, DB, 오류 처리를 갖춘 서비스 전체"),
    ],
    sources=[
        "다루는 범위: Day31 (2026-11-30) FastAPI &amp; LangChain Integration. 요청과 응답의 모양, lifespan으로 한 번 준비하기, 오류를 HTTP로 바꾸기. RAG 부분은 RAG 서비스 쪽에 모으고, 의존성 바꿔 끼우기, 실행 기록은 🛠️ 실제로 할 때에 정리했어요",
        f"예제: <code>examples/rag_api/{FILE}</code> (이 파일 하나로 실행돼요). 안내문은 이 노트용 가상 자료예요",
        f"결과 값: <code>tools/pages/rag_api.py</code>가 실제로 요청을 보내 받은 결과 ({env}). RAG 자리는 제목을 맞춰 보는 작은 클래스예요",
        "공식 문서: <a href=\"https://fastapi.tiangolo.com/tutorial/body/\">Request Body</a>, <a href=\"https://fastapi.tiangolo.com/advanced/events/\">Lifespan</a>, "
        "<a href=\"https://fastapi.tiangolo.com/tutorial/handling-errors/\">Handling Errors</a>, <a href=\"https://fastapi.tiangolo.com/tutorial/testing/\">Testing</a>",
    ],
)
