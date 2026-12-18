# 연습용 가짜 웹사이트: 가람 도서관(가상의 도서관) 누리집. 이 PC 안(127.0.0.1)에서만 열려요.
#   /robots.txt          자동 수집 규칙 (/admin/ 금지, 요청 간격 1초)
#   /                    첫 화면. 공지 목록, 소개, 관리자 통계, 바깥 사이트로 가는 링크
#   /notices?page=1, 2   공지 목록 (한 쪽에 3개, 다음 쪽 링크는 상대 주소)
#   /notices/101~105     공지 상세. 104번은 날짜(<time>)가 없어요
#   /about, /admin/stats 소개, 관리자 통계(수집 금지 경로)
#   /board               게시판. 목록은 JavaScript가 /api/board.json 을 받아 그려요(처음 HTML에는 비어 있음)
import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

NOTICES = [
    (101, "겨울방학 운영 시간 안내", "2026-12-15", "겨울방학 동안 열람실은 오후 6시에 닫습니다."),
    (102, "12월 독서 모임 모집", "2026-12-10", "12월 독서 모임 참가자를 20명 모집합니다."),
    (103, "승강기 점검 안내", "2026-12-08", "12월 둘째 주에는 승강기를 점검합니다."),
    (104, "희망 도서 신청 방법 변경", None, "희망 도서는 홈페이지에서만 신청할 수 있습니다."),
    (105, "노트북 대여 시작", "2026-12-01", "2층 일반 자료실에서 노트북을 빌릴 수 있습니다."),
]
PER_PAGE = 3


def page(title, body):
    return f"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>{title} | 가람 도서관</title></head>
<body><header><a href="/">가람 도서관</a></header>
<main>{body}</main></body></html>"""


class Handler(BaseHTTPRequestHandler):
    hits = []

    def log_message(self, *args):
        pass

    def send(self, status, text, ctype="text/html; charset=utf-8"):
        body = text.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        url = urlparse(self.path)
        Handler.hits.append(url.path + (f"?{url.query}" if url.query else ""))
        if url.path == "/robots.txt":
            return self.send(200, "User-agent: *\nDisallow: /admin/\nCrawl-delay: 1\n", "text/plain; charset=utf-8")
        if url.path == "/":
            return self.send(200, page("첫 화면", """<h1>가람 도서관</h1>
<nav><a href="/notices?page=1">공지사항</a> <a href="/about">소개</a> <a href="/board">게시판</a>
<a href="/admin/stats">관리자 통계</a> <a href="https://example.org/partner">협력 기관</a></nav>"""))
        if url.path == "/notices":
            n = int(parse_qs(url.query).get("page", ["1"])[0])
            rows = NOTICES[(n - 1) * PER_PAGE: n * PER_PAGE]
            items = "\n".join(f'  <li class="notice"><a href="/notices/{i}">{t}</a> <span class="date">{d or ""}</span></li>' for i, t, d, _ in rows)
            more = f'<a class="next" href="?page={n + 1}">다음 쪽</a>' if n * PER_PAGE < len(NOTICES) else ""
            return self.send(200, page("공지사항", f'<h1>공지사항</h1>\n<ul class="notice-list">\n{items}\n</ul>\n{more}'))
        if url.path.startswith("/notices/"):
            nid = int(url.path.rsplit("/", 1)[1])
            hit = [x for x in NOTICES if x[0] == nid]
            if not hit:
                return self.send(404, page("없음", "<h1>찾는 쪽이 없습니다</h1>"))
            i, t, d, b = hit[0]
            when = f'<time datetime="{d}">{d}</time>' if d else ""
            return self.send(200, page(t, f'<article><h1 class="title">{t}</h1>{when}<div class="body"><p>{b}</p></div></article>\n<a href="../notices?page=1">목록으로</a>'))
        if url.path == "/about":
            return self.send(200, page("소개", "<h1>도서관 소개</h1><p>가람 도서관은 가상의 도서관입니다.</p>"))
        if url.path == "/admin/stats":
            return self.send(200, page("관리자", "<h1>관리자 통계</h1>"))
        if url.path == "/board":
            return self.send(200, page("게시판", """<h1>게시판</h1>
<ul id="posts"></ul>
<script>
fetch("/api/board.json").then(r => r.json()).then(rows => {
  document.getElementById("posts").innerHTML = rows.map(p => `<li>${p.title}</li>`).join("");
});
</script>"""))
        if url.path == "/api/board.json":
            rows = [{"id": 1, "title": "열람실 의자가 삐걱거려요"}, {"id": 2, "title": "주말에도 문을 열어 주세요"}]
            return self.send(200, json.dumps(rows, ensure_ascii=False), "application/json; charset=utf-8")
        return self.send(404, page("없음", "<h1>찾는 쪽이 없습니다</h1>"))


def start():
    """빈 포트에 사이트를 띄우고 주소를 돌려줘요. 방문 기록(hits)은 새로 시작해요."""
    Handler.hits = []
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_address[1]}", server
