"""Day31 주제 페이지와 단계별 실행 결과를 만든다."""
from html import escape
from importlib.metadata import version
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K
import stepcode as S

EXAMPLE = K.ROOT / "examples" / "rag_api" / "service.py"
PAGE = K.ROOT / "topics" / "backend" / "rag-api.html"
code = S.parse(EXAMPLE.read_text(encoding="utf-8"))
names = S.names(code)
env = ", ".join([f"Python {sys.version.split()[0]}"] + [
    f"{package} {version(package)}" for package in ("fastapi", "langchain-core", "pydantic", "httpx")
])


def run(stage):
    return S.run(code, stage, EXAMPLE.parent, filename=EXAMPLE.name)


first, search, chain, service, scope, http = (run(i) for i in names)
inputs = first["INPUTS"]
checks = first["input_checks"]
S.claim(checks["정상"] == inputs["정상"]["question"].strip(), "① 질문 양쪽 공백을 제거한다")
S.claim(checks["서버 설정 섞기"] == "extra_forbidden" and checks["너무 짧은 질문"] == "string_too_short",
        "① 서버 설정 필드와 짧은 질문을 각각 거절한다")
candidates = [doc.metadata["id"] for doc in search["candidates"]]
selected = list(search["selected"])
tiny, tiny_sources = search["select_context"](search["candidates"], search["Settings"](max_chars=10))
S.claim(candidates == [2, 1] and selected == [1] and not tiny_sources and not tiny,
        "② 정렬 뒤 1번만 들어가고 예산 10자에는 근거가 없다")
messages = chain["messages"]
reply = chain["model_reply"]
S.claim([message.type for message in messages] == ["system", "human"] and
        search["context"] in messages[-1].content, "③ 사용자 메시지에 선택한 근거를 담는다")
cases = service["service_cases"]
S.claim(cases == {
    "정상": ("completed", 1, ["search", "context", "model", "validate"]),
    "근거 없음": ("insufficient_evidence", 0, ["search", "context"]),
    "후보에만 있던 출처": ("invalid_model_output", 1, ["search", "context", "model", "validate"]),
    "검색 장애": ("search_unavailable", 0, ["search"]),
    "모델 시간 초과": ("model_timeout", 1, ["search", "context", "model"]),
}, "④ 업무 상태와 각 실패를 구분하고, 근거가 비면 모델을 생략한다")
shared, distinct, calls, released = scope["scope_checks"]
S.claim(shared and distinct and calls == [1, 0] and released,
        "⑤ 서비스는 공유하고 기록은 분리하며 앱 종료 시 상태를 치운다")
http_cases = http["http_cases"]
S.claim({label: outcome[:2] for label, outcome in http_cases.items()} == {
    "정상": (200, "completed"), "근거 없음": (200, "insufficient_evidence"),
    "서버 설정 섞기": (422, "extra_forbidden"), "너무 짧은 질문": (422, "string_too_short"),
    "후보에만 있던 출처": (500, "invalid_model_output"),
    "검색 장애": (503, "search_unavailable"), "모델 시간 초과": (504, "model_timeout"),
}, "⑥ 정상 결과와 입력, 검색, 모델 오류에 서로 다른 상태를 준다")
sources = http_cases["정상"][2]
S.claim([source["id"] for source in sources] == selected and
        all(not outcome[2] for label, outcome in http_cases.items() if label != "정상"),
        "⑥ 정상 응답의 출처는 실제로 넣은 자료이고 나머지는 출처가 없다")

outs = {
    "why": S.table("같은 경로에 보낸 두 요청", ["질문", "HTTP 상태", "업무 상태"], [
        [escape(inputs[label]["question"].strip()), http_cases[label][0], http_cases[label][1]]
        for label in ("정상", "근거 없음")
    ], ["HTTP 상태는 요청을 어떻게 처리했는지, 업무 상태는 질문에 답할 수 있었는지를 알려줘요."]),
    "s1": S.table("요청의 JSON을 검사한 결과", ["요청", "검사 뒤 질문 또는 오류 코드"],
                  [[label, escape(value)] for label, value in checks.items()],
                  ["<code>context_k</code>는 모델에 넣을 자료 수를 제한하는 서버 설정이에요."]),
    "s2": S.box("검색 후보와 모델에 보낼 자료", [
        (f"검색 순서: {candidates}", 1),
        (f"포함한 ID: {selected}", 2, "newf"),
        (search["context"], 3, "newf"),
    ], ["같은 단어 수인 후보는 이 예제에서 ID 내림차순으로 정렬해요.",
        "오후 시각이 적힌 자료가 앞으로 오고, 설정한 개수만 고른 결과예요.",
        "출처 번호와 본문을 같이 적어 다음 단계의 메시지에 넣어요."]),
    "try_budget": S.box("같은 후보에 글자 예산을 10으로 줄이면", [
        (f"포함한 ID: {list(tiny_sources)}", 1),
    ], ["줄 하나가 한도를 넘으면 통째로 빼요."]),
    "s3": S.box("메시지 틀과 체인 실행 결과", [
        (f"메시지 역할: {[message.type for message in messages]}", 1),
        (f"모델 반환 타입: {type(reply).__name__}", 2),
        (reply.content, 3, "newf"),
    ], ["<code>system</code>은 규칙, <code>human</code>은 질문과 자료예요.",
        "<code>AIMessage</code>는 모델 또는 이 예제의 대체 함수가 돌려주는 LangChain 객체예요.",
        "<code>answer</code>와 <code>source_ids</code>는 다음 단계에서 검사할 초안이에요."]),
    "s4": S.table("서비스를 바로 호출해 본 결과", ["상황", "업무 상태 또는 오류", "모델 호출", "실행 단계"], [
        [label, status, calls_, ", ".join(stages)] for label, (status, calls_, stages) in cases.items()
    ], [f"근거가 없으면 모델을 {cases['근거 없음'][1]}회 호출해요. 후보에는 있었지만 모델에 준 적 없는 출처는 출력 오류예요."]),
    "s5": S.box("같은 앱에서 요청을 연달아 보내면", [
        (f"공유 서비스 객체가 같은가: {shared}", 1),
        (f"요청 ID가 서로 다른가: {distinct}", 2, "newf"),
        (f"각 요청의 모델 호출 수: {calls}", 3, "newf"),
        (f"종료 후 서비스 상태가 사라졌나: {released}", 4),
    ], ["앱이 한 번 만든 서비스를 두 요청이 받아요.", "요청을 구분할 식별자는 각각 만들어요.",
        "두 번째 요청에 첫 번째 요청의 호출 횟수가 섞이지 않아요.", "<code>lifespan</code> 종료 구간이 실행됐어요."]),
    "s6": S.table("POST /rag/ask 실제 응답", ["상황", "HTTP", "업무 상태 또는 오류", "출처"], [
        [label, status, outcome, ", ".join(f"[{source['id']}] {escape(source['title'])}" for source in items) or "없음"]
        for label, (status, outcome, items) in http_cases.items()
    ]),
}

why = (
    "<p>문화센터 안내 API에 질문을 보내면 서버가 <b>RAG</b>로 답해요. "
    "RAG는 질문과 가까운 자료를 찾아 모델에게 함께 주는 방식이에요. "
    "아래 안내문이 이 예제에서 검색하는 자료 전체예요.</p>"
    + K.table(["ID", "분류", "제목", "본문"], search["ROWS"])
    + "<p>요청의 <code>question</code>은 질문이고 <code>category</code>는 검색할 분류예요. "
      "두 값은 서버에 JSON으로 보내요.</p>"
    + K.table(["상황", "요청 JSON"], [
        [label, f"<code>{escape(http['json'].dumps(payload, ensure_ascii=False))}</code>"]
        for label, payload in inputs.items()
    ])
    + "<p>요청 처리가 성공해도 질문에 답할 자료가 없을 수 있어요. "
      "아래는 같은 분류의 문서를 검색하는 두 요청을 실제로 보낸 결과예요.</p>"
    + K.out("why")
)

steps = [
    K.step(1, names[1], "클라이언트가 보낼 값과 서버가 돌려줄 값의 모양을 정해요.",
           "<p>질문 양쪽 공백을 뺀 뒤 길이를 검사해요. 서버가 관리하는 검색 상한을 요청에서 받으면 "
           "클라이언트가 비용과 응답 길이를 정하게 돼요. 허용한 필드만 받아요.</p>"
           + K.code_table([("ConfigDict(extra='forbid', strict=True)", "선언되지 않은 필드를 거절하고 자료형을 바꿔 끼우지 않아요."),
                           ("Answer", "업무 상태, 답, 출처 속 필드를 정의한 응답 모델이에요.")]), "s1"),
    K.step(2, names[2], "검색한 후보를 다시 정렬한 뒤 모델이 읽을 자료를 골라요.",
           "<p><b>Repository</b>는 자료를 읽는 코드를 모은 객체예요. 여기서는 단어가 겹치는 자료를 먼저 찾고, "
           "동점일 때 ID가 큰 후보를 앞에 둬요. <b>재정렬</b>은 같은 후보 안에서 시각이 적힌 자료를 앞으로 옮겨요. "
           "<code>candidate_k</code>는 검색 후보 수, <code>context_k</code>는 모델에 넣을 수, "
           "<code>max_chars</code>는 자료 전체의 글자 예산이에요.</p>"
           + K.code_table([("Document(page_content=..., metadata=...)", "본문과 서버가 확인한 출처 정보를 들고 다니는 LangChain 객체예요."),
                           ("select_context(candidates, settings)", "실제로 넣은 자료와 그 출처를 함께 돌려줘요.")])
           + K.kicker("이 단계까지 실행하면") + K.out("s2")
           + K.try_("글자 예산을 10자로 줄이면 어느 자료가 들어갈까요?", "try_budget")),
    K.step(3, names[3], "질문과 자료로 메시지를 만든 뒤 모델 자리에 준비한 함수를 호출해요.",
           "<p>메시지 틀인 <code>ChatPromptTemplate</code>에 질문과 자료를 채워요. <b>Runnable</b>은 "
           "입력을 받아 결과를 만드는 실행 단위예요. <code>|</code>로 연결하면 앞 출력이 뒤 입력으로 넘어가고 "
           "<code>invoke</code>에서 실행돼요. 이 예제의 모델 자리는 같은 답을 돌려주는 함수예요.</p>"
           + K.code_table([("PROMPT.invoke(values).to_messages()", "모델을 부르기 전에 완성한 메시지를 꺼내요."),
                           ("PROMPT | RunnableLambda(model)", "메시지 틀 뒤에 모델 역할을 할 함수를 이어요.")]), "s3"),
    K.step(4, names[4], "서비스 함수에서 검색부터 검증까지 묶고, 어디서 실패했는지 기록해요.",
           "<p>검색이 끝나고 넣을 자료가 없다면 <code>insufficient_evidence</code>를 돌려줘요. "
           "자료를 보냈다면 모델이 낸 JSON의 모양과 <code>source_ids</code>가 실제로 넣은 자료의 ID인지 확인해요. "
           "잘못된 출처, 검색 장애, 모델 시간 초과는 각각 이름을 붙여 API까지 올려요.</p>"
           + K.code_table([("Draft.model_validate_json(message.content)", "모델의 JSON을 읽고 필드와 자료형을 검사해요."),
                           ("set(ids) <= sources.keys()", "출처가 모두 실제로 모델에게 준 자료에 있는지 확인해요."),
                           ("Meter.measure(stage, call, ...)", "실패한 경우에도 걸린 시간을 단계별로 남겨요.")]), "s4"),
    K.step(5, names[5], "공유할 서비스를 앱이 열릴 때 조립하고, 실행 기록은 요청마다 만들어요.",
           "<p><b>Application Scope</b>는 앱의 수명 동안, <b>Request Scope</b>는 요청 하나가 처리되는 동안이에요. "
           "서비스는 앱 상태인 <code>app.state</code>에 두고, 요청 ID와 실행 시간, 모델 호출 수를 담는 "
           "<code>Meter</code>는 요청 안에서 만들어요. <b>Dependency Injection</b>은 엔드포인트에 필요한 "
           "서비스 객체를 FastAPI가 전달하도록 선언하는 방식이에요.</p>"
           + K.code_table([("FastAPI(lifespan=lifespan)", "<code>yield</code> 앞에서 준비하고, 앱을 닫으면 <code>finally</code>를 실행해요."),
                           ("Depends(get_service)", "현재 앱의 서비스를 꺼내 처리 함수에 전달해요."),
                           ("APIRouter(prefix='/rag')", "공통 경로 접두사 아래에 요청 처리 함수를 묶어요.")]), "s5"),
    K.step(6, names[6], "FastAPI에 정상 요청과 실패 사례를 보내 HTTP 상태와 응답 본문을 같이 봐요.",
           "<p><b>TestClient</b>는 서버를 별도로 띄우지 않고도 FastAPI에 HTTP 형식으로 요청해요. "
           "검색 장애와 모델 시간 초과는 서버가 조립할 객체를 바꿔 재현해요. 클라이언트는 모든 경우에 같은 경로를 써요. "
           "입력 오류는 FastAPI가, 서비스에서 올린 오류는 예외 처리 함수가 HTTP 응답으로 바꿔요.</p>"
           + K.code_table([("with TestClient(create_app()) as client", "앱 시작과 종료 구간을 거쳐 요청을 테스트해요."),
                           ("response_model=Answer", "FastAPI에서 정상 응답의 필드와 자료형을 검증해요.")]), "s6"),
]
flow = [
    [1, names[1], "질문과 분류 검증", "Question"],
    [2, names[2], "검색 후 다시 정렬", f"근거 {selected}"],
    [3, names[3], "메시지 구성과 호출", type(reply).__name__],
    [4, names[4], "출처 검증과 상태 결정", http_cases["정상"][1]],
    [5, names[5], "앱 서비스 재사용", "요청별 Meter"],
    [6, names[6], "실제 응답 읽기", f"HTTP {http_cases['정상'][0]}"],
]

K.build(
    PAGE, title="FastAPI로 RAG 서비스 연결하기", h1="FastAPI로 RAG 서비스 연결하기",
    track="백엔드", crumb="백엔드 &gt; 검색과 RAG",
    one_line="FastAPI는 HTTP 요청을 검사해 서비스에 넘기고, LangChain은 질문과 자료를 모델 호출로 이어요. 서비스가 답과 출처를 확인해 API 응답을 만들어요.",
    why=why, whole=('<p>질문이 들어오면 검색과 답 생성, 출처 검증을 정해 둔 순서로 실행해요. '
                   '마지막에는 요청자가 받는 업무 상태와 출처를 HTTP 응답에서 확인해요.</p>'
                   '<div class="flow" id="flow"></div>'),
    steps=steps, code_file=EXAMPLE.relative_to(K.ROOT).as_posix(),
    practice=[
        ("환경과 접속", "배포 환경에 따라 바뀌는 DB 주소, 모델 이름, 검색 상한은 서버 설정으로 주입해요. 키와 연결 주소는 응답이나 기록에 넣지 않아요."),
        ("공유 객체의 수명", "서버 프로세스마다 서비스가 따로 생겨요. 모델을 첫 요청에서 지연 로딩하면 시작 시간은 줄고 첫 응답이 느려질 수 있어요. 연결 풀은 공유하고 DB 연결은 조회하는 동안만 빌려요."),
        ("검색과 답 품질", "벡터 검색은 <a href='embedding.html'>Embedding과 Vector Search</a>, Cross-Encoder로 후보를 다시 정렬하는 방법은 <a href='rag-rerank.html'>RAG 검색 고치기</a>에서 다뤄요. 출처 번호를 확인한 뒤에도 답이 본문과 맞는지 따로 평가해요."),
        ("실행 기록", "요청 ID, 단계명, 시간, 모델 호출 수로 실패 위치를 찾을 수 있어요. 동시 요청의 기록은 요청 ID로 찾아보고, 여러 워커를 쓰면 각 워커가 따로 자원을 준비하는지도 확인해요."),
    ],
    libs=[
        ("①, ④", "<code>BaseModel</code>, <code>model_validate_json</code>", "Pydantic으로 입력과 모델 초안 검사"),
        ("②, ③", "<code>Document</code>, <code>ChatPromptTemplate</code>, <code>RunnableLambda</code>", "LangChain의 자료, 메시지 틀, 실행 단계"),
        ("⑤, ⑥", "<code>FastAPI</code>, <code>APIRouter</code>, <code>Depends</code>, <code>TestClient</code>", "API 등록과 의존성 연결, HTTP 요청 검증"),
    ],
    next_rows=[
        ("<a href='fastapi.html'>FastAPI 지식 관리 API</a>", "HTTP 요청과 Pydantic 검증"),
        ("<a href='rag-service.html'>RAG 서비스</a>", "넣은 출처와 답이 맞는지 확인하는 방법"),
        ("<a href='agent-tool-control.html'>Agent 도구 실행 제어</a>", "서비스를 여러 업무 도구 중 하나로 연결할 때"),
    ],
    sources=[
        "Day31 (2026-11-30) FastAPI &amp; LangChain Integration. 서버 조립과 객체 수명, 검색 후보와 실제 근거, LangChain 체인, 업무 상태와 HTTP 응답",
        "예제: <code>examples/rag_api/service.py</code>. 가상 안내문, 로컬 단어 검색과 규칙 재정렬, 미리 정한 모델 답을 사용해요. HTTP 처리, 상태 분기, 출처 검사, 객체 수명은 실제 실행했어요",
        "공식 문서: <a href='https://fastapi.tiangolo.com/advanced/events/'>Lifespan</a>, "
        "<a href='https://fastapi.tiangolo.com/tutorial/dependencies/'>FastAPI Dependencies</a>, "
        "<a href='https://fastapi.tiangolo.com/tutorial/testing/'>FastAPI Testing</a>, "
        "<a href='https://reference.langchain.com/python/langchain-core/runnables/base/Runnable'>LangChain Runnable</a>",
    ],
)
S.save(PAGE.with_name(PAGE.stem + "-data.js"), {
    "code": code, "names": names, "range": [1, len(names)], "outs": outs, "flow": flow, "env": env,
})
