# USGS 지진 API의 스냅샷을 그대로 돌려주는 작은 서버 (노트 빌드용).
# 노트는 빌드할 때마다 같은 값이 나와야 해서, 실제 USGS 대신 data/usgs/에 저장해 둔 실제 응답을 돌려줘요.
#   스냅샷 받기: python save_usgs.py   (data/usgs/index.json과 응답 파일들을 새로 만들어요)
#   collect_api.py를 직접 실행하면 이 서버를 쓰지 않고 실제 USGS에 요청해요.
import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlparse

SNAP = Path(__file__).resolve().parent / "data" / "usgs"


def key(path, query):
    """요청 하나를 가리키는 이름: 경로 + 조건(이름순). 조건 순서가 달라도 같은 요청으로 봐요."""
    return path + "?" + urlencode(sorted(parse_qsl(query, keep_blank_values=True)))


class Handler(BaseHTTPRequestHandler):
    index = {}

    def log_message(self, *args):
        pass

    def do_GET(self):
        url = urlparse(self.path)
        hit = self.index.get(key(url.path, url.query))
        if hit is None:                                  # 스냅샷에 없는 요청: save_usgs.py에 더해서 다시 받아요
            body, status, ctype = f"no snapshot for {key(url.path, url.query)}".encode(), 599, "text/plain"
        else:
            body, status, ctype = (SNAP / hit["file"]).read_bytes(), hit["status"], hit["content_type"]
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def start():
    """빈 포트에 띄우고 USGS 주소 대신 쓸 주소를 돌려줘요."""
    Handler.index = json.loads((SNAP / "index.json").read_text(encoding="utf-8"))
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_address[1]}/fdsnws/event/1"
