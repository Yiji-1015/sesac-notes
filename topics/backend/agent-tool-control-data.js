window.PAGE = {
 "code": [
  {
   "t": "\"\"\"가상 보고서의 읽기 전용 도구와 실행 기록으로 작업 완료를 검사한다.\"\"\"",
   "s": 1
  },
  {
   "t": "from contextlib import closing",
   "s": 1
  },
  {
   "t": "from dataclasses import dataclass, field",
   "s": 1
  },
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "from tempfile import TemporaryDirectory",
   "s": 1
  },
  {
   "t": "from threading import Lock",
   "s": 1
  },
  {
   "t": "from typing import Literal",
   "s": 1
  },
  {
   "t": "import json",
   "s": 1
  },
  {
   "t": "import sqlite3",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "from langchain.agents import create_agent",
   "s": 1
  },
  {
   "t": "from langchain.agents.middleware import ModelCallLimitMiddleware, ToolCallLimitMiddleware, wrap_tool_call",
   "s": 1
  },
  {
   "t": "from langchain.agents.middleware.tool_call_limit import ToolCallLimitExceededError",
   "s": 1
  },
  {
   "t": "from langchain.tools import tool",
   "s": 1
  },
  {
   "t": "from langchain_core.language_models.fake_chat_models import GenericFakeChatModel",
   "s": 1
  },
  {
   "t": "from langchain_core.messages import AIMessage, HumanMessage, ToolMessage",
   "s": 1
  },
  {
   "t": "from pydantic import BaseModel, ConfigDict, Field, PrivateAttr, ValidationError",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 업무와 도구의 입력 정하기",
   "s": 1
  },
  {
   "t": "class Contract(BaseModel):",
   "s": 1
  },
  {
   "t": "    model_config = ConfigDict(extra=\"forbid\", strict=True, str_strip_whitespace=True)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class Keyword(Contract):",
   "s": 1
  },
  {
   "t": "    keyword: str = Field(min_length=1, max_length=40)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class ReportId(Contract):",
   "s": 1
  },
  {
   "t": "    report_id: int = Field(ge=1)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class Category(Contract):",
   "s": 1
  },
  {
   "t": "    category: Literal[\"교통\", \"시설\", \"행사\"]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "@dataclass(frozen=True)",
   "s": 1
  },
  {
   "t": "class Task:",
   "s": 1
  },
  {
   "t": "    question: str",
   "s": 1
  },
  {
   "t": "    required: dict[str, dict]",
   "s": 1
  },
  {
   "t": "    first_detail: bool = False",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "WORK = {",
   "s": 1
  },
  {
   "t": "    \"순차\": Task(\"보행로 제목으로 찾은 첫 보고서의 상세 내용을 봐줘.\",",
   "s": 1
  },
  {
   "t": "                 {\"search_by_title\": {\"keyword\": \"보행로\"}, \"get_report_detail\": {}}, True),",
   "s": 1
  },
  {
   "t": "    \"독립\": Task(\"야간 내용과 3번 보고서의 상태를 알려줘.\",",
   "s": 1
  },
  {
   "t": "                 {\"rag_search\": {\"keyword\": \"야간\"}, \"lookup_status\": {\"report_id\": 3}}),",
   "s": 1
  },
  {
   "t": "    \"개수\": Task(\"행사 보고서는 몇 건이야?\", {\"count_reports_by_category\": {\"category\": \"행사\"}}),",
   "s": 1
  },
  {
   "t": "    \"없음\": Task(\"순환버스 제목으로 찾아줘.\", {\"search_by_title\": {\"keyword\": \"순환버스\"}}),",
   "s": 1
  },
  {
   "t": "}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def accepts(schema, args):",
   "s": 1
  },
  {
   "t": "    try:",
   "s": 1
  },
  {
   "t": "        schema.model_validate(args)",
   "s": 1
  },
  {
   "t": "    except ValidationError:",
   "s": 1
  },
  {
   "t": "        return False",
   "s": 1
  },
  {
   "t": "    return True",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "schema_checks = [",
   "s": 1
  },
  {
   "t": "    accepts(ReportId, {\"report_id\": 1}),",
   "s": 1
  },
  {
   "t": "    accepts(ReportId, {\"report_id\": \"1\"}),",
   "s": 1
  },
  {
   "t": "    accepts(ReportId, {\"report_id\": 1, \"db_path\": \"other.db\"}),",
   "s": 1
  },
  {
   "t": "]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 읽기 전용 보고서 도구 만들기",
   "s": 2
  },
  {
   "t": "REPORTS = (",
   "s": 2
  },
  {
   "t": "    (1, \"보행로 점검\", \"교통\", \"완료\", \"야간 조명을 교체했어요.\"),",
   "s": 2
  },
  {
   "t": "    (2, \"보행로 보수\", \"교통\", \"접수\", \"파손된 포장을 보수해요.\"),",
   "s": 2
  },
  {
   "t": "    (3, \"센터 시설 점검\", \"시설\", \"진행\", \"출입문을 점검해요.\"),",
   "s": 2
  },
  {
   "t": ")",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def seed(path):",
   "s": 2
  },
  {
   "t": "    with closing(sqlite3.connect(path)) as db, db:",
   "s": 2
  },
  {
   "t": "        db.execute(\"CREATE TABLE reports(id INTEGER PRIMARY KEY, title, category, status, body)\")",
   "s": 2
  },
  {
   "t": "        db.executemany(\"INSERT INTO reports VALUES (?, ?, ?, ?, ?)\", REPORTS)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "@dataclass(frozen=True)",
   "s": 2
  },
  {
   "t": "class Repository:",
   "s": 2
  },
  {
   "t": "    path: Path",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "    def read(self, sql, *args):",
   "s": 2
  },
  {
   "t": "        with closing(sqlite3.connect(self.path.as_uri() + \"?mode=ro\", uri=True)) as db:",
   "s": 2
  },
  {
   "t": "            return db.execute(sql, args).fetchall()",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "class Result(Contract):",
   "s": 2
  },
  {
   "t": "    status: Literal[\"ok\", \"not_found\"]",
   "s": 2
  },
  {
   "t": "    subject: str | int",
   "s": 2
  },
  {
   "t": "    value: str | int | list[int] | None",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def found(subject, value):",
   "s": 2
  },
  {
   "t": "    return Result(status=\"ok\" if value is not None else \"not_found\",",
   "s": 2
  },
  {
   "t": "                  subject=subject, value=value).model_dump()",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def make_tools(repo):",
   "s": 2
  },
  {
   "t": "    @tool(args_schema=Keyword)",
   "s": 2
  },
  {
   "t": "    def search_by_title(keyword: str) -> dict:",
   "s": 2
  },
  {
   "t": "        \"\"\"제목에 문자열이 들어간 보고서 ID를 오름차순으로 찾는다.\"\"\"",
   "s": 2
  },
  {
   "t": "        rows = repo.read(\"SELECT id FROM reports WHERE instr(title, ?) > 0 ORDER BY id\", keyword)",
   "s": 2
  },
  {
   "t": "        return found(keyword, [row[0] for row in rows] or None)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "    @tool(args_schema=ReportId)",
   "s": 2
  },
  {
   "t": "    def get_report_detail(report_id: int) -> dict:",
   "s": 2
  },
  {
   "t": "        \"\"\"정확한 보고서 ID로 본문을 조회한다.\"\"\"",
   "s": 2
  },
  {
   "t": "        rows = repo.read(\"SELECT body FROM reports WHERE id = ?\", report_id)",
   "s": 2
  },
  {
   "t": "        return found(report_id, rows[0][0] if rows else None)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "    @tool(args_schema=Category)",
   "s": 2
  },
  {
   "t": "    def count_reports_by_category(category: str) -> dict:",
   "s": 2
  },
  {
   "t": "        \"\"\"분류에 등록된 보고서 건수를 센다.\"\"\"",
   "s": 2
  },
  {
   "t": "        [(count,)] = repo.read(\"SELECT count(*) FROM reports WHERE category = ?\", category)",
   "s": 2
  },
  {
   "t": "        return found(category, count)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "    @tool(args_schema=ReportId)",
   "s": 2
  },
  {
   "t": "    def lookup_status(report_id: int) -> dict:",
   "s": 2
  },
  {
   "t": "        \"\"\"정확한 보고서 ID로 처리 상태를 조회한다.\"\"\"",
   "s": 2
  },
  {
   "t": "        rows = repo.read(\"SELECT status FROM reports WHERE id = ?\", report_id)",
   "s": 2
  },
  {
   "t": "        return found(report_id, rows[0][0] if rows else None)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "    @tool(args_schema=Keyword)",
   "s": 2
  },
  {
   "t": "    def rag_search(keyword: str) -> dict:",
   "s": 2
  },
  {
   "t": "        \"\"\"본문에서 관련 근거 한 조각을 찾는다.\"\"\"",
   "s": 2
  },
  {
   "t": "        rows = repo.read(\"SELECT body FROM reports WHERE instr(body, ?) > 0 ORDER BY id LIMIT 1\", keyword)",
   "s": 2
  },
  {
   "t": "        return found(keyword, rows[0][0] if rows else None)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "    return [search_by_title, get_report_detail, count_reports_by_category, lookup_status, rag_search]",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 호출 요청과 실행 결과를 연결하기",
   "s": 3
  },
  {
   "t": "class ScriptedModel(GenericFakeChatModel):",
   "s": 3
  },
  {
   "t": "    _calls: int = PrivateAttr(default=0)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "    def bind_tools(self, tools, **kwargs):",
   "s": 3
  },
  {
   "t": "        return self",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "    def _generate(self, messages, **kwargs):",
   "s": 3
  },
  {
   "t": "        self._calls += 1",
   "s": 3
  },
  {
   "t": "        return super()._generate(messages, **kwargs)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "def ask_tools(*calls):",
   "s": 3
  },
  {
   "t": "    return AIMessage(content=\"\", tool_calls=[",
   "s": 3
  },
  {
   "t": "        {\"name\": name, \"args\": args, \"id\": id_} for id_, name, args in calls",
   "s": 3
  },
  {
   "t": "    ])",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "def single(tools):",
   "s": 3
  },
  {
   "t": "    script = [ask_tools((\"count-1\", \"count_reports_by_category\", {\"category\": \"행사\"})),",
   "s": 3
  },
  {
   "t": "              AIMessage(content=\"완료했어요.\")]",
   "s": 3
  },
  {
   "t": "    agent = create_agent(ScriptedModel(messages=iter(script)), tools)",
   "s": 3
  },
  {
   "t": "    return agent.invoke({\"messages\": [HumanMessage(content=WORK[\"개수\"].question)]})",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 앞선 결과와 호출 상한 확인하기",
   "s": 4
  },
  {
   "t": "@dataclass",
   "s": 4
  },
  {
   "t": "class Ledger:",
   "s": 4
  },
  {
   "t": "    task: Task",
   "s": 4
  },
  {
   "t": "    verified: dict[str, tuple[str, str]] = field(default_factory=dict)",
   "s": 4
  },
  {
   "t": "    seen: set[str] = field(default_factory=set)",
   "s": 4
  },
  {
   "t": "    lock: Lock = field(default_factory=Lock)",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "def allowed(ledger, call, messages):",
   "s": 4
  },
  {
   "t": "    name, args = call[\"name\"], call[\"args\"]",
   "s": 4
  },
  {
   "t": "    if name not in ledger.task.required:",
   "s": 4
  },
  {
   "t": "        return False",
   "s": 4
  },
  {
   "t": "    if name != \"get_report_detail\" or not ledger.task.first_detail:",
   "s": 4
  },
  {
   "t": "        return args == ledger.task.required[name]",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "    # 현재 AIMessage 뒤의 도구는 같은 묶음이다. 그 결과를 선행 증거로 쓰지 않는다.",
   "s": 4
  },
  {
   "t": "    current = max(i for i, message in enumerate(messages) if isinstance(message, AIMessage))",
   "s": 4
  },
  {
   "t": "    for message in reversed(messages[:current]):",
   "s": 4
  },
  {
   "t": "        if not isinstance(message, ToolMessage) or message.name != \"search_by_title\":",
   "s": 4
  },
  {
   "t": "            continue",
   "s": 4
  },
  {
   "t": "        if ledger.verified.get(message.tool_call_id) != (message.name, message.content):",
   "s": 4
  },
  {
   "t": "            continue",
   "s": 4
  },
  {
   "t": "        result = Result.model_validate_json(message.content)",
   "s": 4
  },
  {
   "t": "        return result.status == \"ok\" and args == {\"report_id\": result.value[0]}",
   "s": 4
  },
  {
   "t": "    return False",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "def reject(call, code):",
   "s": 4
  },
  {
   "t": "    return ToolMessage(content=code, name=call[\"name\"], tool_call_id=call[\"id\"], status=\"error\")",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "def execution_limits(tool_limit, model_limit):",
   "s": 4
  },
  {
   "t": "    return [",
   "s": 4
  },
  {
   "t": "        ToolCallLimitMiddleware(run_limit=tool_limit, exit_behavior=\"error\"),",
   "s": 4
  },
  {
   "t": "        ModelCallLimitMiddleware(run_limit=model_limit, exit_behavior=\"end\"),",
   "s": 4
  },
  {
   "t": "    ]",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 도구 출력과 완료 조건 대조하기",
   "s": 5
  },
  {
   "t": "def valid_value(name, result):",
   "s": 5
  },
  {
   "t": "    if name == \"count_reports_by_category\":",
   "s": 5
  },
  {
   "t": "        return result.status == \"ok\" and type(result.value) is int and result.value >= 0",
   "s": 5
  },
  {
   "t": "    if result.status == \"not_found\":",
   "s": 5
  },
  {
   "t": "        return result.value is None",
   "s": 5
  },
  {
   "t": "    if name == \"search_by_title\":",
   "s": 5
  },
  {
   "t": "        ids = result.value",
   "s": 5
  },
  {
   "t": "        return isinstance(ids, list) and bool(ids) and ids == sorted(set(ids)) and ids[0] > 0",
   "s": 5
  },
  {
   "t": "    return isinstance(result.value, str) and bool(result.value)",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "@wrap_tool_call",
   "s": 5
  },
  {
   "t": "def check_tool(request, handler):",
   "s": 5
  },
  {
   "t": "    call = request.tool_call",
   "s": 5
  },
  {
   "t": "    ledger = request.runtime.context",
   "s": 5
  },
  {
   "t": "    with ledger.lock:",
   "s": 5
  },
  {
   "t": "        if call[\"id\"] in ledger.seen:",
   "s": 5
  },
  {
   "t": "            return reject(call, \"duplicate_call_id\")",
   "s": 5
  },
  {
   "t": "        ledger.seen.add(call[\"id\"])",
   "s": 5
  },
  {
   "t": "        if not allowed(ledger, call, request.state[\"messages\"]):",
   "s": 5
  },
  {
   "t": "            return reject(call, \"out_of_scope\")",
   "s": 5
  },
  {
   "t": "    try:",
   "s": 5
  },
  {
   "t": "        message = handler(request)",
   "s": 5
  },
  {
   "t": "    except ValidationError:",
   "s": 5
  },
  {
   "t": "        return reject(call, \"invalid_arguments\")",
   "s": 5
  },
  {
   "t": "    except sqlite3.Error:",
   "s": 5
  },
  {
   "t": "        return reject(call, \"db_unavailable\")",
   "s": 5
  },
  {
   "t": "    if message.status == \"error\":",
   "s": 5
  },
  {
   "t": "        return reject(call, \"invalid_arguments\")",
   "s": 5
  },
  {
   "t": "    try:",
   "s": 5
  },
  {
   "t": "        result = Result.model_validate_json(message.content)",
   "s": 5
  },
  {
   "t": "    except ValidationError:",
   "s": 5
  },
  {
   "t": "        return reject(call, \"invalid_output\")",
   "s": 5
  },
  {
   "t": "    if result.subject != next(iter(call[\"args\"].values())) or not valid_value(call[\"name\"], result):",
   "s": 5
  },
  {
   "t": "        return reject(call, \"invalid_output\")",
   "s": 5
  },
  {
   "t": "    with ledger.lock:",
   "s": 5
  },
  {
   "t": "        ledger.verified[call[\"id\"]] = (call[\"name\"], message.content)",
   "s": 5
  },
  {
   "t": "    return message",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "def complete(ledger, messages):",
   "s": 5
  },
  {
   "t": "    requests = [call for msg in messages if isinstance(msg, AIMessage) for call in msg.tool_calls]",
   "s": 5
  },
  {
   "t": "    replies = [msg for msg in messages if isinstance(msg, ToolMessage)]",
   "s": 5
  },
  {
   "t": "    matching = {}",
   "s": 5
  },
  {
   "t": "    if len(requests) != len(replies) or len(ledger.seen) != len(requests):",
   "s": 5
  },
  {
   "t": "        return \"execution_error\", matching",
   "s": 5
  },
  {
   "t": "    if len({reply.tool_call_id for reply in replies}) != len(replies):",
   "s": 5
  },
  {
   "t": "        return \"execution_error\", matching",
   "s": 5
  },
  {
   "t": "    by_id = {call[\"id\"]: call[\"name\"] for call in requests}",
   "s": 5
  },
  {
   "t": "    for reply in replies:",
   "s": 5
  },
  {
   "t": "        if by_id.get(reply.tool_call_id) != reply.name:",
   "s": 5
  },
  {
   "t": "            return \"execution_error\", matching",
   "s": 5
  },
  {
   "t": "        if reply.status == \"error\":",
   "s": 5
  },
  {
   "t": "            if reply.content in {\"db_unavailable\", \"invalid_output\"}:",
   "s": 5
  },
  {
   "t": "                return \"execution_error\", matching",
   "s": 5
  },
  {
   "t": "            continue",
   "s": 5
  },
  {
   "t": "        if ledger.verified.get(reply.tool_call_id) != (reply.name, reply.content):",
   "s": 5
  },
  {
   "t": "            return \"execution_error\", matching",
   "s": 5
  },
  {
   "t": "        matching[reply.name] = Result.model_validate_json(reply.content).status",
   "s": 5
  },
  {
   "t": "    if ledger.task.first_detail and matching == {\"search_by_title\": \"not_found\"}:",
   "s": 5
  },
  {
   "t": "        return \"not_found\", matching",
   "s": 5
  },
  {
   "t": "    if matching.keys() != ledger.task.required.keys():",
   "s": 5
  },
  {
   "t": "        return \"incomplete\", matching",
   "s": 5
  },
  {
   "t": "    statuses = set(matching.values())",
   "s": 5
  },
  {
   "t": "    if statuses == {\"not_found\"}:",
   "s": 5
  },
  {
   "t": "        return \"not_found\", matching",
   "s": 5
  },
  {
   "t": "    if statuses == {\"ok\"}:",
   "s": 5
  },
  {
   "t": "        return \"completed\", matching",
   "s": 5
  },
  {
   "t": "    return \"incomplete\", matching",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "def run_task(tools, task, script, tool_limit=4, model_limit=4):",
   "s": 5
  },
  {
   "t": "    ledger = Ledger(task)",
   "s": 5
  },
  {
   "t": "    model = ScriptedModel(messages=iter([*script, AIMessage(content=\"완료했어요.\")]))",
   "s": 5
  },
  {
   "t": "    agent = create_agent(",
   "s": 5
  },
  {
   "t": "        model, tools, context_schema=Ledger,",
   "s": 5
  },
  {
   "t": "        middleware=[*execution_limits(tool_limit, model_limit), check_tool],",
   "s": 5
  },
  {
   "t": "    )",
   "s": 5
  },
  {
   "t": "    try:",
   "s": 5
  },
  {
   "t": "        output = agent.invoke({\"messages\": [HumanMessage(content=task.question)]}, context=ledger)",
   "s": 5
  },
  {
   "t": "    except ToolCallLimitExceededError:",
   "s": 5
  },
  {
   "t": "        return {\"status\": \"tool_limit\", \"verified\": sorted(ledger.verified), \"model_calls\": model._calls}",
   "s": 5
  },
  {
   "t": "    messages = output[\"messages\"]",
   "s": 5
  },
  {
   "t": "    status, matching = complete(ledger, messages)",
   "s": 5
  },
  {
   "t": "    return {",
   "s": 5
  },
  {
   "t": "        \"status\": status,",
   "s": 5
  },
  {
   "t": "        \"verified\": sorted(ledger.verified),",
   "s": 5
  },
  {
   "t": "        \"matching\": matching,",
   "s": 5
  },
  {
   "t": "        \"batches\": [[call[\"id\"] for call in msg.tool_calls]",
   "s": 5
  },
  {
   "t": "                    for msg in messages if isinstance(msg, AIMessage) and msg.tool_calls],",
   "s": 5
  },
  {
   "t": "        \"errors\": [msg.content for msg in messages if isinstance(msg, ToolMessage) and msg.status == \"error\"],",
   "s": 5
  },
  {
   "t": "        \"model_said_done\": messages[-1].content == \"완료했어요.\",",
   "s": 5
  },
  {
   "t": "        \"model_calls\": model._calls,",
   "s": 5
  },
  {
   "t": "    }",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "# ⑥ 완료, 미완료, 실행 오류 비교하기",
   "s": 6
  },
  {
   "t": "@tool(\"lookup_status\", args_schema=ReportId)",
   "s": 6
  },
  {
   "t": "def wrong_subject(report_id: int) -> dict:",
   "s": 6
  },
  {
   "t": "    \"\"\"정확한 보고서 ID로 처리 상태를 조회한다.\"\"\"",
   "s": 6
  },
  {
   "t": "    return found(2, \"접수\")",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "def demo_cases(tools, missing_tools):",
   "s": 6
  },
  {
   "t": "    title = (\"title-1\", \"search_by_title\", {\"keyword\": \"보행로\"})",
   "s": 6
  },
  {
   "t": "    detail = (\"detail-1\", \"get_report_detail\", {\"report_id\": 1})",
   "s": 6
  },
  {
   "t": "    rag = (\"rag-1\", \"rag_search\", {\"keyword\": \"야간\"})",
   "s": 6
  },
  {
   "t": "    status = (\"status-1\", \"lookup_status\", {\"report_id\": 3})",
   "s": 6
  },
  {
   "t": "    count = (\"count-1\", \"count_reports_by_category\", {\"category\": \"행사\"})",
   "s": 6
  },
  {
   "t": "    no_title = (\"title-1\", \"search_by_title\", {\"keyword\": \"순환버스\"})",
   "s": 6
  },
  {
   "t": "    wrong_tools = [wrong_subject if item.name == \"lookup_status\" else item for item in tools]",
   "s": 6
  },
  {
   "t": "    return {",
   "s": 6
  },
  {
   "t": "        \"순차\": run_task(tools, WORK[\"순차\"], [ask_tools(title), ask_tools(detail)]),",
   "s": 6
  },
  {
   "t": "        \"같은 묶음\": run_task(tools, WORK[\"순차\"], [ask_tools(title, detail)]),",
   "s": 6
  },
  {
   "t": "        \"다른 ID\": run_task(tools, WORK[\"순차\"], [",
   "s": 6
  },
  {
   "t": "            ask_tools(title), ask_tools((\"detail-1\", \"get_report_detail\", {\"report_id\": 2})),",
   "s": 6
  },
  {
   "t": "        ]),",
   "s": 6
  },
  {
   "t": "        \"독립\": run_task(tools, WORK[\"독립\"], [ask_tools(rag, status)]),",
   "s": 6
  },
  {
   "t": "        \"개수 0\": run_task(tools, WORK[\"개수\"], [ask_tools(count)]),",
   "s": 6
  },
  {
   "t": "        \"검색 결과 없음\": run_task(tools, WORK[\"없음\"], [ask_tools(no_title)]),",
   "s": 6
  },
  {
   "t": "        \"말로만 완료\": run_task(tools, WORK[\"순차\"], []),",
   "s": 6
  },
  {
   "t": "        \"도구 호출 상한\": run_task(tools, WORK[\"순차\"], [ask_tools(title), ask_tools(detail)], tool_limit=1),",
   "s": 6
  },
  {
   "t": "        \"모델 호출 상한\": run_task(tools, WORK[\"순차\"], [ask_tools(title), ask_tools(detail)], model_limit=1),",
   "s": 6
  },
  {
   "t": "        \"다른 ID가 담긴 응답\": run_task(wrong_tools, WORK[\"독립\"], [ask_tools(rag, status)]),",
   "s": 6
  },
  {
   "t": "        \"DB 장애\": run_task(missing_tools, WORK[\"개수\"], [ask_tools(count)]),",
   "s": 6
  },
  {
   "t": "    }",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "if __name__ == \"__main__\":",
   "s": 6
  },
  {
   "t": "    with TemporaryDirectory() as folder:",
   "s": 6
  },
  {
   "t": "        path = Path(folder) / \"reports.db\"",
   "s": 6
  },
  {
   "t": "        seed(path)",
   "s": 6
  },
  {
   "t": "        results = demo_cases(make_tools(Repository(path)), make_tools(Repository(path.with_name(\"absent.db\"))))",
   "s": 6
  },
  {
   "t": "    print(json.dumps(results, ensure_ascii=False, indent=2))",
   "s": 6
  }
 ],
 "names": {
  "1": "업무와 도구의 입력 정하기",
  "2": "읽기 전용 보고서 도구 만들기",
  "3": "호출 요청과 실행 결과를 연결하기",
  "4": "앞선 결과와 호출 상한 확인하기",
  "5": "도구 출력과 완료 조건 대조하기",
  "6": "완료, 미완료, 실행 오류 비교하기"
 },
 "range": [
  1,
  6
 ],
 "outs": {
  "why": {
   "title": "두 실행의 최종 판단",
   "cols": [
    "모델이 요청한 일",
    "마지막 모델 메시지",
    "서버의 업무 상태"
   ],
   "rows": [
    [
     "제목 검색 후 첫 보고서 상세",
     "완료했어요.",
     "completed"
    ],
    [
     "도구 요청 없음",
     "완료했어요.",
     "incomplete"
    ]
   ],
   "notes": [
    "업무를 처리했다는 모델 문장은 양쪽에서 같아요. 서로 다른 것은 서버가 확인한 실행 결과예요."
   ]
  },
  "s1": {
   "title": "상세 조회 입력 검사",
   "cols": [
    "모델이 보낸 인수",
    "허용"
   ],
   "rows": [
    [
     "<code>{&quot;report_id&quot;: 1}</code>",
     "예"
    ],
    [
     "<code>{&quot;report_id&quot;: &quot;1&quot;}</code>",
     "아니요"
    ],
    [
     "<code>{&quot;report_id&quot;: 1, &quot;db_path&quot;: &quot;other.db&quot;}</code>",
     "아니요"
    ]
   ],
   "notes": [
    "DB 파일 경로는 서버가 도구를 만들 때 정해요."
   ]
  },
  "s2": {
   "title": "각 도구가 실제로 조회한 결과",
   "cols": [
    "도구",
    "인수",
    "결과"
   ],
   "rows": [
    [
     "<code>search_by_title</code>",
     "<code>{&quot;keyword&quot;: &quot;보행로&quot;}</code>",
     "<code>[1, 2]</code>"
    ],
    [
     "<code>get_report_detail</code>",
     "<code>{&quot;report_id&quot;: 1}</code>",
     "<code>&quot;야간 조명을 교체했어요.&quot;</code>"
    ],
    [
     "<code>count_reports_by_category</code>",
     "<code>{&quot;category&quot;: &quot;행사&quot;}</code>",
     "<code>0</code>"
    ],
    [
     "<code>lookup_status</code>",
     "<code>{&quot;report_id&quot;: 3}</code>",
     "<code>&quot;진행&quot;</code>"
    ],
    [
     "<code>rag_search</code>",
     "<code>{&quot;keyword&quot;: &quot;야간&quot;}</code>",
     "<code>&quot;야간 조명을 교체했어요.&quot;</code>"
    ]
   ],
   "notes": [
    "제목 검색은 첫 보고서를 고를 수 있게 ID를 정렬해 돌려줘요. 집계의 <code>0</code>도 계산한 값이에요."
   ]
  },
  "s3": {
   "title": "도구 요청, 도구 응답, 마지막 모델 메시지",
   "lines": [
    [
     "AIMessage.tool_calls[0].id = count-1",
     1
    ],
    [
     "ToolMessage.tool_call_id = count-1",
     2,
     "newf"
    ],
    [
     "ToolMessage.content = {\"status\": \"ok\", \"subject\": \"행사\", \"value\": 0}",
     3,
     "newf"
    ],
    [
     "마지막 모델 메시지 = 완료했어요.",
     4
    ]
   ],
   "notes": [
    "모델이 집계 도구를 요청하며 붙인 번호예요.",
    "실행 결과가 돌아올 때 같은 번호로 어느 호출의 결과인지 찾아요.",
    "DB 집계는 <code>value</code>에 들어 있고 집계 자체가 성공해서 <code>status</code>는 <code>ok</code>예요.",
    "마지막 모델 메시지는 화면에 낼 말이에요. 서버는 ⑤에서 별도로 업무 상태를 판단해요."
   ]
  },
  "s4": {
   "title": "상세 조회를 실행하기 전 확인",
   "cols": [
    "모델이 호출을 배치한 방식",
    "상세 조회를 허용하는가"
   ],
   "rows": [
    [
     "제목 검색과 같은 묶음",
     "아니요"
    ],
    [
     "검증된 제목 검색 결과를 받은 다음 묶음",
     "예"
    ]
   ],
   "notes": [
    "한 <code>AIMessage</code>에서 함께 요청한 도구는 같은 묶음이에요. 선행 결과는 그보다 앞의 메시지에서 찾아요."
   ]
  },
  "s5": {
   "title": "순서대로 호출했을 때 서버가 확인한 것",
   "lines": [
    [
     "기록으로 확인한 호출 ID = ['detail-1', 'title-1']",
     1
    ],
    [
     "필요한 도구별 결과 = {'search_by_title': 'ok', 'get_report_detail': 'ok'}",
     2,
     "newf"
    ],
    [
     "서버가 정한 결과 = completed",
     3,
     "newf"
    ]
   ],
   "notes": [
    "호출과 응답 메시지를 서버 기록의 ID, 도구 이름, 결과와 대조해요.",
    "업무에서 요구한 도구 결과가 각각 있는지 확인해요.",
    "필요한 도구가 모두 성공한 경우예요."
   ]
  },
  "s6": {
   "title": "같은 보고서 데이터로 비교한 실행",
   "cols": [
    "상황",
    "서버 결과",
    "확인된 호출",
    "도구 오류"
   ],
   "rows": [
    [
     "순차",
     "<code>completed</code>",
     "detail-1, title-1",
     "없음"
    ],
    [
     "같은 묶음",
     "<code>incomplete</code>",
     "title-1",
     "out_of_scope"
    ],
    [
     "다른 ID",
     "<code>incomplete</code>",
     "title-1",
     "out_of_scope"
    ],
    [
     "독립",
     "<code>completed</code>",
     "rag-1, status-1",
     "없음"
    ],
    [
     "개수 0",
     "<code>completed</code>",
     "count-1",
     "없음"
    ],
    [
     "검색 결과 없음",
     "<code>not_found</code>",
     "title-1",
     "없음"
    ],
    [
     "말로만 완료",
     "<code>incomplete</code>",
     "없음",
     "없음"
    ],
    [
     "도구 호출 상한",
     "<code>tool_limit</code>",
     "title-1",
     "없음"
    ],
    [
     "모델 호출 상한",
     "<code>incomplete</code>",
     "title-1",
     "없음"
    ],
    [
     "다른 ID가 담긴 응답",
     "<code>execution_error</code>",
     "rag-1",
     "invalid_output"
    ],
    [
     "DB 장애",
     "<code>execution_error</code>",
     "없음",
     "db_unavailable"
    ]
   ],
   "notes": []
  },
  "try_limit": {
   "title": "모델 호출 상한을 줄이면",
   "lines": [
    [
     "기본 설정에서 호출 수: 3",
     1
    ],
    [
     "상한을 1로 줄인 뒤 호출 수: 1",
     2
    ],
    [
     "남은 실행 기록: ['title-1']",
     3,
     "newf"
    ]
   ],
   "notes": [
    "모델은 제목을 검색하고, 상세를 요청하고, 최종 답을 만들 때 호출돼요.",
    "다음 모델 호출 전에 중단돼요.",
    "제목 검색은 실행됐지만 상세 조회는 실행되지 않았어요."
   ]
  }
 },
 "flow": [
  [
   1,
   "업무와 도구의 입력 정하기",
   "입력과 필요 작업 정의",
   "Task"
  ],
  [
   2,
   "읽기 전용 보고서 도구 만들기",
   "가상 보고서 조회",
   "도구 5개"
  ],
  [
   3,
   "호출 요청과 실행 결과를 연결하기",
   "호출 번호로 연결",
   "ToolMessage"
  ],
  [
   4,
   "앞선 결과와 호출 상한 확인하기",
   "같은 묶음과 선행 결과 구분",
   "호출 상한"
  ],
  [
   5,
   "도구 출력과 완료 조건 대조하기",
   "호출, 응답, 서버 기록 대조",
   "completed"
  ],
  [
   6,
   "완료, 미완료, 실행 오류 비교하기",
   "실행 사례 비교",
   "11가지"
  ]
 ],
 "env": "Python 3.13.16, SQLite 3.50.4, langchain 1.5.2, langchain-core 1.8.4, langgraph 1.2.24, pydantic 2.13.4"
};
