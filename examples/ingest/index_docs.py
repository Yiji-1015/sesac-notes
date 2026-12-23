# 조각을 벡터로 바꿔 PostgreSQL(pgvector)에 넣고 검색하는 코드.
# 노트 '인덱싱'의 단계 번호(①~④)가 이 파일의 번호 주석과 1:1로 맞아요.
# 입력 out/chunks.json: 가람 도서관(가상의 도서관) 안내문을 나눈 조각 12개.
# 실행: python index_docs.py   (연습용 테이블 library_chunks 를 실행할 때마다 새로 만들어요)
# DB 접속 정보는 환경 변수 PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE 에서 읽어요.
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                      #@1
import json                                                   #@1
from sentence_transformers import SentenceTransformer         #@1
import psycopg                                                #@2
from pgvector.psycopg import register_vector                  #@2

# ① 벡터 만들기
HERE = Path(__file__).resolve().parent
chunks = json.loads((HERE / "out" / "chunks.json").read_text(encoding="utf-8"))
model = SentenceTransformer("intfloat/multilingual-e5-small")

def embed(texts, kind):
    # e5 모델은 조각 앞에 "passage: ", 질문 앞에 "query: "를 붙여 쓰도록 학습됐어요
    return model.encode([f"{kind}: {t}" for t in texts], normalize_embeddings=True)

def embed_chunks(chunks):  # 제목을 본문 앞에 붙여 문맥을 더해요
    return embed([f"{c['heading'] or ''}\n{c['body']}".strip() for c in chunks], "passage")

vectors = embed_chunks(chunks)

# ② DB에 넣기
conn = psycopg.connect(autocommit=True)  # 한 문장을 실행할 때마다 바로 저장
conn.execute("CREATE EXTENSION IF NOT EXISTS vector")
register_vector(conn)
conn.execute("DROP TABLE IF EXISTS library_chunks")
conn.execute("""
    CREATE TABLE library_chunks (
        file      text,
        location  text,
        heading   text,
        body      text,
        embedding vector(384)
    )""")

def insert(chunks, vectors):
    for c, v in zip(chunks, vectors):
        conn.execute("INSERT INTO library_chunks VALUES (%s, %s, %s, %s, %s)",
                     (c["file"], c["where"], c["heading"], c["body"], v))

insert(chunks, vectors)

# ③ 검색하기
def search(question, k=3):
    return conn.execute("""
        SELECT file, heading, body, embedding <=> %s AS distance
        FROM library_chunks
        ORDER BY distance
        LIMIT %s""", (embed([question], "query")[0], k)).fetchall()

Q = "대출 기간은 며칠인가요?"
hits = search(Q)

# ④ 문서가 바뀌면 통째로 바꾸기
def replace(file, chunks, vectors):
    with conn.transaction():  # 안의 작업은 모두 되거나, 모두 취소되거나
        conn.execute("DELETE FROM library_chunks WHERE file = %s", (file,))
        insert(chunks, vectors)

# guide.md의 대출 기간이 14일에서 21일로 바뀌었어요
new = [{**c, "body": c["body"].replace("14일", "21일")} for c in chunks if c["file"] == "guide.md"]
new_vectors = embed_chunks(new)
replace("guide.md", new, new_vectors)
hits_new = search(Q)

for file, heading, body, distance in hits_new:
    print(file, round(distance, 3), body.splitlines()[0])
