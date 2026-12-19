"""가상 문화센터 안내를 FastAPI와 LangChain으로 연결한다."""
from contextlib import asynccontextmanager
from dataclasses import dataclass
from typing import Literal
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

# ④ 서비스로 묶기: 근거가 없으면 모델을 부르지 않기
class Draft(Contract):
    answer: str | None
    source_ids: list[int]


class ServiceError(Exception):
    pass


@dataclass
class RagService:
    repo: Repository
    chain: Runnable
    settings: Settings
    model_calls: int = 0

    def ask(self, req):
        candidates = self.repo.search(req, self.settings.candidate_k)
        context, sources = select_context(candidates, self.settings)
        empty = Answer(status="insufficient_evidence", answer=None, sources=[])
        if not sources:
            return empty                                 # 줄 자료가 없으면 모델을 부르지 않아요
        self.model_calls += 1
        message = self.chain.invoke({"question": req.question, "context": context})
        try:
            reply = Draft.model_validate_json(message.content)
        except ValidationError as exc:
            raise ServiceError("invalid_model_output") from exc
        ids = reply.source_ids
        if reply.answer is None and not ids:
            return empty
        if not reply.answer or not ids or not set(ids) <= sources.keys():
            raise ServiceError("invalid_model_output")   # 주지 않은 자료를 출처로 댔다
        return Answer(status="completed", answer=reply.answer, sources=[sources[id_] for id_ in ids])


def wrong_source(_):
    return AIMessage(content='{"answer":"신청은 오후 6시에 마감해요.","source_ids":[2]}')


def check_service(label, model):
    service = RagService(Repository(), make_chain(model), settings)
    try:
        outcome = service.ask(Question.model_validate(INPUTS[label])).status
    except ServiceError as exc:
        outcome = str(exc)
    return outcome, service.model_calls


service_cases = {
    "정상": check_service("정상", demo_model),
    "근거 없음": check_service("근거 없음", demo_model),
    "후보에만 있던 출처": check_service("정상", wrong_source),
}

# ⑤ FastAPI 경로에 연결하고 HTTP로 확인하기
def get_service(request: Request):
    return request.app.state.rag


def create_app(model=demo_model):
    @asynccontextmanager
    async def lifespan(app):
        app.state.rag = RagService(Repository(), make_chain(model), Settings())   # 앱이 열릴 때 한 번 조립
        yield

    app = FastAPI(lifespan=lifespan)
    router = APIRouter(prefix="/rag")

    @app.exception_handler(ServiceError)
    async def service_error(request: Request, exc: ServiceError):
        return JSONResponse({"code": str(exc)}, status_code=500)

    @router.post("/ask", response_model=Answer)
    def ask(req: Question, service: RagService = Depends(get_service)):
        return service.ask(req)

    app.include_router(router)
    return app


def post(client, label):
    response = client.post("/rag/ask", json=INPUTS[label])
    body = response.json()
    result = body.get("status") or body.get("code") or body["detail"][0]["type"]
    return response.status_code, result, body.get("sources", [])


with TestClient(create_app()) as client:
    http_cases = {label: post(client, label) for label in INPUTS}
with TestClient(create_app(model=wrong_source)) as client:
    http_cases["후보에만 있던 출처"] = post(client, "정상")

if __name__ == "__main__":
    print(json.dumps(http_cases, ensure_ascii=False, indent=2))
