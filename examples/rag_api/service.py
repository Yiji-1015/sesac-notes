# FastAPI로 RAG 열기: 질문을 받아 답하는 함수를, 다른 프로그램이 부를 수 있는 주소로 만들어요. 이 파일 하나로 실행돼요.
# 노트의 단계 번호가 이 파일의 번호 주석과 1:1로 맞아요.
# RAG 자리에는 안내문 3개에서 제목을 맞춰 보는 작은 클래스를 넣었어요. 이 쪽의 주제는 RAG가 아니라 그 바깥이에요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from contextlib import asynccontextmanager                       #@3
from fastapi import FastAPI                                      #@1
from fastapi import Request                                      #@3
from fastapi.responses import JSONResponse                       #@4
from fastapi.testclient import TestClient                        #@1
from pydantic import BaseModel, Field                            #@1

# ① 답하는 함수를 주소에 연결하기
NOTES = {"신청 마감": "온라인 신청은 오후 6시에 마감해요.",
         "문의 접수": "문의는 안내 데스크에서 접수해요.",
         "행사 일정": "이번 달 행사는 넷째 주 토요일에 열려요."}

class Rag:                                                       # 실제로는 검색과 모델이 들어갈 자리
    made = 0                                                     # 지금까지 몇 번 준비했나
    broken = False                                               # True면 모델이 답하지 않는 상황

    def __init__(self):
        Rag.made += 1                                            # 실제로는 모델과 색인을 불러오느라 몇 초씩 걸려요

    def ask(self, question):
        if Rag.broken:
            raise TimeoutError("모델이 시간 안에 답하지 않았어요.")
        found = [title for title in NOTES if title in question]
        return {"answer": NOTES[found[0]] if found else "자료에 없어요.", "sources": found}

class Question(BaseModel):                                       # 받을 모양
    question: str = Field(min_length=5, max_length=300)

class Reply(BaseModel):                                          # 돌려줄 모양
    answer: str
    sources: list[str]

app = FastAPI()

@app.post("/ask")
def ask(body: Question) -> Reply:
    return Rag().ask(body.question)

client = TestClient(app)                                         # 서버를 띄우지 않고 요청을 보내 보는 도구
first = client.post("/ask", json={"question": "신청 마감 시간은 언제인가요?"})
no_answer = client.post("/ask", json={"question": "주차 요금은 얼마인가요?"})

# ② 이상한 요청은 들어오기 전에 돌려보내기
bad = {"질문이 빈 글자": client.post("/ask", json={"question": ""}),
       "질문 칸이 없음": client.post("/ask", json={"q": "신청 마감 시간은 언제인가요?"})}

# ③ RAG는 한 번만 준비하기
Rag.made = 0
for _ in range(3):
    client.post("/ask", json={"question": "신청 마감 시간은 언제인가요?"})
made_each_time = Rag.made                                        # ①의 앱: 요청마다 준비

@asynccontextmanager
async def lifespan(app):
    app.state.rag = Rag()                                        # 서버가 켜질 때 한 번
    yield                                                        # 여기서 요청을 받아요. 아래에 쓰면 서버가 꺼질 때 실행돼요

app = FastAPI(lifespan=lifespan)

@app.exception_handler(TimeoutError)                             #@4
def too_slow(request: Request, exc: TimeoutError):               #@4
    return JSONResponse({"detail": "지금은 답할 수 없어요. 잠시 뒤 다시 시도해 주세요."}, status_code=503)   #@4

@app.post("/ask")
def ask_shared(body: Question, request: Request) -> Reply:
    return request.app.state.rag.ask(body.question)              # 준비해 둔 것을 꺼내 쓰기

Rag.made = 0
with TestClient(app) as client:                                  # with로 열어야 lifespan이 실행돼요
    for _ in range(3):
        client.post("/ask", json={"question": "신청 마감 시간은 언제인가요?"})
made_once = Rag.made

# ④ 고장은 고장이라고 알리기
Rag.broken = True
with TestClient(app, raise_server_exceptions=False) as client:   # 서버에서 난 오류를 파이썬 예외 대신 HTTP 응답으로 받기
    down = client.post("/ask", json={"question": "신청 마감 시간은 언제인가요?"})
Rag.broken = False
