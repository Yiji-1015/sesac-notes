window.PAGE = {
 "code": [
  {
   "t": "\"\"\"가상 문화센터 안내를 FastAPI와 LangChain으로 연결한다.\"\"\"",
   "s": 1
  },
  {
   "t": "from contextlib import asynccontextmanager",
   "s": 1
  },
  {
   "t": "from dataclasses import dataclass, field",
   "s": 1
  },
  {
   "t": "from time import perf_counter",
   "s": 1
  },
  {
   "t": "from typing import Literal",
   "s": 1
  },
  {
   "t": "from uuid import uuid4",
   "s": 1
  },
  {
   "t": "import json",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "from fastapi import APIRouter, Depends, FastAPI, Request",
   "s": 1
  },
  {
   "t": "from fastapi.responses import JSONResponse",
   "s": 1
  },
  {
   "t": "from fastapi.testclient import TestClient",
   "s": 1
  },
  {
   "t": "from langchain_core.documents import Document",
   "s": 1
  },
  {
   "t": "from langchain_core.messages import AIMessage",
   "s": 1
  },
  {
   "t": "from langchain_core.prompts import ChatPromptTemplate",
   "s": 1
  },
  {
   "t": "from langchain_core.runnables import Runnable, RunnableLambda",
   "s": 1
  },
  {
   "t": "from pydantic import BaseModel, ConfigDict, Field, ValidationError",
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
   "t": "# ① 요청과 응답 계약 세우기",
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
   "t": "class Question(Contract):",
   "s": 1
  },
  {
   "t": "    question: str = Field(min_length=5, max_length=300)",
   "s": 1
  },
  {
   "t": "    category: Literal[\"이용\", \"행사\"] = \"이용\"",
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
   "t": "class Source(Contract):",
   "s": 1
  },
  {
   "t": "    id: int",
   "s": 1
  },
  {
   "t": "    title: str",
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
   "t": "class Answer(Contract):",
   "s": 1
  },
  {
   "t": "    status: Literal[\"completed\", \"insufficient_evidence\"]",
   "s": 1
  },
  {
   "t": "    answer: str | None",
   "s": 1
  },
  {
   "t": "    sources: list[Source]",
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
   "t": "INPUTS = {",
   "s": 1
  },
  {
   "t": "    \"정상\": {\"question\": \"  신청 마감 시간은 언제인가요?  \", \"category\": \"이용\"},",
   "s": 1
  },
  {
   "t": "    \"근거 없음\": {\"question\": \"주차 요금은 얼마인가요?\", \"category\": \"이용\"},",
   "s": 1
  },
  {
   "t": "    \"서버 설정 섞기\": {\"question\": \"신청 마감 시간은 언제인가요?\", \"context_k\": 99},",
   "s": 1
  },
  {
   "t": "    \"너무 짧은 질문\": {\"question\": \"  신청  \"},",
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
   "t": "def check_request(payload):",
   "s": 1
  },
  {
   "t": "    try:",
   "s": 1
  },
  {
   "t": "        return Question.model_validate(payload).question",
   "s": 1
  },
  {
   "t": "    except ValidationError as exc:",
   "s": 1
  },
  {
   "t": "        return exc.errors()[0][\"type\"]",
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
   "t": "input_checks = {name: check_request(payload) for name, payload in INPUTS.items()}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 후보와 근거 나누기",
   "s": 2
  },
  {
   "t": "ROWS = (",
   "s": 2
  },
  {
   "t": "    (1, \"이용\", \"온라인 신청\", \"온라인 신청 마감 시간은 오후 6시예요.\"),",
   "s": 2
  },
  {
   "t": "    (2, \"이용\", \"방문 신청\", \"방문 신청 마감 시간은 안내 데스크에 문의하세요.\"),",
   "s": 2
  },
  {
   "t": "    (3, \"이용\", \"문의 접수\", \"온라인 문의를 접수해요.\"),",
   "s": 2
  },
  {
   "t": "    (4, \"행사\", \"행사 신청\", \"행사 신청 마감 시간은 오후 4시예요.\"),",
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
   "t": "@dataclass(frozen=True)",
   "s": 2
  },
  {
   "t": "class Settings:",
   "s": 2
  },
  {
   "t": "    candidate_k: int = 3",
   "s": 2
  },
  {
   "t": "    context_k: int = 1",
   "s": 2
  },
  {
   "t": "    max_chars: int = 60",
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
   "t": "class Repository:",
   "s": 2
  },
  {
   "t": "    def search(self, req, limit):",
   "s": 2
  },
  {
   "t": "        # 작은 입력에서 검색 점수가 생기는 과정을 보이려고 단어 겹침을 쓴다.",
   "s": 2
  },
  {
   "t": "        words = set(req.question.rstrip(\"?\").split())",
   "s": 2
  },
  {
   "t": "        candidates = []",
   "s": 2
  },
  {
   "t": "        for id_, category, title, text in ROWS:",
   "s": 2
  },
  {
   "t": "            matched = words & set(f\"{title} {text}\".split())",
   "s": 2
  },
  {
   "t": "            if category == req.category and matched:",
   "s": 2
  },
  {
   "t": "                candidates.append((len(matched), id_, title, text))",
   "s": 2
  },
  {
   "t": "        candidates.sort(key=lambda row: (-row[0], -row[1]))",
   "s": 2
  },
  {
   "t": "        return [",
   "s": 2
  },
  {
   "t": "            Document(page_content=text, metadata={\"id\": id_, \"title\": title})",
   "s": 2
  },
  {
   "t": "            for _, id_, title, text in candidates[:limit]",
   "s": 2
  },
  {
   "t": "        ]",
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
   "t": "def select_context(candidates, settings):",
   "s": 2
  },
  {
   "t": "    ranked = sorted(candidates, key=lambda doc: \"오후\" not in doc.page_content)",
   "s": 2
  },
  {
   "t": "    parts, sources = [], {}",
   "s": 2
  },
  {
   "t": "    for doc in ranked[:settings.context_k]:",
   "s": 2
  },
  {
   "t": "        source = Source.model_validate(doc.metadata)",
   "s": 2
  },
  {
   "t": "        line = f\"[{source.id}] {doc.page_content}\"",
   "s": 2
  },
  {
   "t": "        if len(\"\\n\".join([*parts, line])) <= settings.max_chars:",
   "s": 2
  },
  {
   "t": "            parts.append(line)",
   "s": 2
  },
  {
   "t": "            sources[source.id] = source",
   "s": 2
  },
  {
   "t": "    return \"\\n\".join(parts), sources",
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
   "t": "question = Question.model_validate(INPUTS[\"정상\"])",
   "s": 2
  },
  {
   "t": "settings = Settings()",
   "s": 2
  },
  {
   "t": "candidates = Repository().search(question, settings.candidate_k)",
   "s": 2
  },
  {
   "t": "context, selected = select_context(candidates, settings)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ LangChain으로 메시지와 답 잇기",
   "s": 3
  },
  {
   "t": "PROMPT = ChatPromptTemplate.from_messages([",
   "s": 3
  },
  {
   "t": "    (\"system\", \"자료로 답하고, 답과 출처 번호를 JSON으로 돌려주세요.\"),",
   "s": 3
  },
  {
   "t": "    (\"human\", \"질문: {question}\\n자료:\\n{context}\"),",
   "s": 3
  },
  {
   "t": "])",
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
   "t": "def demo_model(prompt_value):",
   "s": 3
  },
  {
   "t": "    return AIMessage(content=json.dumps({",
   "s": 3
  },
  {
   "t": "        \"answer\": \"온라인 신청은 오후 6시에 마감해요.\", \"source_ids\": [1],",
   "s": 3
  },
  {
   "t": "    }, ensure_ascii=False))",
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
   "t": "def make_chain(model):",
   "s": 3
  },
  {
   "t": "    return PROMPT | RunnableLambda(model)",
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
   "t": "chain_input = {\"question\": question.question, \"context\": context}",
   "s": 3
  },
  {
   "t": "messages = PROMPT.invoke(chain_input).to_messages()",
   "s": 3
  },
  {
   "t": "model_reply = make_chain(demo_model).invoke(chain_input)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 업무 상태와 실패 가르기",
   "s": 4
  },
  {
   "t": "class Draft(Contract):",
   "s": 4
  },
  {
   "t": "    answer: str | None",
   "s": 4
  },
  {
   "t": "    source_ids: list[int]",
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
   "t": "class ServiceError(Exception):",
   "s": 4
  },
  {
   "t": "    pass",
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
   "t": "@dataclass",
   "s": 4
  },
  {
   "t": "class Meter:",
   "s": 4
  },
  {
   "t": "    request_id: str = field(default_factory=lambda: uuid4().hex)",
   "s": 4
  },
  {
   "t": "    stages: dict[str, float] = field(default_factory=dict)",
   "s": 4
  },
  {
   "t": "    model_calls: int = 0",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "    def measure(self, stage, call, *args):",
   "s": 4
  },
  {
   "t": "        start = perf_counter()",
   "s": 4
  },
  {
   "t": "        try:",
   "s": 4
  },
  {
   "t": "            return call(*args)",
   "s": 4
  },
  {
   "t": "        finally:",
   "s": 4
  },
  {
   "t": "            self.stages[stage] = perf_counter() - start",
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
   "t": "@dataclass",
   "s": 4
  },
  {
   "t": "class RagService:",
   "s": 4
  },
  {
   "t": "    repo: Repository",
   "s": 4
  },
  {
   "t": "    chain: Runnable",
   "s": 4
  },
  {
   "t": "    settings: Settings",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "    def ask(self, req, meter):",
   "s": 4
  },
  {
   "t": "        try:",
   "s": 4
  },
  {
   "t": "            candidates = meter.measure(\"search\", self.repo.search, req, self.settings.candidate_k)",
   "s": 4
  },
  {
   "t": "        except OSError as exc:",
   "s": 4
  },
  {
   "t": "            raise ServiceError(\"search_unavailable\") from exc",
   "s": 4
  },
  {
   "t": "        context, sources = meter.measure(\"context\", select_context, candidates, self.settings)",
   "s": 4
  },
  {
   "t": "        empty = Answer(status=\"insufficient_evidence\", answer=None, sources=[])",
   "s": 4
  },
  {
   "t": "        if not sources:",
   "s": 4
  },
  {
   "t": "            return empty",
   "s": 4
  },
  {
   "t": "        meter.model_calls += 1",
   "s": 4
  },
  {
   "t": "        try:",
   "s": 4
  },
  {
   "t": "            message = meter.measure(\"model\", self.chain.invoke, {",
   "s": 4
  },
  {
   "t": "                \"question\": req.question, \"context\": context,",
   "s": 4
  },
  {
   "t": "            })",
   "s": 4
  },
  {
   "t": "        except TimeoutError as exc:",
   "s": 4
  },
  {
   "t": "            raise ServiceError(\"model_timeout\") from exc",
   "s": 4
  },
  {
   "t": "        try:",
   "s": 4
  },
  {
   "t": "            reply = meter.measure(\"validate\", Draft.model_validate_json, message.content)",
   "s": 4
  },
  {
   "t": "        except ValidationError as exc:",
   "s": 4
  },
  {
   "t": "            raise ServiceError(\"invalid_model_output\") from exc",
   "s": 4
  },
  {
   "t": "        ids = reply.source_ids",
   "s": 4
  },
  {
   "t": "        if reply.answer is None and not ids:",
   "s": 4
  },
  {
   "t": "            return empty",
   "s": 4
  },
  {
   "t": "        if not reply.answer or not ids or len(set(ids)) != len(ids) or not set(ids) <= sources.keys():",
   "s": 4
  },
  {
   "t": "            raise ServiceError(\"invalid_model_output\")",
   "s": 4
  },
  {
   "t": "        return Answer(status=\"completed\", answer=reply.answer, sources=[sources[id_] for id_ in ids])",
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
   "t": "def wrong_source(_):",
   "s": 4
  },
  {
   "t": "    return AIMessage(content='{\"answer\":\"신청은 오후 6시에 마감해요.\",\"source_ids\":[2]}')",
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
   "t": "def slow_model(_):",
   "s": 4
  },
  {
   "t": "    raise TimeoutError",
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
   "t": "class OfflineRepository(Repository):",
   "s": 4
  },
  {
   "t": "    def search(self, req, limit):",
   "s": 4
  },
  {
   "t": "        raise OSError",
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
   "t": "def check_service(label, repo, model):",
   "s": 4
  },
  {
   "t": "    meter = Meter()",
   "s": 4
  },
  {
   "t": "    req = Question.model_validate(INPUTS[label])",
   "s": 4
  },
  {
   "t": "    try:",
   "s": 4
  },
  {
   "t": "        outcome = RagService(repo, make_chain(model), settings).ask(req, meter).status",
   "s": 4
  },
  {
   "t": "    except ServiceError as exc:",
   "s": 4
  },
  {
   "t": "        outcome = str(exc)",
   "s": 4
  },
  {
   "t": "    return outcome, meter.model_calls, list(meter.stages)",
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
   "t": "service_cases = {",
   "s": 4
  },
  {
   "t": "    \"정상\": check_service(\"정상\", Repository(), demo_model),",
   "s": 4
  },
  {
   "t": "    \"근거 없음\": check_service(\"근거 없음\", Repository(), demo_model),",
   "s": 4
  },
  {
   "t": "    \"후보에만 있던 출처\": check_service(\"정상\", Repository(), wrong_source),",
   "s": 4
  },
  {
   "t": "    \"검색 장애\": check_service(\"정상\", OfflineRepository(), demo_model),",
   "s": 4
  },
  {
   "t": "    \"모델 시간 초과\": check_service(\"정상\", Repository(), slow_model),",
   "s": 4
  },
  {
   "t": "}",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 공유 객체와 요청 기록 분리하기",
   "s": 5
  },
  {
   "t": "def get_service(request: Request):",
   "s": 5
  },
  {
   "t": "    return request.app.state.rag",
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
   "t": "def create_app(repo=Repository, model=demo_model, settings=Settings(), trace_sink=None):",
   "s": 5
  },
  {
   "t": "    @asynccontextmanager",
   "s": 5
  },
  {
   "t": "    async def lifespan(app):",
   "s": 5
  },
  {
   "t": "        app.state.rag = RagService(repo(), make_chain(model), settings)",
   "s": 5
  },
  {
   "t": "        try:",
   "s": 5
  },
  {
   "t": "            yield",
   "s": 5
  },
  {
   "t": "        finally:",
   "s": 5
  },
  {
   "t": "            del app.state.rag",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "    app = FastAPI(lifespan=lifespan)",
   "s": 5
  },
  {
   "t": "    router = APIRouter(prefix=\"/rag\")",
   "s": 5
  },
  {
   "t": "    http_errors = {\"search_unavailable\": 503, \"model_timeout\": 504, \"invalid_model_output\": 500}",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "    @app.exception_handler(ServiceError)",
   "s": 5
  },
  {
   "t": "    async def service_error(request: Request, exc: ServiceError):",
   "s": 5
  },
  {
   "t": "        return JSONResponse({\"code\": str(exc)}, status_code=http_errors[str(exc)])",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "    @router.post(\"/ask\", response_model=Answer)",
   "s": 5
  },
  {
   "t": "    def ask(req: Question, service: RagService = Depends(get_service)):",
   "s": 5
  },
  {
   "t": "        meter = Meter()",
   "s": 5
  },
  {
   "t": "        try:",
   "s": 5
  },
  {
   "t": "            return service.ask(req, meter)",
   "s": 5
  },
  {
   "t": "        finally:",
   "s": 5
  },
  {
   "t": "            if trace_sink is not None:",
   "s": 5
  },
  {
   "t": "                trace_sink(meter, service)",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "    app.include_router(router)",
   "s": 5
  },
  {
   "t": "    return app",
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
   "t": "traces = []",
   "s": 5
  },
  {
   "t": "app = create_app(trace_sink=lambda meter, service: traces.append((meter, service)))",
   "s": 5
  },
  {
   "t": "with TestClient(app) as client:",
   "s": 5
  },
  {
   "t": "    for label in (\"정상\", \"근거 없음\"):",
   "s": 5
  },
  {
   "t": "        client.post(\"/rag/ask\", json=INPUTS[label]).raise_for_status()",
   "s": 5
  },
  {
   "t": "scope_checks = (",
   "s": 5
  },
  {
   "t": "    traces[0][1] is traces[1][1], traces[0][0].request_id != traces[1][0].request_id,",
   "s": 5
  },
  {
   "t": "    [meter.model_calls for meter, _ in traces], not hasattr(app.state, \"rag\"),",
   "s": 5
  },
  {
   "t": ")",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "# ⑥ HTTP에서 직접 확인하기",
   "s": 6
  },
  {
   "t": "def post(client, label):",
   "s": 6
  },
  {
   "t": "    response = client.post(\"/rag/ask\", json=INPUTS[label])",
   "s": 6
  },
  {
   "t": "    body = response.json()",
   "s": 6
  },
  {
   "t": "    result = body.get(\"status\") or body.get(\"code\") or body[\"detail\"][0][\"type\"]",
   "s": 6
  },
  {
   "t": "    return response.status_code, result, body.get(\"sources\", [])",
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
   "t": "with TestClient(create_app()) as client:",
   "s": 6
  },
  {
   "t": "    http_cases = {label: post(client, label) for label in INPUTS}",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "for label, custom_app in (",
   "s": 6
  },
  {
   "t": "    (\"후보에만 있던 출처\", create_app(model=wrong_source)),",
   "s": 6
  },
  {
   "t": "    (\"검색 장애\", create_app(repo=OfflineRepository)),",
   "s": 6
  },
  {
   "t": "    (\"모델 시간 초과\", create_app(model=slow_model)),",
   "s": 6
  },
  {
   "t": "):",
   "s": 6
  },
  {
   "t": "    with TestClient(custom_app) as client:",
   "s": 6
  },
  {
   "t": "        http_cases[label] = post(client, \"정상\")",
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
   "t": "    print(json.dumps(http_cases, ensure_ascii=False, indent=2))",
   "s": 6
  }
 ],
 "names": {
  "1": "요청과 응답 계약 세우기",
  "2": "후보와 근거 나누기",
  "3": "LangChain으로 메시지와 답 잇기",
  "4": "업무 상태와 실패 가르기",
  "5": "공유 객체와 요청 기록 분리하기",
  "6": "HTTP에서 직접 확인하기"
 },
 "range": [
  1,
  6
 ],
 "outs": {
  "why": {
   "title": "같은 경로에 보낸 두 요청",
   "cols": [
    "질문",
    "HTTP 상태",
    "업무 상태"
   ],
   "rows": [
    [
     "신청 마감 시간은 언제인가요?",
     200,
     "completed"
    ],
    [
     "주차 요금은 얼마인가요?",
     200,
     "insufficient_evidence"
    ]
   ],
   "notes": [
    "HTTP 상태는 요청을 어떻게 처리했는지, 업무 상태는 질문에 답할 수 있었는지를 알려줘요."
   ]
  },
  "s1": {
   "title": "요청의 JSON을 검사한 결과",
   "cols": [
    "요청",
    "검사 뒤 질문 또는 오류 코드"
   ],
   "rows": [
    [
     "정상",
     "신청 마감 시간은 언제인가요?"
    ],
    [
     "근거 없음",
     "주차 요금은 얼마인가요?"
    ],
    [
     "서버 설정 섞기",
     "extra_forbidden"
    ],
    [
     "너무 짧은 질문",
     "string_too_short"
    ]
   ],
   "notes": [
    "<code>context_k</code>는 모델에 넣을 자료 수를 제한하는 서버 설정이에요."
   ]
  },
  "s2": {
   "title": "검색 후보와 모델에 보낼 자료",
   "lines": [
    [
     "검색 순서: [2, 1]",
     1
    ],
    [
     "포함한 ID: [1]",
     2,
     "newf"
    ],
    [
     "[1] 온라인 신청 마감 시간은 오후 6시예요.",
     3,
     "newf"
    ]
   ],
   "notes": [
    "같은 단어 수인 후보는 이 예제에서 ID 내림차순으로 정렬해요.",
    "오후 시각이 적힌 자료가 앞으로 오고, 설정한 개수만 고른 결과예요.",
    "출처 번호와 본문을 같이 적어 다음 단계의 메시지에 넣어요."
   ]
  },
  "try_budget": {
   "title": "같은 후보에 글자 예산을 10으로 줄이면",
   "lines": [
    [
     "포함한 ID: []",
     1
    ]
   ],
   "notes": [
    "줄 하나가 한도를 넘으면 통째로 빼요."
   ]
  },
  "s3": {
   "title": "메시지 틀과 체인 실행 결과",
   "lines": [
    [
     "메시지 역할: ['system', 'human']",
     1
    ],
    [
     "모델 반환 타입: AIMessage",
     2
    ],
    [
     "{\"answer\": \"온라인 신청은 오후 6시에 마감해요.\", \"source_ids\": [1]}",
     3,
     "newf"
    ]
   ],
   "notes": [
    "<code>system</code>은 규칙, <code>human</code>은 질문과 자료예요.",
    "<code>AIMessage</code>는 모델 또는 이 예제의 대체 함수가 돌려주는 LangChain 객체예요.",
    "<code>answer</code>와 <code>source_ids</code>는 다음 단계에서 검사할 초안이에요."
   ]
  },
  "s4": {
   "title": "서비스를 바로 호출해 본 결과",
   "cols": [
    "상황",
    "업무 상태 또는 오류",
    "모델 호출",
    "실행 단계"
   ],
   "rows": [
    [
     "정상",
     "completed",
     1,
     "search, context, model, validate"
    ],
    [
     "근거 없음",
     "insufficient_evidence",
     0,
     "search, context"
    ],
    [
     "후보에만 있던 출처",
     "invalid_model_output",
     1,
     "search, context, model, validate"
    ],
    [
     "검색 장애",
     "search_unavailable",
     0,
     "search"
    ],
    [
     "모델 시간 초과",
     "model_timeout",
     1,
     "search, context, model"
    ]
   ],
   "notes": [
    "근거가 없으면 모델을 0회 호출해요. 후보에는 있었지만 모델에 준 적 없는 출처는 출력 오류예요."
   ]
  },
  "s5": {
   "title": "같은 앱에서 요청을 연달아 보내면",
   "lines": [
    [
     "공유 서비스 객체가 같은가: True",
     1
    ],
    [
     "요청 ID가 서로 다른가: True",
     2,
     "newf"
    ],
    [
     "각 요청의 모델 호출 수: [1, 0]",
     3,
     "newf"
    ],
    [
     "종료 후 서비스 상태가 사라졌나: True",
     4
    ]
   ],
   "notes": [
    "앱이 한 번 만든 서비스를 두 요청이 받아요.",
    "요청을 구분할 식별자는 각각 만들어요.",
    "두 번째 요청에 첫 번째 요청의 호출 횟수가 섞이지 않아요.",
    "<code>lifespan</code> 종료 구간이 실행됐어요."
   ]
  },
  "s6": {
   "title": "POST /rag/ask 실제 응답",
   "cols": [
    "상황",
    "HTTP",
    "업무 상태 또는 오류",
    "출처"
   ],
   "rows": [
    [
     "정상",
     200,
     "completed",
     "[1] 온라인 신청"
    ],
    [
     "근거 없음",
     200,
     "insufficient_evidence",
     "없음"
    ],
    [
     "서버 설정 섞기",
     422,
     "extra_forbidden",
     "없음"
    ],
    [
     "너무 짧은 질문",
     422,
     "string_too_short",
     "없음"
    ],
    [
     "후보에만 있던 출처",
     500,
     "invalid_model_output",
     "없음"
    ],
    [
     "검색 장애",
     503,
     "search_unavailable",
     "없음"
    ],
    [
     "모델 시간 초과",
     504,
     "model_timeout",
     "없음"
    ]
   ],
   "notes": []
  }
 },
 "flow": [
  [
   1,
   "요청과 응답 계약 세우기",
   "질문과 분류 검증",
   "Question"
  ],
  [
   2,
   "후보와 근거 나누기",
   "검색 후 다시 정렬",
   "근거 [1]"
  ],
  [
   3,
   "LangChain으로 메시지와 답 잇기",
   "메시지 구성과 호출",
   "AIMessage"
  ],
  [
   4,
   "업무 상태와 실패 가르기",
   "출처 검증과 상태 결정",
   "completed"
  ],
  [
   5,
   "공유 객체와 요청 기록 분리하기",
   "앱 서비스 재사용",
   "요청별 Meter"
  ],
  [
   6,
   "HTTP에서 직접 확인하기",
   "실제 응답 읽기",
   "HTTP 200"
  ]
 ],
 "env": "Python 3.13.16, fastapi 0.141.1, langchain-core 1.8.4, pydantic 2.13.4, httpx 0.28.1"
};
