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


first, search, chain, service, http = (run(i) for i in names)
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
    "정상": ("completed", 1),
    "근거 없음": ("insufficient_evidence", 0),
    "후보에만 있던 출처": ("invalid_model_output", 1),
}, "④ 근거가 비면 모델을 부르지 않고, 주지 않은 출처는 출력 오류")
http_cases = http["http_cases"]
S.claim({label: outcome[:2] for label, outcome in http_cases.items()} == {
    "정상": (200, "completed"), "근거 없음": (200, "insufficient_evidence"),
    "서버 설정 섞기": (422, "extra_forbidden"), "너무 짧은 질문": (422, "string_too_short"),
    "후보에만 있던 출처": (500, "invalid_model_output"),
}, "⑤ 정상 결과, 입력 오류, 모델 출력 오류에 서로 다른 상태를 준다")
sources = http_cases["정상"][2]
S.claim([source["id"] for source in sources] == selected and
        all(not outcome[2] for label, outcome in http_cases.items() if label != "정상"),
        "⑤ 정상 응답의 출처는 실제로 넣은 자료이고 나머지는 출처가 없다")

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
    "s4": S.table("서비스를 바로 호출해 본 결과", ["상황", "업무 상태 또는 오류", "모델 호출"], [
        [label, status, calls_] for label, (status, calls_) in cases.items()
    ], [f"근거가 없으면 모델을 {cases['근거 없음'][1]}번 불러요. 줄 자료가 없는데 모델을 부르면 비용만 들고, 모델이 아는 척 지어낼 수도 있어요.",
        "2번 자료는 검색 후보에는 있었지만 ②에서 고르지 않아 모델에게 준 적이 없어요. 그 번호를 출처로 대면 출력 오류예요."]),
    "s5": S.table("POST /rag/ask 실제 응답", ["상황", "HTTP", "업무 상태 또는 오류", "출처"], [
        [label, status, outcome, ", ".join(f"[{source['id']}] {escape(source['title'])}" for source in items) or "없음"]
        for label, (status, outcome, items) in http_cases.items()
    ], ["근거가 없어도 HTTP는 200이에요. 요청은 제대로 처리됐고, 답할 자료가 없었다는 건 업무 상태(<code>insufficient_evidence</code>)로 알려요.",
        "입력이 계약에 맞지 않으면 FastAPI가 서비스에 넘기기 전에 422로 돌려줘요. 서비스 코드는 실행되지 않아요.",
        "모델이 약속을 어긴 답은 예외 처리 함수가 500으로 바꿔요. 요청자의 잘못이 아니라 서버 쪽 문제라서요."]),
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
    + "<p>이 쪽의 질문은 하나예요. <b>질문을 받는 API 안에서 검색, 모델, 답을 어떻게 잇나?</b> 요청 처리가 성공해도 질문에 답할 자료가 없을 수 있어요. "
      "아래는 같은 분류의 문서를 검색하는 두 요청을 실제로 보낸 결과예요.</p>"
    + K.out("why")
)

steps = [
    K.step(1, names[1], "클라이언트가 보낼 값과 서버가 돌려줄 값의 모양을 정해요.",K.idea("RAG를 다른 프로그램이 쓰려면 HTTP로 부를 수 있는 <b>API</b>가 있어야 해요. 그 첫 일은 주고받을 모양을 약속하는 거예요.", "클라이언트가 보낼 것(질문, 분류)과 서버가 돌려줄 것(답, 상태, 출처)을 Pydantic 클래스로 적어요. 모양이 어긋난 요청은 서버가 들어오는 문에서 바로 돌려보내요.")
           + 
           "<p>질문 양쪽 공백을 뺀 뒤 길이를 검사해요. 서버가 관리하는 검색 상한을 요청에서 받으면 "
           "클라이언트가 비용과 응답 길이를 정하게 돼요. 허용한 필드만 받아요.</p>"
           + K.result("s1")
           + K.code_table([("ConfigDict(extra='forbid', strict=True)", "선언되지 않은 필드를 거절하고 자료형을 바꿔 끼우지 않아요."),
                           ("Answer", "업무 상태, 답, 출처 속 필드를 정의한 응답 모델이에요.")]), "s1"),
    K.step(2, names[2], "검색한 후보를 다시 정렬한 뒤 모델이 읽을 자료를 골라요.",K.idea("검색한 후보를 그대로 쓰지 않고, 순서를 다시 정한 뒤 위쪽 몇 개만 모델에게 줘요. 이 예제는 간단한 규칙으로 정렬하지만, 실제로는 RAG 검색 고치기 쪽의 재정렬 모델이 들어갈 자리예요.", "몇 개를 고를지, 글자 수를 얼마까지 줄지가 여기서 정해져요. 고른 조각은 나중에 출처를 확인할 기준이 돼요.")
           + 
           "<p><b>Repository</b>는 자료를 읽는 코드를 모은 객체예요. 여기서는 단어가 겹치는 자료를 먼저 찾고, "
           "동점일 때 ID가 큰 후보를 앞에 둬요. <b>재정렬</b>은 같은 후보 안에서 시각이 적힌 자료를 앞으로 옮겨요. "
           "<code>candidate_k</code>는 검색 후보 수, <code>context_k</code>는 모델에 넣을 수, "
           "<code>max_chars</code>는 자료 전체의 글자 예산이에요.</p>"
           + K.code_table([("Document(page_content=..., metadata=...)", "본문과 서버가 확인한 출처 정보를 들고 다니는 LangChain 객체예요."),
                           ("select_context(candidates, settings)", "실제로 넣은 자료와 그 출처를 함께 돌려줘요.")])
           + K.kicker("이 단계까지 실행하면") + K.out("s2")
           + K.try_("글자 예산을 10자로 줄이면 어느 자료가 들어갈까요?", "try_budget")),
    K.step(3, names[3], "질문과 자료로 메시지를 만든 뒤 모델 자리에 준비한 함수를 호출해요.",K.idea("고른 자료와 질문으로 메시지를 만들고 모델을 불러요. RAG 서비스 쪽의 Prompt 틀을 그대로 써요.", "여기서도 모델 자리에는 정해진 답을 주는 함수를 끼워 둬요. API가 제대로 이어졌는지 확인하는 데는 진짜 모델이 필요 없어요.")
           + 
           "<p>메시지 틀인 <code>ChatPromptTemplate</code>에 질문과 자료를 채워요. <b>Runnable</b>은 "
           "입력을 받아 결과를 만드는 실행 단위예요. <code>|</code>로 연결하면 앞 출력이 뒤 입력으로 넘어가고 "
           "<code>invoke</code>에서 실행돼요. 이 예제의 모델 자리는 같은 답을 돌려주는 함수예요.</p>"
           + K.result("s3")
           + K.code_table([("PROMPT.invoke(values).to_messages()", "모델을 부르기 전에 완성한 메시지를 꺼내요."),
                           ("PROMPT | RunnableLambda(model)", "메시지 틀 뒤에 모델 역할을 할 함수를 이어요.")]), "s3"),
    K.step(4, names[4], "검색, 자료 고르기, 모델 호출, 출처 확인을 서비스 객체 하나로 묶어요.",K.idea("검색, 고르기, 모델 호출, 출처 확인을 각각 부르면 API 코드가 길고 복잡해져요.", "그래서 넷을 서비스 객체 하나에 묶어요. API는 이 객체에 질문을 넘기고 답을 받기만 해요. HTTP 일과 RAG 일이 나뉘어서 각각 따로 테스트할 수 있어요.")
           + 
           "<p>①~③의 부품을 <code>RagService.ask</code> 하나로 이어요. API 코드는 이 함수만 부르면 돼서, HTTP와 RAG 로직이 섞이지 않아요.</p>"
           "<p>두 가지를 정해요. 넣을 자료가 없으면 모델을 부르지 않고 <code>insufficient_evidence</code>를 돌려줘요. "
           "자료를 보냈다면 모델이 낸 JSON의 모양과, <code>source_ids</code>가 실제로 넣은 자료의 번호인지 확인해요(<a href='prompt-contract.html'>Prompt와 출력 계약</a> ④와 같은 생각이에요).</p>"
           + K.result("s4")
           + K.code_table([("Draft.model_validate_json(message.content)", "모델의 JSON을 읽고 필드와 자료형을 검사해요."),
                           ("set(ids) <= sources.keys()", "출처가 모두 실제로 모델에게 준 자료에 있는지 확인해요."),
                           ("raise ServiceError(\"invalid_model_output\")", "약속을 어긴 답에 이름을 붙여 올려요. ⑤에서 HTTP 응답으로 바꿔요.")]), "s4"),
    K.step(5, names[5], "앱이 열릴 때 서비스를 한 번 조립해 두고, POST /rag/ask 경로가 그 서비스를 받아 답하게 해요. 그리고 실제 HTTP 요청으로 확인해요.",K.idea("서비스를 만드는 데는 시간이 걸려요. 모델과 색인을 불러와야 하니까요. 요청마다 새로 만들면 매번 느려요.", "그래서 앱이 켜질 때 한 번 만들어 두고, 요청이 오면 그걸 꺼내 써요. 마지막으로 실제 HTTP 요청을 보내서 처음부터 끝까지 이어지는지 확인해요.")
           + 
           "<p>서비스(검색기와 체인)는 요청마다 새로 만들 필요가 없어요. <code>lifespan</code>에서 앱이 열릴 때 한 번 만들어 <code>app.state</code>에 두고, "
           "경로 함수는 <code>Depends(get_service)</code>로 그 서비스를 받아요. <b>Dependency Injection</b>은 이렇게 함수에 필요한 객체를 FastAPI가 넣어 주도록 선언하는 방식이에요.</p>"
           "<p><b>TestClient</b>는 서버를 따로 띄우지 않고 FastAPI에 HTTP 형식으로 요청해요. 입력 오류는 FastAPI가, 서비스가 올린 오류는 예외 처리 함수가 HTTP 응답으로 바꿔요.</p>"
           + K.result("s5")
           + K.code_table([("FastAPI(lifespan=lifespan)", "<code>yield</code> 앞에서 앱이 쓸 객체를 준비해요."),
                           ("Depends(get_service)", "현재 앱의 서비스를 꺼내 경로 함수에 전달해요."),
                           ("response_model=Answer", "정상 응답이 ①의 응답 모양인지 FastAPI가 검증해요."),
                           ("with TestClient(create_app()) as client", "앱 시작과 종료를 거쳐 요청을 보내 봐요.")]), "s5"),
]
flow = [
    [1, names[1], "질문과 분류 검증", "Question"],
    [2, names[2], "검색 후 다시 정렬", f"근거 {selected}"],
    [3, names[3], "메시지 구성과 호출", type(reply).__name__],
    [4, names[4], "근거 없으면 모델 생략", http_cases["정상"][1]],
    [5, names[5], "lifespan, Depends", f"HTTP {http_cases['정상'][0]}"],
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
        ("검색과 모델의 장애", "검색 DB가 멈추거나(<code>OSError</code>) 모델이 시간 안에 답하지 않으면(<code>TimeoutError</code>) 서비스에서 <code>search_unavailable</code>, <code>model_timeout</code>처럼 이름을 붙여 올리고, 예외 처리 함수에서 503, 504로 바꿔요. 요청자는 \"내 잘못(4xx)\"인지 \"서버 쪽 일시 문제(5xx)\"인지 구분할 수 있어요."),
        ("실행 기록", "요청마다 요청 ID를 만들고, 검색, 자료 고르기, 모델, 검증 단계별 시간과 모델 호출 수를 남기면 느린 곳과 실패한 곳을 찾을 수 있어요. 서비스 객체는 앱 전체가 함께 쓰고(Application Scope) 기록은 요청 안에서 만들어야(Request Scope) 동시 요청의 기록이 섞이지 않아요. 여러 워커를 쓰면 각 워커가 따로 자원을 준비하는지도 확인해요."),
    ],
    libs=[
        ("①, ④", "<code>BaseModel</code>, <code>model_validate_json</code>", "Pydantic으로 입력과 모델 초안 검사"),
        ("②, ③", "<code>Document</code>, <code>ChatPromptTemplate</code>, <code>RunnableLambda</code>", "LangChain의 자료, 메시지 틀, 실행 단계"),
        ("⑤", "<code>FastAPI</code>, <code>APIRouter</code>, <code>Depends</code>, <code>TestClient</code>", "API 등록과 의존성 연결, HTTP 요청 검증"),
    ],
    next_rows=[
        ("<a href='fastapi.html'>FastAPI 지식 관리 API</a>", "HTTP 요청과 Pydantic 검증"),
        ("<a href='rag-service.html'>RAG 서비스</a>", "넣은 출처와 답이 맞는지 확인하는 방법"),
        ("<a href='agent-tool-control.html'>Agent 도구 실행 제어</a>", "서비스를 여러 업무 도구 중 하나로 연결할 때"),
    ],
    sources=[
        "Day31 (2026-11-30) FastAPI &amp; LangChain Integration. 검색 후보와 실제 근거, LangChain 체인, 서비스 조립, 업무 상태와 HTTP 응답. 객체 수명(Scope), 실행 기록, 장애 코드는 🛠️ 실제로 할 때에 정리했어요",
        "예제: <code>examples/rag_api/service.py</code>. 가상 안내문, 로컬 단어 검색과 규칙 재정렬, 미리 정한 모델 답을 사용해요. HTTP 처리, 상태 분기, 출처 검사는 실제 실행했어요",
        "공식 문서: <a href='https://fastapi.tiangolo.com/advanced/events/'>Lifespan</a>, "
        "<a href='https://fastapi.tiangolo.com/tutorial/dependencies/'>FastAPI Dependencies</a>, "
        "<a href='https://fastapi.tiangolo.com/tutorial/testing/'>FastAPI Testing</a>, "
        "<a href='https://reference.langchain.com/python/langchain-core/runnables/base/Runnable'>LangChain Runnable</a>",
    ],
)
S.save(PAGE.with_name(PAGE.stem + "-data.js"), {
    "code": code, "names": names, "range": [1, len(names)], "outs": outs, "flow": flow, "env": env,
})
