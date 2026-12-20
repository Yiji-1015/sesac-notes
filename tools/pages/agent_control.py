"""Day32 주제 페이지와 단계별 실행 결과를 만든다."""
from html import escape
from importlib.metadata import version
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import sqlite3
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K
import stepcode as S

EXAMPLE = K.ROOT / "examples" / "agent_control" / "agent.py"
PAGE = K.ROOT / "topics" / "backend" / "agent-tool-control.html"
code = S.parse(EXAMPLE.read_text(encoding="utf-8"))
names = S.names(code)
env = ", ".join([f"Python {sys.version.split()[0]}", f"SQLite {sqlite3.sqlite_version}"] + [
    f"{package} {version(package)}" for package in ("langchain", "langchain-core", "langgraph", "pydantic")
])


def run(stage):
    return S.run(code, stage, EXAMPLE.parent, filename=EXAMPLE.name)


first, repo, loop, control, verified, all_steps = (run(i) for i in names)
task = first["WORK"]
schema_checks = first["schema_checks"]
S.claim(schema_checks == [True, False, False], "① 정수 ID만 받으며 DB 경로는 거절한다")

with TemporaryDirectory() as directory:
    db = Path(directory) / "reports.db"
    repo["seed"](db)
    tools = repo["make_tools"](repo["Repository"](db))
    tool_inputs = {
        "search_by_title": {"keyword": "보행로"},
        "get_report_detail": {"report_id": 1},
        "count_reports_by_category": {"category": "행사"},
        "lookup_status": {"report_id": 3},
        "rag_search": {"keyword": "야간"},
    }
    db_results = {tool.name: tool.invoke(tool_inputs[tool.name]) for tool in tools}
    call_demo = loop["single"](tools)["messages"]
    request, response = call_demo[1:3]

    title = ("title-1", "search_by_title", {"keyword": "보행로"})
    detail = ("detail-1", "get_report_detail", {"report_id": 1})
    batch = control["ask_tools"](title, detail)
    previous = control["ask_tools"](title)
    title_answer = control["ToolMessage"](
        content=json.dumps(db_results[title[1]], ensure_ascii=False), name=title[1], tool_call_id=title[0],
    )
    ledger = control["Ledger"](task["순차"], verified={title[0]: (title[1], title_answer.content)})
    allowed = control["allowed"]
    order = [
        allowed(ledger, batch.tool_calls[-1], [batch, title_answer]),
        allowed(ledger, batch.tool_calls[-1], [previous, title_answer, control["ask_tools"](detail)]),
    ]
    normal = verified["run_task"](tools, task["순차"], [previous, control["ask_tools"](detail)])
    asserted = verified["run_task"](tools, task["순차"], [])
    missing_tools = repo["make_tools"](repo["Repository"](db.with_name("absent.db")))
    cases = all_steps["demo_cases"](tools, missing_tools)

S.claim(db_results["search_by_title"]["value"] == [1, 2] and
        db_results["count_reports_by_category"]["value"] == 0 and
        db_results["count_reports_by_category"]["status"] == "ok", "② 제목은 ID 순으로 조회하며 집계 0은 성공이다")
S.claim(request.tool_calls[0]["id"] == response.tool_call_id and response.status == "success" and
        json.loads(response.content) == db_results["count_reports_by_category"],
        "③ 모델의 요청과 실제 도구 결과가 같은 ID로 연결된다")
S.claim(order == [False, True], "④ 같은 묶음은 막고 앞선 검색 응답이 있으면 허용한다")
S.claim(normal["status"] == "completed" and len(normal["verified"]) == len(task["순차"].required) and
        asserted["model_said_done"] and asserted["status"] == "incomplete" and not asserted["verified"],
        "⑤ 완료는 확인한 도구 결과로 결정한다")
S.claim({label: case["status"] for label, case in cases.items()} == {
    "순차": "completed", "같은 묶음": "incomplete", "다른 ID": "incomplete", "독립": "completed",
    "개수 0": "completed", "검색 결과 없음": "not_found", "말로만 완료": "incomplete",
    "도구 호출 상한": "tool_limit", "모델 호출 상한": "incomplete",
    "다른 ID가 담긴 응답": "execution_error", "DB 장애": "execution_error",
}, "⑥ 정상, 결과 없음, 미완료, 실행 오류가 구분된다")
S.claim(cases["독립"]["batches"] == [["rag-1", "status-1"]] and
        cases["순차"]["batches"] == [["title-1"], ["detail-1"]] and
        cases["같은 묶음"]["errors"] == cases["다른 ID"]["errors"] == ["out_of_scope"],
        "⑥ 독립 호출은 한 묶음에서 실행되고 후속 호출은 이전 결과가 필요하다")
S.claim(cases["도구 호출 상한"]["verified"] == cases["모델 호출 상한"]["verified"] == ["title-1"] and
        cases["모델 호출 상한"]["model_calls"] == 1 and cases["순차"]["model_calls"] == 3 and
        cases["다른 ID가 담긴 응답"]["errors"] == ["invalid_output"] and cases["DB 장애"]["errors"] == ["db_unavailable"],
        "⑥ 호출 상한, 출력 계약 오류, DB 장애가 구분된다")


def show(value):
    return f"<code>{escape(json.dumps(value, ensure_ascii=False))}</code>"


outs = {
    "why": S.table("두 실행의 최종 판단", ["모델이 요청한 일", "마지막 모델 메시지", "서버의 업무 상태"], [
        ["제목 검색 후 첫 보고서 상세", "완료했어요.", normal["status"]],
        ["도구 요청 없음", "완료했어요.", asserted["status"]],
    ], ["업무를 처리했다는 모델 문장은 양쪽에서 같아요. 서로 다른 것은 서버가 확인한 실행 결과예요."]),
    "s1": S.table("상세 조회 입력 검사", ["모델이 보낸 인수", "허용"], [
        [show(args), "예" if ok else "아니요"]
        for args, ok in zip([{"report_id": 1}, {"report_id": "1"}, {"report_id": 1, "db_path": "other.db"}],
                            schema_checks)
    ], ["DB 파일 경로는 서버가 도구를 만들 때 정해요."]),
    "s2": S.table("각 도구가 실제로 조회한 결과", ["도구", "인수", "결과"], [
        [f"<code>{name}</code>", show(tool_inputs[name]), show(db_results[name]["value"])]
        for name in tool_inputs
    ], [f"제목 검색은 첫 보고서를 고를 수 있게 ID를 정렬해 돌려줘요. 집계의 <code>{db_results['count_reports_by_category']['value']}</code>도 계산한 값이에요."]),
    "s3": S.box("도구 요청, 도구 응답, 마지막 모델 메시지", [
        (f"AIMessage.tool_calls[0].id = {request.tool_calls[0]['id']}", 1),
        (f"ToolMessage.tool_call_id = {response.tool_call_id}", 2, "newf"),
        (f"ToolMessage.content = {response.content}", 3, "newf"),
        (f"마지막 모델 메시지 = {call_demo[-1].content}", 4),
    ], ["모델이 집계 도구를 요청하며 붙인 번호예요.", "실행 결과가 돌아올 때 같은 번호로 어느 호출의 결과인지 찾아요.",
        "DB 집계는 <code>value</code>에 들어 있고 집계 자체가 성공해서 <code>status</code>는 <code>ok</code>예요.",
        "마지막 모델 메시지는 화면에 낼 말이에요. 서버는 ⑤에서 별도로 업무 상태를 판단해요."]),
    "s4": S.table("상세 조회를 실행하기 전 확인", ["모델이 호출을 배치한 방식", "상세 조회를 허용하는가"], [
        [label, "예" if ok else "아니요"]
        for label, ok in zip(["제목 검색과 같은 묶음", "검증된 제목 검색 결과를 받은 다음 묶음"], order)
    ], ["한 <code>AIMessage</code>에서 함께 요청한 도구는 같은 묶음이에요. 선행 결과는 그보다 앞의 메시지에서 찾아요."]),
    "s5": S.box("순서대로 호출했을 때 서버가 확인한 것", [
        (f"기록으로 확인한 호출 ID = {normal['verified']}", 1),
        (f"필요한 도구별 결과 = {normal['matching']}", 2, "newf"),
        (f"서버가 정한 결과 = {normal['status']}", 3, "newf"),
    ], ["호출과 응답 메시지를 서버 기록의 ID, 도구 이름, 결과와 대조해요.",
        "업무에서 요구한 도구 결과가 각각 있는지 확인해요.", "필요한 도구가 모두 성공한 경우예요."]),
    "s6": S.table("같은 보고서 데이터로 비교한 실행", ["상황", "서버 결과", "확인된 호출", "도구 오류"], [
        [label, f"<code>{case['status']}</code>", ", ".join(case["verified"]) or "없음",
         ", ".join(case.get("errors", [])) or "없음"]
        for label, case in cases.items()
    ]),
    "try_limit": S.box("모델 호출 상한을 줄이면", [
        (f"기본 설정에서 호출 수: {cases['순차']['model_calls']}", 1),
        (f"상한을 1로 줄인 뒤 호출 수: {cases['모델 호출 상한']['model_calls']}", 2),
        (f"남은 실행 기록: {cases['모델 호출 상한']['verified']}", 3, "newf"),
    ], ["모델은 제목을 검색하고, 상세를 요청하고, 최종 답을 만들 때 호출돼요.",
        "다음 모델 호출 전에 중단돼요.", "제목 검색은 실행됐지만 상세 조회는 실행되지 않았어요."]),
}

why = (
    "<p>보고서 조회 <b>Agent</b>는 모델이 요청에 맞춰 도구를 고르고 서버가 그 도구를 실행하는 프로그램이에요. "
    "아래 표가 예제의 보고서 전체예요. <code>id</code>는 한 보고서를 가리키는 번호예요.</p>"
    + K.table(["ID", "제목", "분류", "상태", "본문"], repo["REPORTS"])
    + "<p>이 예제에서는 서버가 처리할 업무를 미리 정해 둬요. "
      "‘첫 보고서’는 제목에 문자열이 들어간 문서 중 ID가 가장 작은 보고서예요.</p>"
    + K.table(["질문", "서버가 요구하는 도구와 인수"], [
        [work.question, show(work.required)] for work in task.values()
    ])
    + "<p>보고서를 찾기만 하거나 도구를 한 번도 요청하지 않아도, 모델은 ‘완료했어요’라고 답할 수 있어요. "
      "같은 최종 문장을 보낸 두 실행을 서버가 어떻게 판단했는지 볼게요.</p>"
    + K.out("why")
)

steps = [
    K.step(1, names[1], "질문의 업무 범위와 각 도구가 받을 인수를 따로 선언해요.",K.idea("Agent에게 도구를 주는 것은 직원에게 열쇠를 주는 것과 같아요. 어떤 문을 열어도 되는지 미리 정해 둬야 해요.", "그래서 두 가지를 선언해요. 이 질문이 무슨 일인지(<b>업무 범위</b>: 어떤 도구를 어떤 값으로 불러야 하는지)와, 도구마다 받을 수 있는 입력의 모양이에요. 모양 밖의 입력(문자로 된 번호, 모르는 칸)은 들어오는 문에서 거절해요.")
           + 
           "<p><b>Task</b>는 서버가 정한 업무 범위예요. 어떤 도구와 인수가 필요한지 기록해요. "
           "도구별 <b>입력 스키마</b>는 어떤 필드를 어떤 자료형으로 받을지 정해요. "
           "잘못된 필드를 받으면 서버 설정을 도구 입력처럼 다루게 되고, 문자열과 정수를 섞으면 같은 대상을 다르게 기록할 수 있어요.</p>"
           + K.result("s1")
           + K.code_table([("ConfigDict(extra='forbid', strict=True)", "알 수 없는 필드와 자료형이 다른 값을 거절해요."),
                           ("Field(ge=1)", "정수 중에서 1 이상을 보고서 ID로 받아요.")]), "s1"),
    K.step(2, names[2], "제목 검색, 상세 조회, 집계, 상태 조회, 근거 검색을 별도의 도구로 연결해요.",K.idea("한 도구에 이것저것 다 시키면 무엇을 했는지 확인하기 어려워요. 그래서 일을 쪼개 도구 하나에 한 가지 일만 맡겨요.", "제목으로 찾기, 번호로 상세 보기, 종류별로 세기, 상태 보기, 내용으로 찾기를 각각 도구로 만들어요. 모두 읽기만 하는 도구라 실수로 데이터를 바꿀 일이 없어요.")
           + 
           "<p>제목 검색은 글자 그대로 포함되는 제목을 찾고 상세 조회는 정확한 ID 한 건을 읽어요. 집계는 분류에 등록된 행을 세어요. "
           "각 도구가 고정된 SQL을 실행하고, 모델이 보낸 값은 <code>?</code> 자리에 전달해요. "
           "<b>Tool Factory</b>인 <code>make_tools</code>가 DB 읽기 객체를 들고 있는 도구들을 만들어요. "
           "내용을 찾는 도구의 검색은 이 예제에서 본문 문자열 조회로 줄였어요.</p>"
           + K.result("s2")
           + K.code_table([("@tool(args_schema=ReportId)", "도구를 등록할 때 모델이 보내는 입력을 스키마로 지정해요."),
                           ("sqlite3.connect(uri, uri=True)", "주소 끝의 <code>mode=ro</code>로 읽기 전용 연결을 열어요."),
                           ("db.execute(sql, args)", "SQL과 입력 값을 따로 전달해요.")]), "s2"),
    K.step(3, names[3], "도구 이름, 인수, 호출 ID를 전달하고 같은 호출 ID로 결과를 받아요.",K.idea("모델이 도구 여러 개를 한 번에 요청할 수 있어요. 결과가 돌아올 때 어느 요청의 결과인지 헷갈리면 안 돼요.", "그래서 요청마다 번호(<b>호출 ID</b>)를 붙이고, 결과에도 같은 번호를 달아 돌려줘요. 택배 송장 번호처럼 짝을 맞추는 표시예요.")
           + 
           "<p><code>create_agent</code>가 모델과 도구를 연결해 실행해요. "
           "모델의 <code>AIMessage</code>에 든 <code>tool_calls</code>는 작업 요청이에요. "
           "서버가 실행하고 <code>ToolMessage</code>로 결과를 실어 모델에게 돌려줘요. "
           "어느 요청의 결과인지 찾을 때 쓰는 <b>Tool Call ID</b>는 HTTP 요청 전체를 가리키는 요청 ID보다 범위가 작아요.</p>"
           + K.result("s3")
           + K.code_table([("AIMessage(tool_calls=[...])", "도구 이름, 인수, 호출 ID를 담은 모델 응답이에요."),
                           ("ToolMessage.tool_call_id", "도구의 실행 결과가 가리키는 호출 ID예요.")]), "s3"),
    K.step(4, names[4], "앞선 결과를 쓰는 호출인지 판단하고, 도구와 모델의 호출 상한을 따로 둬요.",K.idea("\"찾은 첫 보고서의 상세를 봐 줘\"는 찾기 결과가 나와야 상세를 볼 수 있어요. 앞 결과를 쓰는 호출은 그 결과가 실제로 나온 뒤에만 허락해요.", "또 끝없이 돌지 않게 상한을 둬요. 도구를 몇 번까지 부를지와 모델을 몇 번까지 부를지를 따로 정해요. 어느 쪽에 걸렸는지에 따라 멈추는 방식도 달라요.")
           + 
           "<p>제목 검색 뒤 ‘첫 보고서의 상세’를 읽으려면 검증된 제목 검색 결과가 먼저 있어야 해요. "
           "앞 묶음에서 받은 결과의 첫 ID만 상세 조회에 쓸 수 있어요. "
           "본문 검색과 별도 ID의 상태 조회처럼 서로 결과를 쓰지 않으면 한 묶음으로 요청해도 돼요.</p>"
           "<p><b>Middleware</b>는 Agent의 모델 호출과 도구 실행 중간에 개입하는 코드예요. "
           "도구를 등록한 수와 실제 호출한 수는 달라요. 같은 도구를 여러 번 부를 수 있기 때문에 실행마다 상한을 정해요.</p>"
           + K.result("s4")
           + K.code_table([("messages[:current]", "지금 모델 응답보다 앞선 메시지만 확인해요."),
                           ("ToolCallLimitMiddleware(run_limit=...)", "한 번 실행할 때의 도구 호출 상한을 정해요."),
                           ("ModelCallLimitMiddleware(run_limit=...)", "한 번 실행할 때의 Agent 모델 호출 상한을 정해요.")]), "s4"),
    K.step(5, names[5], "도구 답을 업무 범위와 맞춰 보고, 실제로 확인한 결과로 업무 상태를 정해요.",K.idea("모델이 \"다 했어요\"라고 해도 그 말만 믿으면 안 돼요. 필요한 도구를 정말 불렀는지, 결과가 정상이었는지는 앱이 기록으로 확인할 수 있어요.", "그래서 도구 결과를 업무 범위와 맞춰 보고, 실제로 확인된 결과만으로 \"완료\", \"결과 없음\" 같은 상태를 정해요.")
           + 
           "<p>응답의 JSON이 맞아도 요청한 ID와 다른 보고서가 들어 있을 수 있어요. "
           "도구를 부르기 전에 인수를 확인하고, 호출이 끝나면 결과의 자료형과 조회 대상을 확인해요. "
           "<b>Execution Ledger</b>는 이 검사를 통과한 결과를 서버가 호출 ID별로 적은 기록이에요.</p>"
           "<p>완료를 정할 때 모델의 호출 요청, 돌아온 도구 메시지, 서버 기록을 대조해요. "
           "필수 도구가 빠지면 <code>incomplete</code>예요. 도구의 출력이 계약을 어기거나 DB가 멈추면 "
           "<code>execution_error</code>를 돌려줘요.</p>"
           + K.result("s5")
           + K.code_table([("@wrap_tool_call", "도구 호출 앞뒤에서 검사할 미들웨어를 정의해요."),
                           ("request.runtime.context", "모델의 도구 인수 밖에서 현재 업무와 실행 기록을 읽어요."),
                           ("Result.model_validate_json(message.content)", "도구가 반환한 JSON의 모양을 검사해요.")]), "s5"),
    K.step(6, names[6], "순차 실행, 결과 없음, 호출 상한, DB 장애를 함께 비교해요.",K.idea("잘 돌아가는 경우만 보면 안심할 수 없어요. 앞 결과가 필요한 순서 있는 일, 찾았는데 결과가 없는 일, 상한에 걸리는 일, DB가 고장 난 일을 함께 돌려 봐요.", "경우마다 Agent가 어떤 상태로 끝나는지 나란히 보면, 어떤 상황에서도 엉뚱하게 \"완료\"라고 하지 않는지 확인할 수 있어요.")
           + 
           "<p>업무의 일부만 검증되면 <code>incomplete</code>, 정상 조회가 빈 결과를 돌려주면 "
           "<code>not_found</code>예요. 집계 결과가 0이면 질의가 성공했으므로 <code>completed</code>예요. "
           "오류를 분리해 두면 모델이 다음 작업을 요청하지 않은 건지, 요청했지만 도구가 실패한 건지 알 수 있어요.</p>"
           + K.code_table([("demo_cases(tools, missing_tools)", "같은 도구 계약에서 호출 순서, 상한, 데이터 연결을 바꿔 실행해요.")])
           + K.kicker("이 단계까지 실행하면") + K.out("s6")
           + K.try_("모델을 한 번만 부르면 어디까지 진행될까요?", "try_limit")),
]
flow = [
    [1, names[1], "입력과 필요 작업 정의", "Task"],
    [2, names[2], "가상 보고서 조회", f"도구 {len(tools)}개"],
    [3, names[3], "호출 번호로 연결", "ToolMessage"],
    [4, names[4], "같은 묶음과 선행 결과 구분", "호출 상한"],
    [5, names[5], "호출, 응답, 서버 기록 대조", normal["status"]],
    [6, names[6], "실행 사례 비교", f"{len(cases)}가지"],
]

K.build(
    PAGE, title="Agent 도구 실행 제어", h1="Agent 도구 실행 제어",
    track="백엔드", crumb="백엔드 &gt; Agent",
    one_line="Agent에서는 모델이 도구를 요청하고 서버가 실행 범위, 호출 순서, 결과를 검사해요. 업무 완료는 필요한 도구의 실행 결과가 모두 확인됐을 때 결정해요.",
    why=why, whole=('<p>제목 검색 결과가 먼저 도착한 뒤에야 상세를 읽어요. 서버는 매번 도구의 입력과 결과를 확인하고, '
                     '필요한 기록이 모이면 업무 완료를 반환해요.</p><div class="flow" id="flow"></div>'),
    steps=steps, code_file=EXAMPLE.relative_to(K.ROOT).as_posix(),
    practice=[
        ("서버가 아는 신원", "접근 권한이 있는 보고서만 SQL에서 조회해요. 사용자 신원과 권한은 서버에서 확인하고, 도구 호출의 업무 범위 검사와 함께 적용해요."),
        ("여러 도구가 한꺼번에 실행될 때", "독립 호출은 실행 순서가 바뀌어도 결과가 같아야 해요. 앞 결과를 쓰는 입력은 그 결과가 모델에게 돌아간 뒤에 확정해요."),
        ("모델을 부르는 도구", "RAG 도구 안에서 모델을 한 번 더 호출할 수 있어요. Agent의 모델 호출 상한은 Agent 모델만 세므로 총 호출 수를 보려면 안쪽 호출도 같은 요청 기록에 합쳐요."),
        ("검사 범위", "기록 대조가 증명하는 건 도구가 실행됐고 계약에 맞는 결과가 들어왔다는 점이에요. 자연어 답이 사실과 맞는지는 원문과 대조해 평가해요."),
        ("HTTP에 연결할 때", "업무 상태와 HTTP 상태를 분리해요. 이 예제의 업무 결과를 응답 모델에 담는 방식은 <a href='rag-api.html'>FastAPI로 RAG 서비스 연결하기</a>에서 확인할 수 있어요."),
    ],
    libs=[
        ("①, ⑤", "<code>BaseModel</code>, <code>model_validate_json</code>", "Pydantic으로 도구의 인수와 응답 검사"),
        ("②", "<code>sqlite3.connect</code>, <code>@tool</code>", "읽기 전용 조회를 LangChain 도구로 등록"),
        ("③", "<code>create_agent</code>, <code>AIMessage</code>, <code>ToolMessage</code>", "Agent 루프 실행과 호출 결과 연결"),
        ("④, ⑤", "<code>ToolCallLimitMiddleware</code>, <code>ModelCallLimitMiddleware</code>, <code>wrap_tool_call</code>", "도구와 모델 호출 상한 및 실행 시 검사"),
    ],
    next_rows=[
        ("<a href='agent-tools.html'>AI Agent와 도구</a>", "도구 한 번을 요청하고 실행 결과를 전달하는 기본 흐름"),
        ("<a href='rag-api.html'>FastAPI로 RAG 서비스 연결하기</a>", "HTTP로 검증된 업무 결과 보내기"),
        ("<a href='rag-eval.html'>RAG 평가</a>", "근거를 제대로 검색했는지, 답이 근거에 맞는지 따로 평가하기"),
    ],
    sources=[
        "Day32 (2026-12-01) LangChain Agent &amp; Tool Control. 도구 5개, SQL 조회와 집계, 독립 호출과 순차 호출, 실행 상한, 출력 계약과 실행 기록 대조",
        "예제: <code>examples/agent_control/agent.py</code>. 미리 정한 메시지를 쓰는 모델과 가상 보고서의 SQLite DB를 사용해요. Agent 루프, SQLite 조회, 미들웨어와 서버 상태 검사는 실제 실행했어요",
        "공식 문서: <a href='https://docs.langchain.com/oss/python/langchain/agents'>LangChain Agents</a>, "
        "<a href='https://docs.langchain.com/oss/python/langchain/tools'>Tools</a>, "
        "<a href='https://docs.langchain.com/oss/python/langchain/middleware/built-in'>Prebuilt middleware</a>, "
        "<a href='https://docs.langchain.com/oss/python/langchain/middleware/custom'>Custom middleware</a>",
    ],
)
S.save(PAGE.with_name(PAGE.stem + "-data.js"), {
    "code": code, "names": names, "range": [1, len(names)], "outs": outs, "flow": flow, "env": env,
})
