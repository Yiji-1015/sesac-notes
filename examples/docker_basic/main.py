"""메모를 파일에 적는 작은 API."""
import platform
from pathlib import Path

from fastapi import FastAPI

app = FastAPI()
FILE = Path("memos.txt")


@app.get("/")
def show():
    memos = FILE.read_text(encoding="utf-8").splitlines() if FILE.exists() else []
    return {"os": platform.system(), "python": platform.python_version(), "memos": memos}


@app.post("/memos")
def add(text: str):
    with FILE.open("a", encoding="utf-8") as f:
        f.write(text + "\n")
    return show()
