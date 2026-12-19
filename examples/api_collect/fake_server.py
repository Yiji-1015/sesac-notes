# 연습 서버: 실제 공개 API에서 가끔 일어나지만 마음대로 일으킬 수 없는 실패를 일부러 내요.
# 이 PC 안(127.0.0.1)에서만 열려요.
#   GET /maintenance   200인데 본문이 HTML 점검 안내문 (점검 화면, 로그인 페이지, 프록시 오류 페이지)
#   GET /unavailable   첫 요청은 503(서버 일시 장애), 다음부터 200
#   GET /busy          첫 요청은 429(요청이 너무 많음, Retry-After: 1), 다음부터 200
#   GET /slow          1.5초 뒤에 200 (느린 서버, 끊긴 네트워크)
#   그 밖의 경로        404
import json
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

OK = json.dumps({"type": "FeatureCollection", "features": []}).encode()


class Handler(BaseHTTPRequestHandler):
    calls = {}
    lock = threading.Lock()

    def log_message(self, *args):
        pass

    def send(self, status, body, ctype="application/json; charset=utf-8", headers=None):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        with self.lock:
            Handler.calls[path] = Handler.calls.get(path, 0) + 1
            nth = Handler.calls[path]
        if path == "/maintenance":
            return self.send(200, "<html><body><h1>시스템 점검 중입니다</h1></body></html>".encode(), "text/html; charset=utf-8")
        if path == "/unavailable":
            return self.send(503, b'{"error": "temporarily unavailable"}') if nth == 1 else self.send(200, OK)
        if path == "/busy":
            return self.send(429, b'{"error": "too many requests"}', headers={"Retry-After": "1"}) if nth == 1 else self.send(200, OK)
        if path == "/slow":
            time.sleep(1.5)
            return self.send(200, OK)
        return self.send(404, b'{"error": "not found"}')


class QuietServer(ThreadingHTTPServer):
    def handle_error(self, request, client_address):
        pass                                            # 클라이언트가 먼저 끊은 연결(Timeout)은 조용히 넘겨요


def start():
    """빈 포트에 서버를 띄우고 주소를 돌려줘요. 요청 횟수 기록은 새로 시작해요."""
    Handler.calls = {}
    server = QuietServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_address[1]}", server
