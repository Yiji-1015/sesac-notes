# 서비스 코드 나누기: 한 함수에 다 넣은 노트 등록 API에서 시작해, 사고가 날 때마다 하나씩 떼어 내요. 이 파일 하나로 실행돼요.
# 노트의 단계 번호가 이 파일의 번호 주석과 1:1로 맞아요.
# DB는 설치가 필요 없는 SQLite 파일이에요. 실행할 때마다 임시 폴더에 새로 만들어요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

import os                                                        #@4
import tempfile                                                  #@1
from fastapi import FastAPI, HTTPException                       #@1
from fastapi.responses import JSONResponse                       #@3
from fastapi.testclient import TestClient                        #@1
from pydantic import BaseModel, Field                            #@1
from sqlalchemy import ForeignKey, create_engine, func, select   #@1
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker   #@1

# ① 한 함수에 다 넣기
DB_URL = f"sqlite:///{tempfile.mkdtemp()}/notes.db"
DB_URL = os.environ.get("NOTES_DB_URL", DB_URL)                  #@4
engine = create_engine(DB_URL)
Sessions = sessionmaker(engine)

class Base(DeclarativeBase):
    pass

class Note(Base):                                                # 노트
    __tablename__ = "notes"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(unique=True)
    content: Mapped[str]

class Change(Base):                                              # 누가 언제 바꿨는지 따질 때 볼 기록
    __tablename__ = "changes"
    id: Mapped[int] = mapped_column(primary_key=True)
    note_id: Mapped[int] = mapped_column(ForeignKey("notes.id"))
    action: Mapped[str]

Base.metadata.create_all(engine)

class NoteIn(BaseModel):
    title: str = Field(min_length=1, max_length=80)
    content: str = Field(min_length=1)

app = FastAPI()

@app.post("/notes", status_code=201)
def post_note(body: NoteIn):
    with Sessions() as db:
        if db.scalar(select(Note).where(Note.title == body.title)):
            raise HTTPException(409, "같은 제목이 이미 있어요.")
        note = Note(title=body.title, content=body.content)
        db.add(note)
        db.commit()                                              # 저장해야 note.id가 정해져요
        db.add(Change(note_id=note.id, action="등록"))
        db.commit()
        return {"id": note.id}

def counts():                                                    # DB에 정말 들어 있는 수
    with Sessions() as db:
        return {"노트": db.scalar(select(func.count(Note.id))), "기록": db.scalar(select(func.count(Change.id)))}

client = TestClient(app)
first = client.post("/notes", json={"title": "환경 준비", "content": "가상환경을 만들어요."})
after_first = counts()

# ② 함께 저장하거나, 함께 취소하기
class TitleTaken(Exception):
    pass

def add_note(db, title, content):                                # 노트를 등록하는 업무. commit은 하지 않아요
    if db.scalar(select(Note).where(Note.title == title)):
        raise TitleTaken(title)
    note = Note(title=title, content=content)
    db.add(note)
    db.flush()                                                   # DB에 보내 id만 받아요. 아직 확정은 아니에요
    db.add(Change(note_id=note.id, action="등록"))
    return {"id": note.id}

with Sessions.begin() as db:                                     # 블록이 끝나면 한꺼번에 확정, 오류가 나면 모두 취소
    second = add_note(db, "서버 실행", "uvicorn으로 켜요.")
after_second = counts()

# ③ 업무와 HTTP를 나누기
app = FastAPI()

@app.post("/notes", status_code=201)
def post_note(body: NoteIn):
    with Sessions.begin() as db:
        return add_note(db, body.title, body.content)

@app.exception_handler(TitleTaken)
def title_taken(request, exc):                                   # 업무 오류를 HTTP 번호로 바꾸는 곳
    return JSONResponse({"detail": f"같은 제목이 이미 있어요: {exc}"}, status_code=409)

def import_notes(rows):                                          # 같은 업무를 HTTP 없이. 여러 개를 한 묶음으로
    with Sessions.begin() as db:
        for title, content in rows:
            add_note(db, title, content)

client = TestClient(app)
again = client.post("/notes", json={"title": "환경 준비", "content": "또 등록해요."})
ROWS = [("질문 작성", "오류 글을 함께 적어요."), ("파일 보관", "개인 폴더에 둬요."), ("환경 준비", "이미 있는 제목이에요.")]
try:
    import_notes(ROWS)
except TitleTaken as e:
    import_error = str(e)
after_import = counts()

# ④ 설정은 밖에서 받기
used_db = engine.url.database                                    # 지금 어느 DB를 쓰고 있나
