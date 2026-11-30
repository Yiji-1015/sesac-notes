# 조각을 벡터로 바꿔 PostgreSQL(pgvector)에 넣고, 확인한 판만 공개해서 검색하는 코드.
# 노트 '인덱싱'의 단계 번호(①~⑤)가 이 파일의 번호 주석과 1:1로 맞아요.
# 입력 out/chunks.json: 가람 도서관(가상의 도서관) 안내문을 나눈 조각 12개.
#   조각마다 chunk_id(내용으로 만든 ID), file, where, heading(섹션 제목), body(본문)가 있어요. 이 파일만 있으면 혼자 돌아요.
# 실행: python index_docs.py
# DB 접속 정보는 환경 변수 PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE 에서 읽어요.
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                      #@1
import json                                                   #@1
from collections import Counter                               #@4
from sentence_transformers import SentenceTransformer         #@1
import psycopg                                                #@2
from pgvector.psycopg import register_vector                  #@2

HERE = Path(__file__).resolve().parent                        #@1
chunks = json.loads((HERE / "out" / "chunks.json").read_text(encoding="utf-8"))   #@1

# ① 벡터 만들기
MODEL = "intfloat/multilingual-e5-small"  # 조각의 토큰 한도를 잴 때 쓴 것과 같은 모델
model = SentenceTransformer(MODEL)
DIM = model.get_sentence_embedding_dimension()

def embed(texts, kind):
    # e5 모델은 조각 앞에 "passage: ", 질문 앞에 "query: "를 붙여 쓰도록 학습됐어요
    return model.encode([f"{kind}: {t}" for t in texts], normalize_embeddings=True)

def embed_text(c):
    return f"{c['heading'] or ''}\n{c['body']}".strip()  # 제목을 붙여 문맥을 더해요

vectors = embed([embed_text(c) for c in chunks], "passage")

# ② 테이블 만들기
conn = psycopg.connect()  # 접속 정보는 환경 변수에서
conn.execute("CREATE EXTENSION IF NOT EXISTS vector")
register_vector(conn)
conn.execute("""
    CREATE TABLE IF NOT EXISTS documents (
        file      text PRIMARY KEY,
        published int  -- 지금 검색에 보이는 판. 아직 없으면 NULL
    )""")
conn.execute(f"""
    CREATE TABLE IF NOT EXISTS chunks (
        file      text REFERENCES documents (file),
        version   int,
        chunk_id  text,
        location  text,
        heading   text,
        body      text,
        embedding vector({DIM}),
        PRIMARY KEY (file, version, chunk_id)
    )""")
conn.commit()

# ③ 새 판 적재하기
VERSION = 1  # 이번에 적재하는 판 번호
with conn.transaction():
    for f in sorted({c["file"] for c in chunks}):
        conn.execute("INSERT INTO documents (file) VALUES (%s) ON CONFLICT DO NOTHING", (f,))
    for c, v in zip(chunks, vectors):
        conn.execute("INSERT INTO chunks VALUES (%s, %s, %s, %s, %s, %s, %s) ON CONFLICT DO NOTHING",
                     (c["file"], VERSION, c["chunk_id"], c["where"], c["heading"], c["body"], v))

# ④ 확인하고 공개하기
expected = Counter(c["file"] for c in chunks)
with conn.transaction():
    for f, n in expected.items():
        got = conn.execute("SELECT count(*) FROM chunks WHERE file = %s AND version = %s",
                           (f, VERSION)).fetchone()[0]
        if got != n:
            raise RuntimeError(f"{f}: {n}개 중 {got}개만 적재됨")  # 하나라도 모자라면 전부 취소
        conn.execute("UPDATE documents SET published = %s WHERE file = %s", (VERSION, f))

# ⑤ 검색하기
def search(question, k=3):
    return conn.execute("""
        SELECT c.file, c.location, c.heading, c.body, c.embedding <=> %s AS distance
        FROM chunks c
        JOIN documents d ON d.file = c.file AND d.published = c.version
        ORDER BY distance
        LIMIT %s""", (embed([question], "query")[0], k)).fetchall()

for row in search("대출 기간은 며칠인가요?"):
    print(row[0], row[1], round(row[4], 3), row[3].splitlines()[0])
