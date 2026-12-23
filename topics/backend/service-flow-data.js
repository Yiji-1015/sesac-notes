window.PAGE = {
 "code": [
  {
   "t": "import os",
   "s": 4
  },
  {
   "t": "import tempfile",
   "s": 1
  },
  {
   "t": "from fastapi import FastAPI, HTTPException",
   "s": 1
  },
  {
   "t": "from fastapi.responses import JSONResponse",
   "s": 3
  },
  {
   "t": "from fastapi.testclient import TestClient",
   "s": 1
  },
  {
   "t": "from pydantic import BaseModel, Field",
   "s": 1
  },
  {
   "t": "from sqlalchemy import ForeignKey, create_engine, func, select",
   "s": 1
  },
  {
   "t": "from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 한 함수에 다 넣기",
   "s": 1
  },
  {
   "t": "DB_URL = f\"sqlite:///{tempfile.mkdtemp()}/notes.db\"",
   "s": 1
  },
  {
   "t": "DB_URL = os.environ.get(\"NOTES_DB_URL\", DB_URL)",
   "s": 4
  },
  {
   "t": "engine = create_engine(DB_URL)",
   "s": 1
  },
  {
   "t": "Sessions = sessionmaker(engine)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class Base(DeclarativeBase):",
   "s": 1
  },
  {
   "t": "    pass",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class Note(Base):  # 노트",
   "s": 1
  },
  {
   "t": "    __tablename__ = \"notes\"",
   "s": 1
  },
  {
   "t": "    id: Mapped[int] = mapped_column(primary_key=True)",
   "s": 1
  },
  {
   "t": "    title: Mapped[str] = mapped_column(unique=True)",
   "s": 1
  },
  {
   "t": "    content: Mapped[str]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class Change(Base):  # 누가 언제 바꿨는지 따질 때 볼 기록",
   "s": 1
  },
  {
   "t": "    __tablename__ = \"changes\"",
   "s": 1
  },
  {
   "t": "    id: Mapped[int] = mapped_column(primary_key=True)",
   "s": 1
  },
  {
   "t": "    note_id: Mapped[int] = mapped_column(ForeignKey(\"notes.id\"))",
   "s": 1
  },
  {
   "t": "    action: Mapped[str]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "Base.metadata.create_all(engine)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class NoteIn(BaseModel):",
   "s": 1
  },
  {
   "t": "    title: str = Field(min_length=1, max_length=80)",
   "s": 1
  },
  {
   "t": "    content: str = Field(min_length=1)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "app = FastAPI()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "@app.post(\"/notes\", status_code=201)",
   "s": 1
  },
  {
   "t": "def post_note(body: NoteIn):",
   "s": 1
  },
  {
   "t": "    with Sessions() as db:",
   "s": 1
  },
  {
   "t": "        if db.scalar(select(Note).where(Note.title == body.title)):",
   "s": 1
  },
  {
   "t": "            raise HTTPException(409, \"같은 제목이 이미 있어요.\")",
   "s": 1
  },
  {
   "t": "        note = Note(title=body.title, content=body.content)",
   "s": 1
  },
  {
   "t": "        db.add(note)",
   "s": 1
  },
  {
   "t": "        db.commit()  # 저장해야 note.id가 정해져요",
   "s": 1
  },
  {
   "t": "        db.add(Change(note_id=note.id, action=\"등록\"))",
   "s": 1
  },
  {
   "t": "        db.commit()",
   "s": 1
  },
  {
   "t": "        return {\"id\": note.id}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def counts():  # DB에 정말 들어 있는 수",
   "s": 1
  },
  {
   "t": "    with Sessions() as db:",
   "s": 1
  },
  {
   "t": "        return {\"노트\": db.scalar(select(func.count(Note.id))), \"기록\": db.scalar(select(func.count(Change.id)))}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "client = TestClient(app)",
   "s": 1
  },
  {
   "t": "first = client.post(\"/notes\", json={\"title\": \"환경 준비\", \"content\": \"가상환경을 만들어요.\"})",
   "s": 1
  },
  {
   "t": "after_first = counts()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 함께 저장하거나, 함께 취소하기",
   "s": 2
  },
  {
   "t": "class TitleTaken(Exception):",
   "s": 2
  },
  {
   "t": "    pass",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def add_note(db, title, content):  # 노트를 등록하는 업무. commit은 하지 않아요",
   "s": 2
  },
  {
   "t": "    if db.scalar(select(Note).where(Note.title == title)):",
   "s": 2
  },
  {
   "t": "        raise TitleTaken(title)",
   "s": 2
  },
  {
   "t": "    note = Note(title=title, content=content)",
   "s": 2
  },
  {
   "t": "    db.add(note)",
   "s": 2
  },
  {
   "t": "    db.flush()  # DB에 보내 id만 받아요. 아직 확정은 아니에요",
   "s": 2
  },
  {
   "t": "    db.add(Change(note_id=note.id, action=\"등록\"))",
   "s": 2
  },
  {
   "t": "    return {\"id\": note.id}",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "with Sessions.begin() as db:  # 블록이 끝나면 한꺼번에 확정, 오류가 나면 모두 취소",
   "s": 2
  },
  {
   "t": "    second = add_note(db, \"서버 실행\", \"uvicorn으로 켜요.\")",
   "s": 2
  },
  {
   "t": "after_second = counts()",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 업무와 HTTP를 나누기",
   "s": 3
  },
  {
   "t": "app = FastAPI()",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "@app.post(\"/notes\", status_code=201)",
   "s": 3
  },
  {
   "t": "def post_note(body: NoteIn):",
   "s": 3
  },
  {
   "t": "    with Sessions.begin() as db:",
   "s": 3
  },
  {
   "t": "        return add_note(db, body.title, body.content)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "@app.exception_handler(TitleTaken)",
   "s": 3
  },
  {
   "t": "def title_taken(request, exc):  # 업무 오류를 HTTP 번호로 바꾸는 곳",
   "s": 3
  },
  {
   "t": "    return JSONResponse({\"detail\": f\"같은 제목이 이미 있어요: {exc}\"}, status_code=409)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "def import_notes(rows):  # 같은 업무를 HTTP 없이. 여러 개를 한 묶음으로",
   "s": 3
  },
  {
   "t": "    with Sessions.begin() as db:",
   "s": 3
  },
  {
   "t": "        for title, content in rows:",
   "s": 3
  },
  {
   "t": "            add_note(db, title, content)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "client = TestClient(app)",
   "s": 3
  },
  {
   "t": "again = client.post(\"/notes\", json={\"title\": \"환경 준비\", \"content\": \"또 등록해요.\"})",
   "s": 3
  },
  {
   "t": "ROWS = [(\"질문 작성\", \"오류 글을 함께 적어요.\"), (\"파일 보관\", \"개인 폴더에 둬요.\"), (\"환경 준비\", \"이미 있는 제목이에요.\")]",
   "s": 3
  },
  {
   "t": "try:",
   "s": 3
  },
  {
   "t": "    import_notes(ROWS)",
   "s": 3
  },
  {
   "t": "except TitleTaken as e:",
   "s": 3
  },
  {
   "t": "    import_error = str(e)",
   "s": 3
  },
  {
   "t": "after_import = counts()",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 설정은 밖에서 받기",
   "s": 4
  },
  {
   "t": "used_db = engine.url.database  # 지금 어느 DB를 쓰고 있나",
   "s": 4
  }
 ],
 "names": {
  "1": "한 함수에 다 넣기",
  "2": "함께 저장하거나, 함께 취소하기",
  "3": "업무와 HTTP를 나누기",
  "4": "설정은 밖에서 받기"
 },
 "range": [
  1,
  4
 ],
 "outs": {
  "s1": {
   "title": "① 노트 하나 등록",
   "lines": [
    [
     "POST /notes → 201 {\"id\": 1}",
     1
    ],
    [
     "DB에 들어 있는 것 → 노트 1, 기록 1",
     2,
     "newf"
    ]
   ],
   "notes": [
    "201은 \"만들었어요\"예요.",
    "응답만 믿지 않고 DB를 직접 세어 봤어요. 노트와 변경 기록이 짝이 맞아요. 여기까지는 아무 문제가 없어요."
   ]
  },
  "b2": {
   "title": "①에서 기록을 저장하다가 오류가 나면",
   "lines": [
    [
     "POST /notes → 500",
     1,
     "bad"
    ],
    [
     "그런데 DB에 늘어난 것 → 노트 1, 기록 0",
     2,
     "bad"
    ],
    [
     "그래서 다시 보내면 → 409 같은 제목이 이미 있어요.",
     3,
     "bad"
    ]
   ],
   "notes": [
    "사용자는 등록에 실패했다고 봐요.",
    "노트는 이미 저장됐어요. 기록만 없어요.",
    "실패했다고 해서 다시 했더니 이미 있대요. 사용자로서는 어쩔 수가 없어요."
   ]
  },
  "s2": {
   "title": "② 같은 자리에서 똑같이 오류를 냈을 때 DB에 남은 것",
   "cols": [
    "",
    "노트",
    "기록"
   ],
   "rows": [
    [
     "① <code>commit</code> 두 번",
     "<span class=\"bad\">1개 남음</span>",
     0
    ],
    [
     "② 한 묶음",
     0,
     0
    ]
   ],
   "notes": [
    "노트를 DB에 보낸 뒤에 오류가 났는데도 노트까지 취소됐어요. 아직 확정하지 않았기 때문이에요.",
    "아무것도 남지 않았으니 다시 보내면 처음부터 제대로 돼요."
   ]
  },
  "b3": {
   "title": "①의 post_note로 노트 3개를 한꺼번에 넣으면 (셋째 제목이 이미 있음)",
   "lines": [
    [
     "HTTPException: 409",
     1,
     "bad"
    ],
    [
     "DB에 늘어난 것 → 노트 2, 기록 2",
     2,
     "bad"
    ]
   ],
   "notes": [
    "웹 요청이 아닌데 HTTP 오류가 튀어나왔어요.",
    "앞의 둘은 이미 저장됐어요. 제목을 고쳐서 다시 돌리면 이번에는 첫째부터 중복이라고 멈춰요."
   ]
  },
  "s3": {
   "title": "③ 업무 함수 하나를 두 곳에서",
   "cols": [
    "부르는 쪽",
    "한 묶음의 크기",
    "제목이 겹치면",
    "DB에 늘어난 것"
   ],
   "rows": [
    [
     "<code>POST /notes</code>",
     "노트 1개",
     "409 <code>{&quot;detail&quot;: &quot;같은 제목이 이미 있어요: 환경 준비&quot;}</code>",
     "없음"
    ],
    [
     "<code>import_notes</code>",
     "노트 3개",
     "<code>TitleTaken(환경 준비)</code>",
     "없음. 앞의 둘도 함께 취소"
    ]
   ],
   "notes": [
    "어디까지 한 묶음인지는 부르는 쪽이 정해요. 그래서 <code>add_note</code> 안에서는 확정(commit)하지 않아요.",
    "같은 오류도 웹에서는 409로, 스크립트에서는 파이썬 예외로 받아요."
   ]
  },
  "s4": {
   "title": "④ 환경 변수 NOTES_DB_URL에 test.db를 적고 실행하면",
   "cols": [
    "",
    "실제로 쓴 DB"
   ],
   "rows": [
    [
     "③까지의 코드",
     "<span class=\"bad\">notes.db</span> (환경 변수를 안 봐요)"
    ],
    [
     "④의 코드",
     "<b>test.db</b>"
    ],
    [
     "④의 코드, 환경 변수 없이",
     "notes.db"
    ]
   ],
   "notes": [
    "③까지는 주소가 코드에 박혀 있어서, 시험 삼아 돌려도 늘 같은 DB에 써요. 그게 진짜 DB였다면 시험용 노트가 섞였을 거예요.",
    "코드를 한 글자도 고치지 않고 실행할 때 정한 DB로 바뀌었어요."
   ]
  },
  "final": {
   "title": "떼어 낸 것과 이유",
   "cols": [
    "단계",
    "떼어 낸 것",
    "그대로 두면"
   ],
   "rows": [
    [
     "<b>① 한 함수에 다 넣기</b>",
     "없음. 돌아가는 API",
     "작을 때는 이걸로 충분해요"
    ],
    [
     "② 함께 저장하기",
     "언제 확정(commit)하나",
     "실패했다면서 반만 저장돼요"
    ],
    [
     "③ 업무와 HTTP",
     "노트 등록 규칙",
     "웹 말고 다른 곳에서 못 써요"
    ],
    [
     "④ 설정",
     "DB 주소",
     "시험이 진짜 DB에 써요"
    ]
   ],
   "notes": [
    "나누는 것 자체가 목적이 아니에요. 사고가 날 자리에서만 떼어 내요."
   ]
  }
 },
 "flow": [
  [
   1,
   "시작",
   "한 함수에 다 넣기",
   "POST /notes"
  ],
  [
   2,
   "함께 저장",
   "트랜잭션",
   "모두 아니면 전무"
  ],
  [
   3,
   "업무와 HTTP",
   "add_note",
   "두 곳에서 사용"
  ],
  [
   4,
   "설정",
   "환경 변수",
   "DB 주소"
  ]
 ],
 "env": "Python 3.13.16, fastapi 0.141.1, SQLAlchemy 2.1.8, pydantic 2.13.4, httpx 0.28.1, SQLite (임시 파일)"
};
