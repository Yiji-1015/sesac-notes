# RAG 서비스: 질문과 가까운 조각을 찾아, 모델에게 보여 주고, 출처가 붙은 답을 받아요. 이 파일 하나로 실행돼요.
# 노트의 단계 번호가 이 파일의 번호 주석과 1:1로 맞아요.
# 자료: 가람 도서관(가상의 도서관) 안내문을 나눈 조각 12개 (../ingest/out/chunks.json)
# 검색은 multilingual-e5-small로 실제로 해요. 답을 쓰는 모델 자리만 미리 적어 둔 답을 돌려주는 함수예요. 키도 비용도 없어요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

import json                                                      #@1
from pathlib import Path                                         #@1
import numpy as np                                               #@1
from sentence_transformers import SentenceTransformer            #@1
from langchain_core.prompts import ChatPromptTemplate            #@2
from langchain_core.runnables import RunnableLambda              #@3
from pydantic import BaseModel                                   #@3

# ① 찾기: 질문과 가까운 조각
HERE = Path(__file__).resolve().parent
CHUNKS = json.loads((HERE.parent / "ingest" / "out" / "chunks.json").read_text(encoding="utf-8"))
encoder = SentenceTransformer("intfloat/multilingual-e5-small")
vectors = encoder.encode([f"passage: {c['heading'] or ''}\n{c['body']}" for c in CHUNKS], normalize_embeddings=True)

def search(question, k=3):                                       # 가까운 조각 k개를 (번호, 유사도)로
    scores = vectors @ encoder.encode(f"query: {question}", normalize_embeddings=True)
    return [(int(i), float(scores[i])) for i in np.argsort(-scores)[:k]]

Q = "대출 기간은 며칠인가요?"
hits = search(Q)

# ② 넣기: 규칙, 자료, 질문을 메시지로
prompt = ChatPromptTemplate.from_messages([
    ("system", "아래 자료만 보고 한국어로 답하세요. 답의 근거가 된 자료 번호를 source_ids에 적으세요."
               " 자료에 답이 없으면 '자료에 없어요.'라고 답하고 source_ids는 비워 두세요."   #@4
     ),
    ("human", "자료:\n{context}\n\n질문: {question}"),
])

def to_context(hits):                                            # 조각마다 번호를 붙여 글 하나로
    return "\n\n".join(f"[{i}] {CHUNKS[i]['body']}" for i, _ in hits)

messages = prompt.invoke({"context": to_context(hits), "question": Q}).to_messages()

# ③ 답하기: 모델을 이어 한 번에
class Answer(BaseModel):                                         # 모델이 채워서 돌려줄 모양
    answer: str
    source_ids: list[int]

SCRIPT = {Q: Answer(answer="14일이에요. 한 번 연장하면 7일이 늘어나요.", source_ids=[0])}   # 질문마다 모델이 낼 답

def fake_llm(prompt_value):                                      # 실제로는 ChatOpenAI(model=...).with_structured_output(Answer) 자리
    text = prompt_value.to_string()
    return next(reply for question, reply in SCRIPT.items() if question in text)

chain = prompt | RunnableLambda(fake_llm)                        # 메시지 만들기 → 모델 부르기

def ask(question):
    hits = search(question)
    reply = chain.invoke({"context": to_context(hits), "question": question})
    if not set(reply.source_ids) <= {i for i, _ in hits}:        #@5
        raise ValueError("모델에게 주지 않은 자료를 출처로 댔어요.")   #@5
    return {"answer": reply.answer, "sources": [f"{CHUNKS[i]['file']} > {CHUNKS[i]['heading'] or CHUNKS[i]['where']}" for i in reply.source_ids]}

result = ask(Q)

# ④ 자료에 답이 없을 때
Q_NONE = "주차장은 몇 대까지 댈 수 있나요?"
hits_none = search(Q_NONE)                                       # 답이 없어도 가까운 순서로 3개는 나와요
SCRIPT[Q_NONE] = Answer(answer="자료에 없어요.", source_ids=[])
result_none = ask(Q_NONE)

# ⑤ 출처가 진짜인지 확인하기
Q_LOST = "책을 잃어버리면 어떻게 하나요?"
replies = {"맞는 출처": Answer(answer="같은 책으로 갚거나 책값을 내요.", source_ids=[2]),
           "주지 않은 자료를 출처로": Answer(answer="같은 책으로 갚거나 책값을 내요.", source_ids=[8]),
           "출처는 맞는데 틀린 내용": Answer(answer="책값의 두 배를 내요.", source_ids=[2])}
outcome = {}
for name, reply in replies.items():                              # 같은 질문에 모델이 세 가지로 답했다면
    SCRIPT[Q_LOST] = reply
    try:
        outcome[name] = ask(Q_LOST)["sources"]
    except ValueError as e:
        outcome[name] = str(e)
