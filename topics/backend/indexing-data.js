window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import json",
   "s": 1
  },
  {
   "t": "from sentence_transformers import SentenceTransformer",
   "s": 1
  },
  {
   "t": "import psycopg",
   "s": 2
  },
  {
   "t": "from pgvector.psycopg import register_vector",
   "s": 2
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 벡터 만들기",
   "s": 1
  },
  {
   "t": "HERE = Path(__file__).resolve().parent",
   "s": 1
  },
  {
   "t": "chunks = json.loads((HERE / \"out\" / \"chunks.json\").read_text(encoding=\"utf-8\"))",
   "s": 1
  },
  {
   "t": "model = SentenceTransformer(\"intfloat/multilingual-e5-small\")",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def embed(texts, kind):",
   "s": 1
  },
  {
   "t": "    # e5 모델은 조각 앞에 \"passage: \", 질문 앞에 \"query: \"를 붙여 쓰도록 학습됐어요",
   "s": 1
  },
  {
   "t": "    return model.encode([f\"{kind}: {t}\" for t in texts], normalize_embeddings=True)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def embed_chunks(chunks):  # 제목을 본문 앞에 붙여 문맥을 더해요",
   "s": 1
  },
  {
   "t": "    return embed([f\"{c['heading'] or ''}\\n{c['body']}\".strip() for c in chunks], \"passage\")",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "vectors = embed_chunks(chunks)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② DB에 넣기",
   "s": 2
  },
  {
   "t": "conn = psycopg.connect(autocommit=True)  # 한 문장을 실행할 때마다 바로 저장",
   "s": 2
  },
  {
   "t": "conn.execute(\"CREATE EXTENSION IF NOT EXISTS vector\")",
   "s": 2
  },
  {
   "t": "register_vector(conn)",
   "s": 2
  },
  {
   "t": "conn.execute(\"DROP TABLE IF EXISTS library_chunks\")",
   "s": 2
  },
  {
   "t": "conn.execute(\"\"\"",
   "s": 2
  },
  {
   "t": "    CREATE TABLE library_chunks (",
   "s": 2
  },
  {
   "t": "        file      text,",
   "s": 2
  },
  {
   "t": "        location  text,",
   "s": 2
  },
  {
   "t": "        heading   text,",
   "s": 2
  },
  {
   "t": "        body      text,",
   "s": 2
  },
  {
   "t": "        embedding vector(384)",
   "s": 2
  },
  {
   "t": "    )\"\"\")",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def insert(chunks, vectors):",
   "s": 2
  },
  {
   "t": "    for c, v in zip(chunks, vectors):",
   "s": 2
  },
  {
   "t": "        conn.execute(\"INSERT INTO library_chunks VALUES (%s, %s, %s, %s, %s)\",",
   "s": 2
  },
  {
   "t": "                     (c[\"file\"], c[\"where\"], c[\"heading\"], c[\"body\"], v))",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "insert(chunks, vectors)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 검색하기",
   "s": 3
  },
  {
   "t": "def search(question, k=3):",
   "s": 3
  },
  {
   "t": "    return conn.execute(\"\"\"",
   "s": 3
  },
  {
   "t": "        SELECT file, heading, body, embedding <=> %s AS distance",
   "s": 3
  },
  {
   "t": "        FROM library_chunks",
   "s": 3
  },
  {
   "t": "        ORDER BY distance",
   "s": 3
  },
  {
   "t": "        LIMIT %s\"\"\", (embed([question], \"query\")[0], k)).fetchall()",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "Q = \"대출 기간은 며칠인가요?\"",
   "s": 3
  },
  {
   "t": "hits = search(Q)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 문서가 바뀌면 통째로 바꾸기",
   "s": 4
  },
  {
   "t": "def replace(file, chunks, vectors):",
   "s": 4
  },
  {
   "t": "    with conn.transaction():  # 안의 작업은 모두 되거나, 모두 취소되거나",
   "s": 4
  },
  {
   "t": "        conn.execute(\"DELETE FROM library_chunks WHERE file = %s\", (file,))",
   "s": 4
  },
  {
   "t": "        insert(chunks, vectors)",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# guide.md의 대출 기간이 14일에서 21일로 바뀌었어요",
   "s": 4
  },
  {
   "t": "new = [{**c, \"body\": c[\"body\"].replace(\"14일\", \"21일\")} for c in chunks if c[\"file\"] == \"guide.md\"]",
   "s": 4
  },
  {
   "t": "new_vectors = embed_chunks(new)",
   "s": 4
  },
  {
   "t": "replace(\"guide.md\", new, new_vectors)",
   "s": 4
  },
  {
   "t": "hits_new = search(Q)",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "for file, heading, body, distance in hits_new:",
   "s": 4
  },
  {
   "t": "    print(file, round(distance, 3), body.splitlines()[0])",
   "s": 4
  }
 ],
 "names": {
  "1": "벡터 만들기",
  "2": "DB에 넣기",
  "3": "검색하기",
  "4": "문서가 바뀌면 통째로 바꾸기"
 },
 "range": [
  1,
  4
 ],
 "outs": {
  "s1": {
   "title": "① 조각 12개를 벡터로",
   "lines": [
    [
     "vectors.shape → (12, 384)",
     1
    ],
    [
     "vectors[0] → [0.023, -0.055, -0.042, -0.080, 0.075, …]",
     2
    ]
   ],
   "notes": [
    "조각 12개, 하나에 숫자 384개예요.",
    "숫자 하나하나에는 사람이 읽을 뜻이 없어요. 벡터끼리 얼마나 가까운지만 써요."
   ]
  },
  "s1b": {
   "title": "① \"대출 기간은 며칠인가요?\"와의 거리 (가까운 둘과 가장 먼 하나)",
   "cols": [
    "파일",
    "제목",
    "거리"
   ],
   "rows": [
    [
     "<code>guide.md</code>",
     "대출과 반납",
     "0.109"
    ],
    [
     "<code>notice.txt</code>",
     "(없음)",
     "0.161"
    ],
    [
     "<code>guide.md</code>",
     "분실과 훼손",
     "0.252"
    ]
   ],
   "notes": [
    "거리는 1에서 코사인 유사도를 뺀 값이에요. 작을수록 가까워요.",
    "값의 차이가 작아 보여도 순서가 중요해요. 이 모델은 관계없는 글도 거리가 크게 벌어지지 않아요."
   ]
  },
  "s2": {
   "title": "② library_chunks에 들어간 12행 중 첫 행",
   "cols": [
    "열",
    "값"
   ],
   "rows": [
    [
     "<code>file</code>",
     "guide.md"
    ],
    [
     "<code>location</code>",
     "전체"
    ],
    [
     "<code>heading</code>",
     "대출과 반납"
    ],
    [
     "<code>body</code>",
     "한 사람은 한 번에 5권까지 빌릴 수 있습니다. …"
    ],
    [
     "<code>embedding</code>",
     "숫자 384개"
    ]
   ],
   "notes": [
    "본문과 벡터가 같은 행에 있어요. 벡터로 찾고, 본문과 출처를 함께 꺼내요."
   ]
  },
  "s3": {
   "title": "③ search(\"대출 기간은 며칠인가요?\")",
   "cols": [
    "순위",
    "파일",
    "제목",
    "거리",
    "본문"
   ],
   "rows": [
    [
     1,
     "<code>guide.md</code>",
     "대출과 반납",
     "0.109",
     "대출 기간은 <b class=\"newf\">14일</b>이며, 한 번 연장하면 7일이 늘어납니다."
    ],
    [
     2,
     "<code>notice.txt</code>",
     "(없음)",
     "0.161",
     "겨울방학 운영 안내"
    ],
    [
     3,
     "<code>rules.pdf</code>",
     "제3조 회원 자격 정지",
     "0.180",
     "연체가 30일을 넘으면 회원 자격이 정지됩니다."
    ]
   ],
   "notes": [
    "답이 든 조각이 1위예요.",
    "거리는 ①에서 파이썬으로 잰 값과 같아요. 재고 줄 세우는 일을 DB가 대신했어요."
   ]
  },
  "miss": {
   "title": "③ \"주말에도 열람실을 쓸 수 있나요?\"",
   "cols": [
    "순위",
    "파일",
    "제목",
    "답이 있나"
   ],
   "rows": [
    [
     1,
     "<code>guide.md</code>",
     "열람실",
     "없음"
    ],
    [
     2,
     "<code>notice.txt</code>",
     "(없음)",
     "없음"
    ],
    [
     3,
     "<code>hours.html</code>",
     "(없음)",
     "<b class=\"newf\">주말: 휴실</b>"
    ]
   ],
   "notes": [
    "답이 든 조각은 3위예요. 그 조각에는 운영 시간표가 통째로 들어 있어서, 질문과 맞는 부분이 일부뿐이에요."
   ]
  },
  "b4": {
   "title": "새 조각을 그냥 넣기만 하면",
   "cols": [
    "순위",
    "파일",
    "제목",
    "거리",
    "본문"
   ],
   "rows": [
    [
     1,
     "<code>guide.md</code>",
     "대출과 반납",
     "0.108",
     "대출 기간은 <b class=\"newf\">21일</b>이며, 한 번 연장하면 7일이 늘어납니다."
    ],
    [
     2,
     "<code>guide.md</code>",
     "대출과 반납",
     "0.109",
     "대출 기간은 <b class=\"newf\">14일</b>이며, 한 번 연장하면 7일이 늘어납니다."
    ],
    [
     3,
     "<code>notice.txt</code>",
     "(없음)",
     "0.161",
     "겨울방학 운영 안내"
    ]
   ],
   "notes": [
    "14일과 21일이 나란히 나와요. LLM은 어느 쪽이 지금 규정인지 알 수 없어요."
   ]
  },
  "b4b": {
   "title": "지운 다음, 넣다가 오류가 나면",
   "cols": [
    "",
    "남은 guide.md 조각",
    "검색 1위"
   ],
   "rows": [
    [
     "따로따로",
     "<span class=\"bad\">0개</span>",
     "방학 중에도 대출과 반납은 평소와 같습니다."
    ],
    [
     "한 묶음",
     "4개",
     "대출 기간은 <b class=\"newf\">21일</b>이며, 한 번 연장하면 7일이 늘어납니다."
    ]
   ],
   "notes": [
    "일부러 칸 수가 다른 벡터를 넣어 오류를 냈어요: <code>expected 384 dimensions, not 3</code>",
    "따로따로 하면 지운 것만 남아요. 검색은 오류 없이 다른 문서를 내놓으니 문서가 사라진 줄도 몰라요."
   ]
  },
  "s4": {
   "title": "④ replace 뒤에 다시 검색하면",
   "cols": [
    "순위",
    "파일",
    "제목",
    "거리",
    "본문"
   ],
   "rows": [
    [
     1,
     "<code>guide.md</code>",
     "대출과 반납",
     "0.108",
     "대출 기간은 <b class=\"newf\">21일</b>이며, 한 번 연장하면 7일이 늘어납니다."
    ],
    [
     2,
     "<code>notice.txt</code>",
     "(없음)",
     "0.161",
     "겨울방학 운영 안내"
    ],
    [
     3,
     "<code>rules.pdf</code>",
     "제3조 회원 자격 정지",
     "0.180",
     "연체가 30일을 넘으면 회원 자격이 정지됩니다."
    ]
   ],
   "notes": [
    "21일만 나와요. 14일은 사라졌어요.",
    "바꾸는 도중에 다른 접속에서 세어 보면 guide.md 조각이 4개 그대로예요. 끝나는 순간 한꺼번에 바뀌어서, 검색하는 사람은 빈 상태를 보지 않아요."
   ]
  },
  "final": {
   "title": "네 단계",
   "cols": [
    "단계",
    "하는 일",
    "없으면"
   ],
   "rows": [
    [
     "<b>① 벡터 만들기</b>",
     "조각을 숫자 384개로",
     "뜻으로 찾을 수 없어요"
    ],
    [
     "<b>② DB에 넣기</b>",
     "본문, 출처, 벡터를 한 행에",
     "질문마다 다시 만들어야 해요"
    ],
    [
     "<b>③ 검색하기</b>",
     "질문과 가까운 순서로 3개",
     "넣은 의미가 없어요"
    ],
    [
     "④ 통째로 바꾸기",
     "문서가 바뀌면 지우고 넣기를 한 묶음으로",
     "옛 내용과 새 내용이 섞여요"
    ]
   ],
   "notes": [
    "①~③이 인덱싱과 검색의 전부예요. ④는 문서가 바뀌는 날에 필요해요."
   ]
  }
 },
 "flow": [
  [
   1,
   "벡터",
   "12 × 384",
   "e5 모델"
  ],
  [
   2,
   "넣기",
   "테이블 하나",
   "pgvector"
  ],
  [
   3,
   "검색",
   "가까운 3개",
   "ORDER BY 거리"
  ],
  [
   4,
   "바꾸기",
   "지우고 넣기",
   "한 묶음"
  ]
 ],
 "env": "Python 3.13.16, PostgreSQL 18.6, pgvector 0.8.7, psycopg 3.3.8, sentence-transformers 6.3.0, intfloat/multilingual-e5-small"
};
