"""가상 보고서의 읽기 전용 도구와 실행 기록으로 작업 완료를 검사한다."""
from contextlib import closing
from dataclasses import dataclass, field
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Lock
from typing import Literal
import json
import sqlite3

from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware, ToolCallLimitMiddleware, wrap_tool_call
from langchain.agents.middleware.tool_call_limit import ToolCallLimitExceededError
from langchain.tools import tool
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
from pydantic import BaseModel, ConfigDict, Field, PrivateAttr, ValidationError


# ① 업무와 도구의 입력 정하기
class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, str_strip_whitespace=True)


class Keyword(Contract):
    keyword: str = Field(min_length=1, max_length=40)


class ReportId(Contract):
    report_id: int = Field(ge=1)


class Category(Contract):
    category: Literal["교통", "시설", "행사"]


@dataclass(frozen=True)
class Task:
    question: str
    required: dict[str, dict]
    first_detail: bool = False


WORK = {
    "순차": Task("보행로 제목으로 찾은 첫 보고서의 상세 내용을 봐줘.",
                 {"search_by_title": {"keyword": "보행로"}, "get_report_detail": {}}, True),
    "독립": Task("야간 내용과 3번 보고서의 상태를 알려줘.",
                 {"rag_search": {"keyword": "야간"}, "lookup_status": {"report_id": 3}}),
    "개수": Task("행사 보고서는 몇 건이야?", {"count_reports_by_category": {"category": "행사"}}),
    "없음": Task("순환버스 제목으로 찾아줘.", {"search_by_title": {"keyword": "순환버스"}}),
}


def accepts(schema, args):
    try:
        schema.model_validate(args)
    except ValidationError:
        return False
    return True


schema_checks = [
    accepts(ReportId, {"report_id": 1}),
    accepts(ReportId, {"report_id": "1"}),
    accepts(ReportId, {"report_id": 1, "db_path": "other.db"}),
]

# ② 읽기 전용 보고서 도구 만들기
REPORTS = (
    (1, "보행로 점검", "교통", "완료", "야간 조명을 교체했어요."),
    (2, "보행로 보수", "교통", "접수", "파손된 포장을 보수해요."),
    (3, "센터 시설 점검", "시설", "진행", "출입문을 점검해요."),
)


def seed(path):
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("CREATE TABLE reports(id INTEGER PRIMARY KEY, title, category, status, body)")
        db.executemany("INSERT INTO reports VALUES (?, ?, ?, ?, ?)", REPORTS)


@dataclass(frozen=True)
class Repository:
    path: Path

    def read(self, sql, *args):
        with closing(sqlite3.connect(self.path.as_uri() + "?mode=ro", uri=True)) as db:
            return db.execute(sql, args).fetchall()


class Result(Contract):
    status: Literal["ok", "not_found"]
    subject: str | int
    value: str | int | list[int] | None


def found(subject, value):
    return Result(status="ok" if value is not None else "not_found",
                  subject=subject, value=value).model_dump()


def make_tools(repo):
    @tool(args_schema=Keyword)
    def search_by_title(keyword: str) -> dict:
        """제목에 문자열이 들어간 보고서 ID를 오름차순으로 찾는다."""
        rows = repo.read("SELECT id FROM reports WHERE instr(title, ?) > 0 ORDER BY id", keyword)
        return found(keyword, [row[0] for row in rows] or None)

    @tool(args_schema=ReportId)
    def get_report_detail(report_id: int) -> dict:
        """정확한 보고서 ID로 본문을 조회한다."""
        rows = repo.read("SELECT body FROM reports WHERE id = ?", report_id)
        return found(report_id, rows[0][0] if rows else None)

    @tool(args_schema=Category)
    def count_reports_by_category(category: str) -> dict:
        """분류에 등록된 보고서 건수를 센다."""
        [(count,)] = repo.read("SELECT count(*) FROM reports WHERE category = ?", category)
        return found(category, count)

    @tool(args_schema=ReportId)
    def lookup_status(report_id: int) -> dict:
        """정확한 보고서 ID로 처리 상태를 조회한다."""
        rows = repo.read("SELECT status FROM reports WHERE id = ?", report_id)
        return found(report_id, rows[0][0] if rows else None)

    @tool(args_schema=Keyword)
    def rag_search(keyword: str) -> dict:
        """본문에서 관련 근거 한 조각을 찾는다."""
        rows = repo.read("SELECT body FROM reports WHERE instr(body, ?) > 0 ORDER BY id LIMIT 1", keyword)
        return found(keyword, rows[0][0] if rows else None)

    return [search_by_title, get_report_detail, count_reports_by_category, lookup_status, rag_search]


# ③ 호출 요청과 실행 결과를 연결하기
class ScriptedModel(GenericFakeChatModel):
    _calls: int = PrivateAttr(default=0)

    def bind_tools(self, tools, **kwargs):
        return self

    def _generate(self, messages, **kwargs):
        self._calls += 1
        return super()._generate(messages, **kwargs)


def ask_tools(*calls):
    return AIMessage(content="", tool_calls=[
        {"name": name, "args": args, "id": id_} for id_, name, args in calls
    ])


def single(tools):
    script = [ask_tools(("count-1", "count_reports_by_category", {"category": "행사"})),
              AIMessage(content="완료했어요.")]
    agent = create_agent(ScriptedModel(messages=iter(script)), tools)
    return agent.invoke({"messages": [HumanMessage(content=WORK["개수"].question)]})


# ④ 앞선 결과와 호출 상한 확인하기
@dataclass
class Ledger:
    task: Task
    verified: dict[str, tuple[str, str]] = field(default_factory=dict)
    seen: set[str] = field(default_factory=set)
    lock: Lock = field(default_factory=Lock)


def allowed(ledger, call, messages):
    name, args = call["name"], call["args"]
    if name not in ledger.task.required:
        return False
    if name != "get_report_detail" or not ledger.task.first_detail:
        return args == ledger.task.required[name]

    # 현재 AIMessage 뒤의 도구는 같은 묶음이다. 그 결과를 선행 증거로 쓰지 않는다.
    current = max(i for i, message in enumerate(messages) if isinstance(message, AIMessage))
    for message in reversed(messages[:current]):
        if not isinstance(message, ToolMessage) or message.name != "search_by_title":
            continue
        if ledger.verified.get(message.tool_call_id) != (message.name, message.content):
            continue
        result = Result.model_validate_json(message.content)
        return result.status == "ok" and args == {"report_id": result.value[0]}
    return False


def reject(call, code):
    return ToolMessage(content=code, name=call["name"], tool_call_id=call["id"], status="error")


def execution_limits(tool_limit, model_limit):
    return [
        ToolCallLimitMiddleware(run_limit=tool_limit, exit_behavior="error"),
        ModelCallLimitMiddleware(run_limit=model_limit, exit_behavior="end"),
    ]


# ⑤ 도구 출력과 완료 조건 대조하기
def valid_value(name, result):
    if name == "count_reports_by_category":
        return result.status == "ok" and type(result.value) is int and result.value >= 0
    if result.status == "not_found":
        return result.value is None
    if name == "search_by_title":
        ids = result.value
        return isinstance(ids, list) and bool(ids) and ids == sorted(set(ids)) and ids[0] > 0
    return isinstance(result.value, str) and bool(result.value)


@wrap_tool_call
def check_tool(request, handler):
    call = request.tool_call
    ledger = request.runtime.context
    with ledger.lock:
        if call["id"] in ledger.seen:
            return reject(call, "duplicate_call_id")
        ledger.seen.add(call["id"])
        if not allowed(ledger, call, request.state["messages"]):
            return reject(call, "out_of_scope")
    try:
        message = handler(request)
    except ValidationError:
        return reject(call, "invalid_arguments")
    except sqlite3.Error:
        return reject(call, "db_unavailable")
    if message.status == "error":
        return reject(call, "invalid_arguments")
    try:
        result = Result.model_validate_json(message.content)
    except ValidationError:
        return reject(call, "invalid_output")
    if result.subject != next(iter(call["args"].values())) or not valid_value(call["name"], result):
        return reject(call, "invalid_output")
    with ledger.lock:
        ledger.verified[call["id"]] = (call["name"], message.content)
    return message


def complete(ledger, messages):
    requests = [call for msg in messages if isinstance(msg, AIMessage) for call in msg.tool_calls]
    replies = [msg for msg in messages if isinstance(msg, ToolMessage)]
    matching = {}
    if len(requests) != len(replies) or len(ledger.seen) != len(requests):
        return "execution_error", matching
    if len({reply.tool_call_id for reply in replies}) != len(replies):
        return "execution_error", matching
    by_id = {call["id"]: call["name"] for call in requests}
    for reply in replies:
        if by_id.get(reply.tool_call_id) != reply.name:
            return "execution_error", matching
        if reply.status == "error":
            if reply.content in {"db_unavailable", "invalid_output"}:
                return "execution_error", matching
            continue
        if ledger.verified.get(reply.tool_call_id) != (reply.name, reply.content):
            return "execution_error", matching
        matching[reply.name] = Result.model_validate_json(reply.content).status
    if ledger.task.first_detail and matching == {"search_by_title": "not_found"}:
        return "not_found", matching
    if matching.keys() != ledger.task.required.keys():
        return "incomplete", matching
    statuses = set(matching.values())
    if statuses == {"not_found"}:
        return "not_found", matching
    if statuses == {"ok"}:
        return "completed", matching
    return "incomplete", matching


def run_task(tools, task, script, tool_limit=4, model_limit=4):
    ledger = Ledger(task)
    model = ScriptedModel(messages=iter([*script, AIMessage(content="완료했어요.")]))
    agent = create_agent(
        model, tools, context_schema=Ledger,
        middleware=[*execution_limits(tool_limit, model_limit), check_tool],
    )
    try:
        output = agent.invoke({"messages": [HumanMessage(content=task.question)]}, context=ledger)
    except ToolCallLimitExceededError:
        return {"status": "tool_limit", "verified": sorted(ledger.verified), "model_calls": model._calls}
    messages = output["messages"]
    status, matching = complete(ledger, messages)
    return {
        "status": status,
        "verified": sorted(ledger.verified),
        "matching": matching,
        "batches": [[call["id"] for call in msg.tool_calls]
                    for msg in messages if isinstance(msg, AIMessage) and msg.tool_calls],
        "errors": [msg.content for msg in messages if isinstance(msg, ToolMessage) and msg.status == "error"],
        "model_said_done": messages[-1].content == "완료했어요.",
        "model_calls": model._calls,
    }


# ⑥ 완료, 미완료, 실행 오류 비교하기
@tool("lookup_status", args_schema=ReportId)
def wrong_subject(report_id: int) -> dict:
    """정확한 보고서 ID로 처리 상태를 조회한다."""
    return found(2, "접수")


def demo_cases(tools, missing_tools):
    title = ("title-1", "search_by_title", {"keyword": "보행로"})
    detail = ("detail-1", "get_report_detail", {"report_id": 1})
    rag = ("rag-1", "rag_search", {"keyword": "야간"})
    status = ("status-1", "lookup_status", {"report_id": 3})
    count = ("count-1", "count_reports_by_category", {"category": "행사"})
    no_title = ("title-1", "search_by_title", {"keyword": "순환버스"})
    wrong_tools = [wrong_subject if item.name == "lookup_status" else item for item in tools]
    return {
        "순차": run_task(tools, WORK["순차"], [ask_tools(title), ask_tools(detail)]),
        "같은 묶음": run_task(tools, WORK["순차"], [ask_tools(title, detail)]),
        "다른 ID": run_task(tools, WORK["순차"], [
            ask_tools(title), ask_tools(("detail-1", "get_report_detail", {"report_id": 2})),
        ]),
        "독립": run_task(tools, WORK["독립"], [ask_tools(rag, status)]),
        "개수 0": run_task(tools, WORK["개수"], [ask_tools(count)]),
        "검색 결과 없음": run_task(tools, WORK["없음"], [ask_tools(no_title)]),
        "말로만 완료": run_task(tools, WORK["순차"], []),
        "도구 호출 상한": run_task(tools, WORK["순차"], [ask_tools(title), ask_tools(detail)], tool_limit=1),
        "모델 호출 상한": run_task(tools, WORK["순차"], [ask_tools(title), ask_tools(detail)], model_limit=1),
        "다른 ID가 담긴 응답": run_task(wrong_tools, WORK["독립"], [ask_tools(rag, status)]),
        "DB 장애": run_task(missing_tools, WORK["개수"], [ask_tools(count)]),
    }


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        path = Path(folder) / "reports.db"
        seed(path)
        results = demo_cases(make_tools(Repository(path)), make_tools(Repository(path.with_name("absent.db"))))
    print(json.dumps(results, ensure_ascii=False, indent=2))
