"""가상 문화센터 안내를 FastAPI와 LangChain으로 연결한다."""
from contextlib import asynccontextmanager
from dataclasses import dataclass, field
from time import perf_counter
from typing import Literal
from uuid import uuid4
import json

from fastapi import APIRouter, Depends, FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient
from langchain_core.documents import Document
from langchain_core.messages import AIMessage
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import Runnable, RunnableLambda
from pydantic import BaseModel, ConfigDict, Field, ValidationError


# ① 요청과 응답 계약 세우기
class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, str_strip_whitespace=True)


class Question(Contract):
    question: str = Field(min_length=5, max_length=300)
    category: Literal["이용", "행사"] = "이용"


class Source(Contract):
    id: int
    title: str


class Answer(Contract):
    status: Literal["completed", "insufficient_evidence"]
    answer: str | None
    sources: list[Source]


INPUTS = {
    "정상": {"question": "  신청 마감 시간은 언제인가요?  ", "category": "이용"},
    "근거 없음": {"question": "주차 요금은 얼마인가요?", "category": "이용"},
    "서버 설정 섞기": {"question": "신청 마감 시간은 언제인가요?", "context_k": 99},
    "너무 짧은 질문": {"question": "  신청  "},
}


def check_request(payload):
    try:
        return Question.model_validate(payload).question
    except ValidationError as exc:
        return exc.errors()[0]["type"]


input_checks = {name: check_request(payload) for name, payload in INPUTS.items()}

# ② 후보와 근거 나누기
ROWS = (
    (1, "이용", "온라인 신청", "온라인 신청 마감 시간은 오후 6시예요."),
    (2, "이용", "방문 신청", "방문 신청 마감 시간은 안내 데스크에 문의하세요."),
    (3, "이용", "문의 접수", "온라인 문의를 접수해요."),
    (4, "행사", "행사 신청", "행사 신청 마감 시간은 오후 4시예요."),
)


@dataclass(frozen=True)
class Settings:
    candidate_k: int = 3
    context_k: int = 1
    max_chars: int = 60


class Repository:
    def search(self, req, limit):
        # 작은 입력에서 검색 점수가 생기는 과정을 보이려고 단어 겹침을 쓴다.
        words = set(req.question.rstrip("?").split())
        candidates = []
        for id_, category, title, text in ROWS:
            matched = words & set(f"{title} {text}".split())
            if category == req.category and matched:
                candidates.append((len(matched), id_, title, text))
        candidates.sort(key=lambda row: (-row[0], -row[1]))
        return [
            Document(page_content=text, metadata={"id": id_, "title": title})
            for _, id_, title, text in candidates[:limit]
        ]


def select_context(candidates, settings):
    ranked = sorted(candidates, key=lambda doc: "오후" not in doc.page_content)
    parts, sources = [], {}
    for doc in ranked[:settings.context_k]:
        source = Source.model_validate(doc.metadata)
        line = f"[{source.id}] {doc.page_content}"
        if len("\n".join([*parts, line])) <= settings.max_chars:
            parts.append(line)
            sources[source.id] = source
    return "\n".join(parts), sources


question = Question.model_validate(INPUTS["정상"])
settings = Settings()
candidates = Repository().search(question, settings.candidate_k)
context, selected = select_context(candidates, settings)

# ③ LangChain으로 메시지와 답 잇기
PROMPT = ChatPromptTemplate.from_messages([
    ("system", "자료로 답하고, 답과 출처 번호를 JSON으로 돌려주세요."),
    ("human", "질문: {question}\n자료:\n{context}"),
])


def demo_model(prompt_value):
    return AIMessage(content=json.dumps({
        "answer": "온라인 신청은 오후 6시에 마감해요.", "source_ids": [1],
    }, ensure_ascii=False))


def make_chain(model):
    return PROMPT | RunnableLambda(model)


chain_input = {"question": question.question, "context": context}
messages = PROMPT.invoke(chain_input).to_messages()
model_reply = make_chain(demo_model).invoke(chain_input)

# ④ 업무 상태와 실패 가르기
class Draft(Contract):
    answer: str | None
    source_ids: list[int]


class ServiceError(Exception):
    pass


@dataclass
class Meter:
    request_id: str = field(default_factory=lambda: uuid4().hex)
    stages: dict[str, float] = field(default_factory=dict)
    model_calls: int = 0

    def measure(self, stage, call, *args):
        start = perf_counter()
        try:
            return call(*args)
        finally:
            self.stages[stage] = perf_counter() - start


@dataclass
class RagService:
    repo: Repository
    chain: Runnable
    settings: Settings

    def ask(self, req, meter):
        try:
            candidates = meter.measure("search", self.repo.search, req, self.settings.candidate_k)
        except OSError as exc:
            raise ServiceError("search_unavailable") from exc
        context, sources = meter.measure("context", select_context, candidates, self.settings)
        empty = Answer(status="insufficient_evidence", answer=None, sources=[])
        if not sources:
            return empty
        meter.model_calls += 1
        try:
            message = meter.measure("model", self.chain.invoke, {
                "question": req.question, "context": context,
            })
        except TimeoutError as exc:
            raise ServiceError("model_timeout") from exc
        try:
            reply = meter.measure("validate", Draft.model_validate_json, message.content)
        except ValidationError as exc:
            raise ServiceError("invalid_model_output") from exc
        ids = reply.source_ids
        if reply.answer is None and not ids:
            return empty
        if not reply.answer or not ids or len(set(ids)) != len(ids) or not set(ids) <= sources.keys():
            raise ServiceError("invalid_model_output")
        return Answer(status="completed", answer=reply.answer, sources=[sources[id_] for id_ in ids])


def wrong_source(_):
    return AIMessage(content='{"answer":"신청은 오후 6시에 마감해요.","source_ids":[2]}')


def slow_model(_):
    raise TimeoutError


class OfflineRepository(Repository):
    def search(self, req, limit):
        raise OSError


def check_service(label, repo, model):
    meter = Meter()
    req = Question.model_validate(INPUTS[label])
    try:
        outcome = RagService(repo, make_chain(model), settings).ask(req, meter).status
    except ServiceError as exc:
        outcome = str(exc)
    return outcome, meter.model_calls, list(meter.stages)


service_cases = {
    "정상": check_service("정상", Repository(), demo_model),
    "근거 없음": check_service("근거 없음", Repository(), demo_model),
    "후보에만 있던 출처": check_service("정상", Repository(), wrong_source),
    "검색 장애": check_service("정상", OfflineRepository(), demo_model),
    "모델 시간 초과": check_service("정상", Repository(), slow_model),
}

# ⑤ 공유 객체와 요청 기록 분리하기
def get_service(request: Request):
    return request.app.state.rag


def create_app(repo=Repository, model=demo_model, settings=Settings(), trace_sink=None):
    @asynccontextmanager
    async def lifespan(app):
        app.state.rag = RagService(repo(), make_chain(model), settings)
        try:
            yield
        finally:
            del app.state.rag

    app = FastAPI(lifespan=lifespan)
    router = APIRouter(prefix="/rag")
    http_errors = {"search_unavailable": 503, "model_timeout": 504, "invalid_model_output": 500}

    @app.exception_handler(ServiceError)
    async def service_error(request: Request, exc: ServiceError):
        return JSONResponse({"code": str(exc)}, status_code=http_errors[str(exc)])

    @router.post("/ask", response_model=Answer)
    def ask(req: Question, service: RagService = Depends(get_service)):
        meter = Meter()
        try:
            return service.ask(req, meter)
        finally:
            if trace_sink is not None:
                trace_sink(meter, service)

    app.include_router(router)
    return app


traces = []
app = create_app(trace_sink=lambda meter, service: traces.append((meter, service)))
with TestClient(app) as client:
    for label in ("정상", "근거 없음"):
        client.post("/rag/ask", json=INPUTS[label]).raise_for_status()
scope_checks = (
    traces[0][1] is traces[1][1], traces[0][0].request_id != traces[1][0].request_id,
    [meter.model_calls for meter, _ in traces], not hasattr(app.state, "rag"),
)

# ⑥ HTTP에서 직접 확인하기
def post(client, label):
    response = client.post("/rag/ask", json=INPUTS[label])
    body = response.json()
    result = body.get("status") or body.get("code") or body["detail"][0]["type"]
    return response.status_code, result, body.get("sources", [])


with TestClient(create_app()) as client:
    http_cases = {label: post(client, label) for label in INPUTS}

for label, custom_app in (
    ("후보에만 있던 출처", create_app(model=wrong_source)),
    ("검색 장애", create_app(repo=OfflineRepository)),
    ("모델 시간 초과", create_app(model=slow_model)),
):
    with TestClient(custom_app) as client:
        http_cases[label] = post(client, "정상")

if __name__ == "__main__":
    print(json.dumps(http_cases, ensure_ascii=False, indent=2))
