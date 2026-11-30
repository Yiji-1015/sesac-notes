window.PAGE = {
 "steps": {
  "1": {
   "shape": [
    12,
    384
   ],
   "dtype": "float32",
   "norm": 1.0,
   "first": [
    0.023,
    -0.0551,
    -0.042,
    -0.0805,
    0.0755,
    -0.0433
   ],
   "embed_text": "대출과 반납\n한 사람은 한 번에 5권까지 빌릴 수 있습니다.\n대출 기간은 14일이며, 한 번 연장하면 7일이 늘어납니다.\n반납일을 넘기면 늦은 날수만큼 대출이 정지됩니다.",
   "model": "intfloat/multilingual-e5-small",
   "inputs": [
    "passage: 대출과 반납\n한 사람은 한 번에 5권까지 빌릴 수 있습니다.\n대출 기간은 14일이며, 한 번 연장하면 7일이 늘어납니다.\n반납일을 넘기면 늦은 날수만큼 대출이 정지됩니다.",
    "query: 대출 기간은 며칠인가요?"
   ],
   "q": "대출 기간은 며칠인가요?",
   "dist": [
    {
     "file": "guide.md",
     "heading": "대출과 반납",
     "where": "전체",
     "body": "한 사람은 한 번에 5권까지 빌릴 수 있습니다.",
     "cos": 0.891,
     "dist": 0.109
    },
    {
     "file": "guide.md",
     "heading": "열람실",
     "where": "전체",
     "body": "열람실은 평일 오전 9시부터 오후 10시까지 엽니다.",
     "cos": 0.791,
     "dist": 0.209
    },
    {
     "file": "guide.md",
     "heading": "분실과 훼손",
     "where": "전체",
     "body": "빌린 책을 잃어버리면 같은 책으로 갚거나 책값을 냅니다.",
     "cos": 0.748,
     "dist": 0.252
    },
    {
     "file": "guide.md",
     "heading": "분실과 훼손",
     "where": "전체",
     "body": "훼손 여부는 반납할 때 담당자가 직접 확인합니다.",
     "cos": 0.794,
     "dist": 0.206
    },
    {
     "file": "notice.txt",
     "heading": null,
     "where": "전체",
     "body": "겨울방학 운영 안내",
     "cos": 0.839,
     "dist": 0.161
    },
    {
     "file": "old_notice.txt",
     "heading": null,
     "where": "전체",
     "body": "시설 점검 안내",
     "cos": 0.787,
     "dist": 0.213
    },
    {
     "file": "hours.html",
     "heading": null,
     "where": "main",
     "body": "운영 시간",
     "cos": 0.791,
     "dist": 0.209
    },
    {
     "file": "rules.pdf",
     "heading": "제1조 회원 가입",
     "where": "1쪽",
     "body": "도서관 회원은 신분증을 확인한 뒤 가입할 수 있습니다.",
     "cos": 0.788,
     "dist": 0.212
    },
    {
     "file": "rules.pdf",
     "heading": "제2조 회원증",
     "where": "1쪽",
     "body": "회원증을 잃어버리면 안내 데스크에서 다시 발급합니다.",
     "cos": 0.753,
     "dist": 0.247
    },
    {
     "file": "rules.pdf",
     "heading": "제3조 회원 자격 정지",
     "where": "2쪽",
     "body": "연체가 30일을 넘으면 회원 자격이 정지됩니다.",
     "cos": 0.82,
     "dist": 0.18
    },
    {
     "file": "rules.pdf",
     "heading": "제4조 탈퇴",
     "where": "2쪽",
     "body": "탈퇴하려면 빌린 책을 모두 반납해야 합니다.",
     "cos": 0.762,
     "dist": 0.238
    },
    {
     "file": "scan.pdf",
     "heading": null,
     "where": "1쪽 (OCR)",
     "body": "자료실 배치 안내",
     "cos": 0.761,
     "dist": 0.239
    }
   ]
  },
  "2": {
   "cols": [
    [
     "chunks",
     "file",
     "text",
     "text"
    ],
    [
     "chunks",
     "version",
     "integer",
     "int4"
    ],
    [
     "chunks",
     "chunk_id",
     "text",
     "text"
    ],
    [
     "chunks",
     "location",
     "text",
     "text"
    ],
    [
     "chunks",
     "heading",
     "text",
     "text"
    ],
    [
     "chunks",
     "body",
     "text",
     "text"
    ],
    [
     "chunks",
     "embedding",
     "USER-DEFINED",
     "vector"
    ],
    [
     "documents",
     "file",
     "text",
     "text"
    ],
    [
     "documents",
     "published",
     "integer",
     "int4"
    ]
   ],
   "pg": "18.6",
   "pgvector": "0.8.7"
  },
  "3": {
   "chunks": 12,
   "docs": [
    [
     "guide.md",
     null
    ],
    [
     "hours.html",
     null
    ],
    [
     "notice.txt",
     null
    ],
    [
     "old_notice.txt",
     null
    ],
    [
     "rules.pdf",
     null
    ],
    [
     "scan.pdf",
     null
    ]
   ],
   "by_version": [
    [
     1,
     12
    ]
   ]
  },
  "4": {
   "docs": [
    [
     "guide.md",
     1
    ],
    [
     "hours.html",
     1
    ],
    [
     "notice.txt",
     1
    ],
    [
     "old_notice.txt",
     1
    ],
    [
     "rules.pdf",
     1
    ],
    [
     "scan.pdf",
     1
    ]
   ],
   "expected": {
    "guide.md": 4,
    "notice.txt": 1,
    "old_notice.txt": 1,
    "hours.html": 1,
    "rules.pdf": 4,
    "scan.pdf": 1
   }
  },
  "5": {
   "results": [
    {
     "q": "대출 기간은 며칠인가요?",
     "rows": [
      {
       "file": "guide.md",
       "location": "전체",
       "heading": "대출과 반납",
       "body": "한 사람은 한 번에 5권까지 빌릴 수 있습니다.\n대출 기간은 14일이며, 한 번 연장하면 7일이 늘어납니다.\n반납일을 넘기면 늦은 날수만큼 대출이 정지됩니다.",
       "distance": 0.109
      },
      {
       "file": "notice.txt",
       "location": "전체",
       "heading": null,
       "body": "겨울방학 운영 안내\n\n겨울방학 동안 열람실은 오후 6시에 닫습니다.\n도서관 휴관일은 매주 월요일입니다.\n방학 중에도 대출과 반납은 평소와 같습니다.",
       "distance": 0.161
      },
      {
       "file": "rules.pdf",
       "location": "2쪽",
       "heading": "제3조 회원 자격 정지",
       "body": "연체가 30일을 넘으면 회원 자격이 정지됩니다.\n정지는 책을 모두 반납한 날부터 풀립니다.\n빌린 책의 1/2 이상이 연체되면 새 대출이 막힙니다.",
       "distance": 0.18
      }
     ]
    },
    {
     "q": "회원증을 잃어버렸어요",
     "rows": [
      {
       "file": "rules.pdf",
       "location": "1쪽",
       "heading": "제2조 회원증",
       "body": "회원증을 잃어버리면 안내 데스크에서 다시 발급합니다.",
       "distance": 0.114
      },
      {
       "file": "rules.pdf",
       "location": "1쪽",
       "heading": "제1조 회원 가입",
       "body": "도서관 회원은 신분증을 확인한 뒤 가입할 수 있습니다.\n가입한 날부터 바로 책을 빌릴 수 있습니다.",
       "distance": 0.166
      },
      {
       "file": "rules.pdf",
       "location": "2쪽",
       "heading": "제3조 회원 자격 정지",
       "body": "연체가 30일을 넘으면 회원 자격이 정지됩니다.\n정지는 책을 모두 반납한 날부터 풀립니다.\n빌린 책의 1/2 이상이 연체되면 새 대출이 막힙니다.",
       "distance": 0.17
      }
     ]
    },
    {
     "q": "노트북을 쓸 수 있는 자리가 있나요?",
     "rows": [
      {
       "file": "scan.pdf",
       "location": "1쪽 (OCR)",
       "heading": null,
       "body": "자료실 배치 안내\n\n1층에는 어린이 자료실과 신문 코너가 있습니다.\n\n2층에는 일반 자료실과 복사기가 있습니다.\n\n3층 열람실은 노트북을 쓸 수 있는 자리가 따로 있습니다.",
       "distance": 0.147
      },
      {
       "file": "guide.md",
       "location": "전체",
       "heading": "열람실",
       "body": "열람실은 평일 오전 9시부터 오후 10시까지 엽니다.\n자리는 도착한 순서대로 앉을 수 있으며, 예약은 받지 않습니다.\n자리를 2시간 넘게 비우면 다른 이용자가 앉을 수 있습니다.",
       "distance": 0.192
      },
      {
       "file": "rules.pdf",
       "location": "1쪽",
       "heading": "제1조 회원 가입",
       "body": "도서관 회원은 신분증을 확인한 뒤 가입할 수 있습니다.\n가입한 날부터 바로 책을 빌릴 수 있습니다.",
       "distance": 0.195
      }
     ]
    }
   ],
   "printed": [
    "guide.md 전체 0.109 한 사람은 한 번에 5권까지 빌릴 수 있습니다.",
    "notice.txt 전체 0.161 겨울방학 운영 안내",
    "rules.pdf 2쪽 0.18 연체가 30일을 넘으면 회원 자격이 정지됩니다."
   ]
  }
 },
 "exp": {
  "noprefix": [
   {
    "heading": "대출과 반납",
    "file": "guide.md",
    "with": 0.891,
    "without": 0.896
   },
   {
    "heading": "열람실",
    "file": "guide.md",
    "with": 0.791,
    "without": 0.8
   },
   {
    "heading": "분실과 훼손",
    "file": "guide.md",
    "with": 0.748,
    "without": 0.764
   },
   {
    "heading": "분실과 훼손",
    "file": "guide.md",
    "with": 0.794,
    "without": 0.813
   },
   {
    "heading": null,
    "file": "notice.txt",
    "with": 0.839,
    "without": 0.85
   },
   {
    "heading": null,
    "file": "old_notice.txt",
    "with": 0.787,
    "without": 0.803
   },
   {
    "heading": null,
    "file": "hours.html",
    "with": 0.791,
    "without": 0.803
   },
   {
    "heading": "제1조 회원 가입",
    "file": "rules.pdf",
    "with": 0.788,
    "without": 0.803
   },
   {
    "heading": "제2조 회원증",
    "file": "rules.pdf",
    "with": 0.753,
    "without": 0.773
   },
   {
    "heading": "제3조 회원 자격 정지",
    "file": "rules.pdf",
    "with": 0.82,
    "without": 0.833
   },
   {
    "heading": "제4조 탈퇴",
    "file": "rules.pdf",
    "with": 0.762,
    "without": 0.782
   },
   {
    "heading": null,
    "file": "scan.pdf",
    "with": 0.761,
    "without": 0.777
   }
  ],
  "rerun": 12,
  "noconflict": {
   "type": "UniqueViolation",
   "msg": "중복된 키 값이 \"chunks_pkey\" 고유 제약 조건을 위반함",
   "detail": "(file, version, chunk_id)=(guide.md, 1, 068063fe6b85) 키가 이미 있습니다."
  },
  "weekend": {
   "q": "주말에도 열람실을 쓸 수 있나요?",
   "rows": [
    {
     "file": "guide.md",
     "location": "전체",
     "heading": "열람실",
     "body": "열람실은 평일 오전 9시부터 오후 10시까지 엽니다.\n자리는 도착한 순서대로 앉을 수 있으며, 예약은 받지 않습니다.\n자리를 2시간 넘게 비우면 다른 이용자가 앉을 수 있습니다.",
     "distance": 0.122
    },
    {
     "file": "notice.txt",
     "location": "전체",
     "heading": null,
     "body": "겨울방학 운영 안내\n\n겨울방학 동안 열람실은 오후 6시에 닫습니다.\n도서관 휴관일은 매주 월요일입니다.\n방학 중에도 대출과 반납은 평소와 같습니다.",
     "distance": 0.145
    },
    {
     "file": "hours.html",
     "location": "main",
     "heading": null,
     "body": "운영 시간\n\n가람 도서관은 아래 시간에 문을 엽니다.\n\n구분: 자료실, 평일: 09:00~22:00, 주말: 09:00~18:00\n구분: 열람실, 평일: 09:00~22:00, 주말: 휴실",
     "distance": 0.153
    },
    {
     "file": "scan.pdf",
     "location": "1쪽 (OCR)",
     "heading": null,
     "body": "자료실 배치 안내\n\n1층에는 어린이 자료실과 신문 코너가 있습니다.\n\n2층에는 일반 자료실과 복사기가 있습니다.\n\n3층 열람실은 노트북을 쓸 수 있는 자리가 따로 있습니다.",
     "distance": 0.16
    },
    {
     "file": "rules.pdf",
     "location": "1쪽",
     "heading": "제2조 회원증",
     "body": "회원증을 잃어버리면 안내 데스크에서 다시 발급합니다.",
     "distance": 0.195
    }
   ]
  },
  "v2": {
   "staged": [
    [
     "guide.md",
     1,
     4
    ],
    [
     "guide.md",
     2,
     4
    ],
    [
     "hours.html",
     1,
     1
    ],
    [
     "hours.html",
     2,
     1
    ],
    [
     "notice.txt",
     1,
     1
    ],
    [
     "notice.txt",
     2,
     1
    ],
    [
     "old_notice.txt",
     1,
     1
    ],
    [
     "old_notice.txt",
     2,
     1
    ],
    [
     "rules.pdf",
     1,
     4
    ],
    [
     "rules.pdf",
     2,
     4
    ],
    [
     "scan.pdf",
     1,
     1
    ],
    [
     "scan.pdf",
     2,
     1
    ]
   ],
   "after_stage": [
    {
     "file": "guide.md",
     "location": "전체",
     "heading": "대출과 반납",
     "body": "한 사람은 한 번에 5권까지 빌릴 수 있습니다.\n대출 기간은 14일이며, 한 번 연장하면 7일이 늘어납니다.\n반납일을 넘기면 늦은 날수만큼 대출이 정지됩니다.",
     "distance": 0.109
    },
    {
     "file": "notice.txt",
     "location": "전체",
     "heading": null,
     "body": "겨울방학 운영 안내\n\n겨울방학 동안 열람실은 오후 6시에 닫습니다.\n도서관 휴관일은 매주 월요일입니다.\n방학 중에도 대출과 반납은 평소와 같습니다.",
     "distance": 0.161
    },
    {
     "file": "rules.pdf",
     "location": "2쪽",
     "heading": "제3조 회원 자격 정지",
     "body": "연체가 30일을 넘으면 회원 자격이 정지됩니다.\n정지는 책을 모두 반납한 날부터 풀립니다.\n빌린 책의 1/2 이상이 연체되면 새 대출이 막힙니다.",
     "distance": 0.18
    }
   ],
   "after_publish": [
    {
     "file": "guide.md",
     "location": "전체",
     "heading": "대출과 반납",
     "body": "한 사람은 한 번에 5권까지 빌릴 수 있습니다.\n대출 기간은 21일이며, 한 번 연장하면 7일이 늘어납니다.\n반납일을 넘기면 늦은 날수만큼 대출이 정지됩니다.",
     "distance": 0.108
    },
    {
     "file": "notice.txt",
     "location": "전체",
     "heading": null,
     "body": "겨울방학 운영 안내\n\n겨울방학 동안 열람실은 오후 6시에 닫습니다.\n도서관 휴관일은 매주 월요일입니다.\n방학 중에도 대출과 반납은 평소와 같습니다.",
     "distance": 0.161
    },
    {
     "file": "rules.pdf",
     "location": "2쪽",
     "heading": "제3조 회원 자격 정지",
     "body": "연체가 30일을 넘으면 회원 자격이 정지됩니다.\n정지는 책을 모두 반납한 날부터 풀립니다.\n빌린 책의 1/2 이상이 연체되면 새 대출이 막힙니다.",
     "distance": 0.18
    }
   ],
   "docs": [
    [
     "guide.md",
     2
    ],
    [
     "hours.html",
     2
    ],
    [
     "notice.txt",
     2
    ],
    [
     "old_notice.txt",
     2
    ],
    [
     "rules.pdf",
     2
    ],
    [
     "scan.pdf",
     2
    ]
   ]
  },
  "fail": {
   "error": "guide.md: 4개 중 3개만 적재됨",
   "docs": [
    [
     "guide.md",
     1
    ],
    [
     "hours.html",
     1
    ],
    [
     "notice.txt",
     1
    ],
    [
     "old_notice.txt",
     1
    ],
    [
     "rules.pdf",
     1
    ],
    [
     "scan.pdf",
     1
    ]
   ],
   "after": [
    {
     "file": "guide.md",
     "location": "전체",
     "heading": "대출과 반납",
     "body": "한 사람은 한 번에 5권까지 빌릴 수 있습니다.\n대출 기간은 14일이며, 한 번 연장하면 7일이 늘어납니다.\n반납일을 넘기면 늦은 날수만큼 대출이 정지됩니다.",
     "distance": 0.109
    },
    {
     "file": "notice.txt",
     "location": "전체",
     "heading": null,
     "body": "겨울방학 운영 안내\n\n겨울방학 동안 열람실은 오후 6시에 닫습니다.\n도서관 휴관일은 매주 월요일입니다.\n방학 중에도 대출과 반납은 평소와 같습니다.",
     "distance": 0.161
    },
    {
     "file": "rules.pdf",
     "location": "2쪽",
     "heading": "제3조 회원 자격 정지",
     "body": "연체가 30일을 넘으면 회원 자격이 정지됩니다.\n정지는 책을 모두 반납한 날부터 풀립니다.\n빌린 책의 1/2 이상이 연체되면 새 대출이 막힙니다.",
     "distance": 0.18
    }
   ],
   "v2_rows": 11
  }
 },
 "why": {
  "mixed": [
   {
    "file": "guide.md",
    "version": 2,
    "body": "한 사람은 한 번에 5권까지 빌릴 수 있습니다.\n대출 기간은 21일이며, 한 번 연장하면 7일이 늘어납니다.\n반납일을 넘기면 늦은 날수만큼 대출이 정지됩니다.",
    "distance": 0.108
   },
   {
    "file": "guide.md",
    "version": 1,
    "body": "한 사람은 한 번에 5권까지 빌릴 수 있습니다.\n대출 기간은 14일이며, 한 번 연장하면 7일이 늘어납니다.\n반납일을 넘기면 늦은 날수만큼 대출이 정지됩니다.",
    "distance": 0.109
   },
   {
    "file": "notice.txt",
    "version": 1,
    "body": "겨울방학 운영 안내\n\n겨울방학 동안 열람실은 오후 6시에 닫습니다.\n도서관 휴관일은 매주 월요일입니다.\n방학 중에도 대출과 반납은 평소와 같습니다.",
    "distance": 0.161
   }
  ]
 },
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
   "t": "from collections import Counter",
   "s": 4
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
   "t": "HERE = Path(__file__).resolve().parent",
   "s": 1
  },
  {
   "t": "chunks = json.loads((HERE / \"out\" / \"chunks.json\").read_text(encoding=\"utf-8\"))",
   "s": 1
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
   "t": "MODEL = \"intfloat/multilingual-e5-small\"  # 조각의 토큰 한도를 잴 때 쓴 것과 같은 모델",
   "s": 1
  },
  {
   "t": "model = SentenceTransformer(MODEL)",
   "s": 1
  },
  {
   "t": "DIM = model.get_sentence_embedding_dimension()",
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
   "t": "def embed_text(c):",
   "s": 1
  },
  {
   "t": "    return f\"{c['heading'] or ''}\\n{c['body']}\".strip()  # 제목을 붙여 문맥을 더해요",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "vectors = embed([embed_text(c) for c in chunks], \"passage\")",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 테이블 만들기",
   "s": 2
  },
  {
   "t": "conn = psycopg.connect()  # 접속 정보는 환경 변수에서",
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
   "t": "conn.execute(\"\"\"",
   "s": 2
  },
  {
   "t": "    CREATE TABLE IF NOT EXISTS documents (",
   "s": 2
  },
  {
   "t": "        file      text PRIMARY KEY,",
   "s": 2
  },
  {
   "t": "        published int  -- 지금 검색에 보이는 판. 아직 없으면 NULL",
   "s": 2
  },
  {
   "t": "    )\"\"\")",
   "s": 2
  },
  {
   "t": "conn.execute(f\"\"\"",
   "s": 2
  },
  {
   "t": "    CREATE TABLE IF NOT EXISTS chunks (",
   "s": 2
  },
  {
   "t": "        file      text REFERENCES documents (file),",
   "s": 2
  },
  {
   "t": "        version   int,",
   "s": 2
  },
  {
   "t": "        chunk_id  text,",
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
   "t": "        embedding vector({DIM}),",
   "s": 2
  },
  {
   "t": "        PRIMARY KEY (file, version, chunk_id)",
   "s": 2
  },
  {
   "t": "    )\"\"\")",
   "s": 2
  },
  {
   "t": "conn.commit()",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 새 판 적재하기",
   "s": 3
  },
  {
   "t": "VERSION = 1  # 이번에 적재하는 판 번호",
   "s": 3
  },
  {
   "t": "with conn.transaction():",
   "s": 3
  },
  {
   "t": "    for f in sorted({c[\"file\"] for c in chunks}):",
   "s": 3
  },
  {
   "t": "        conn.execute(\"INSERT INTO documents (file) VALUES (%s) ON CONFLICT DO NOTHING\", (f,))",
   "s": 3
  },
  {
   "t": "    for c, v in zip(chunks, vectors):",
   "s": 3
  },
  {
   "t": "        conn.execute(\"INSERT INTO chunks VALUES (%s, %s, %s, %s, %s, %s, %s) ON CONFLICT DO NOTHING\",",
   "s": 3
  },
  {
   "t": "                     (c[\"file\"], VERSION, c[\"chunk_id\"], c[\"where\"], c[\"heading\"], c[\"body\"], v))",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 확인하고 공개하기",
   "s": 4
  },
  {
   "t": "expected = Counter(c[\"file\"] for c in chunks)",
   "s": 4
  },
  {
   "t": "with conn.transaction():",
   "s": 4
  },
  {
   "t": "    for f, n in expected.items():",
   "s": 4
  },
  {
   "t": "        got = conn.execute(\"SELECT count(*) FROM chunks WHERE file = %s AND version = %s\",",
   "s": 4
  },
  {
   "t": "                           (f, VERSION)).fetchone()[0]",
   "s": 4
  },
  {
   "t": "        if got != n:",
   "s": 4
  },
  {
   "t": "            raise RuntimeError(f\"{f}: {n}개 중 {got}개만 적재됨\")  # 하나라도 모자라면 전부 취소",
   "s": 4
  },
  {
   "t": "        conn.execute(\"UPDATE documents SET published = %s WHERE file = %s\", (VERSION, f))",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 검색하기",
   "s": 5
  },
  {
   "t": "def search(question, k=3):",
   "s": 5
  },
  {
   "t": "    return conn.execute(\"\"\"",
   "s": 5
  },
  {
   "t": "        SELECT c.file, c.location, c.heading, c.body, c.embedding <=> %s AS distance",
   "s": 5
  },
  {
   "t": "        FROM chunks c",
   "s": 5
  },
  {
   "t": "        JOIN documents d ON d.file = c.file AND d.published = c.version",
   "s": 5
  },
  {
   "t": "        ORDER BY distance",
   "s": 5
  },
  {
   "t": "        LIMIT %s\"\"\", (embed([question], \"query\")[0], k)).fetchall()",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "for row in search(\"대출 기간은 며칠인가요?\"):",
   "s": 5
  },
  {
   "t": "    print(row[0], row[1], round(row[4], 3), row[3].splitlines()[0])",
   "s": 5
  }
 ],
 "names": {
  "1": "벡터 만들기",
  "2": "테이블 만들기",
  "3": "새 판 적재하기",
  "4": "확인하고 공개하기",
  "5": "검색하기"
 },
 "range": [
  1,
  5
 ],
 "meta": {
  "python": "3.13.16",
  "psycopg": "3.3.8",
  "pgvector_py": "?",
  "sentence_transformers": "6.3.0"
 }
};
