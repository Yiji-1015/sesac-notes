# 연습용 가짜 API 서버: 가람 도서관(가상의 도서관) 열람실 이용 기록.
# 이 PC 안(127.0.0.1)에서만 열리고, 실제 공개 API에서 일어나는 상황을 날짜별로 재현해요.
#   GET /v1/visits?date=2026-12-17&limit=5&offset=0&order=visit_id   정상 (전체 23건, room으로 거르기)
#   date=2026-12-25  휴관: 204 No Content
#   date=2026-12-20  점검 중: 200인데 본문이 HTML 안내문
#   date=2026-12-18  첫 요청은 503(일시 장애), 다음부터 정상
#   date=2026-12-21  첫 요청은 429(요청이 많음, Retry-After: 1), 다음부터 정상
#   date=2026-12-19  응답이 1.5초 늦게 와요
#   GET /v1/members  X-Api-Key 헤더가 맞아야 200, 아니면 401
#   그 밖의 경로      404
import json
import os
import random
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse


def make_visits(date, n=23):
    rng = random.Random(date)
    rows = []
    for i in range(1, n + 1):
        h, m = 9 + rng.randrange(10), rng.randrange(60)
        stay = rng.randrange(20, 240)
        left = None if rng.random() < 0.15 else f"{date}T{min(h + (m + stay) // 60, 22):02d}:{(m + stay) % 60:02d}:00+09:00"
        rows.append({"visit_id": f"V-{date[5:7]}{date[8:]}-{i:03d}", "room": rng.choice(["제1열람실", "제2열람실"]),
                     "seat": f"{rng.choice('ABC')}-{rng.randrange(1, 40):02d}", "entered_at": f"{date}T{h:02d}:{m:02d}:00+09:00",
                     "left_at": left})
    return rows


class Handler(BaseHTTPRequestHandler):
    calls = {}
    lock = threading.Lock()

    def log_message(self, *args):
        pass

    def send(self, status, body=b"", ctype="application/json; charset=utf-8", headers=None):
        self.send_response(status)
        if body:
            self.send_header("Content-Type", ctype)
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        url = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(url.query).items()}
        with self.lock:
            key = (url.path, q.get("date"))
            Handler.calls[key] = Handler.calls.get(key, 0) + 1
            nth = Handler.calls[key]
            total_calls = sum(Handler.calls.values())
        if url.path == "/v1/members":
            if self.headers.get("X-Api-Key") != os.environ.get("GARAM_API_KEY"):
                return self.send(401, json.dumps({"error": "invalid api key"}).encode())
            return self.send(200, json.dumps({"members": [{"member_id": "00123", "since": "2024-03-02"}]}).encode())
        if url.path != "/v1/visits":
            return self.send(404, json.dumps({"error": "not found"}).encode())
        date = q.get("date", "")
        if date == "2026-12-25":
            return self.send(204)
        if date == "2026-12-20":
            return self.send(200, "<html><body><h1>시스템 점검 중입니다</h1></body></html>".encode(), "text/html; charset=utf-8")
        if date == "2026-12-18" and nth == 1:
            return self.send(503, json.dumps({"error": "temporarily unavailable"}).encode())
        if date == "2026-12-21" and nth == 1:
            return self.send(429, json.dumps({"error": "too many requests"}).encode(), headers={"Retry-After": "1"})
        if date == "2026-12-19":
            time.sleep(1.5)
        rows = make_visits(date)
        if q.get("room"):
            rows = [r for r in rows if r["room"] == q["room"]]
        if q.get("order") == "visit_id":
            rows.sort(key=lambda r: r["visit_id"])
        else:                                           # 정렬을 정하지 않으면 요청마다 순서가 달라질 수 있어요
            random.Random(total_calls).shuffle(rows)
        limit, offset = int(q.get("limit", 100)), int(q.get("offset", 0))
        body = {"date": date, "total": len(rows), "limit": limit, "offset": offset, "items": rows[offset:offset + limit]}
        self.send(200, json.dumps(body, ensure_ascii=False).encode())


class QuietServer(ThreadingHTTPServer):
    def handle_error(self, request, client_address):
        pass                                            # 클라이언트가 먼저 끊은 연결(Timeout)은 조용히 넘겨요


def start():
    """빈 포트에 서버를 띄우고 주소를 돌려줘요. 요청 횟수 기록은 새로 시작해요."""
    Handler.calls = {}
    server = QuietServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_address[1]}", server
