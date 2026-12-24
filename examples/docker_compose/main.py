"""메모를 PostgreSQL에 적는 작은 API."""
import os

import psycopg
from fastapi import FastAPI

app = FastAPI()
conn = psycopg.connect(os.environ["DATABASE_URL"], autocommit=True)
conn.execute("CREATE TABLE IF NOT EXISTS memos (id serial PRIMARY KEY, body text NOT NULL)")


@app.get("/memos")
def show():
    return [body for (body,) in conn.execute("SELECT body FROM memos ORDER BY id")]


@app.post("/memos")
def add(text: str):
    conn.execute("INSERT INTO memos (body) VALUES (%s)", [text])
    return show()
