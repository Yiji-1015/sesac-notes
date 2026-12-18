# 웹페이지에서 필요한 값을 꺼내고(Scraping), 링크를 따라 쪽을 찾아가는(Crawling) 코드.
# 노트 '웹 수집'의 단계 번호(①~⑥)가 이 파일의 번호 주석과 1:1로 맞아요.
# 상대 사이트: 같은 폴더의 fake_site.py. 가람 도서관(가상의 도서관) 누리집을 이 PC 안에 띄워요.
# 실행: python scrape.py  →  out/raw/ 에 받은 HTML, out/notices.json 에 꺼낸 값
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                         #@1
from collections import deque                                    #@5
from urllib.parse import urljoin, urlparse                       #@4
from urllib.robotparser import RobotFileParser                   #@1
import json                                                      #@5
import re                                                        #@6
import sys                                                       #@1
import time                                                      #@5
import requests                                                  #@1
from bs4 import BeautifulSoup                                    #@3

HERE = Path(__file__).resolve().parent                           #@1
sys.path.insert(0, str(HERE))                                    #@1
import fake_site                                                 #@1
SITE, _server = fake_site.start()                                #@1
AGENT = "GaramNoteBot/1.0"                                       #@1

# ① 수집 규칙 먼저 읽기
robots = RobotFileParser(SITE + "/robots.txt")
robots.read()
allowed = {p: robots.can_fetch(AGENT, SITE + p) for p in ["/notices?page=1", "/admin/stats"]}
delay = robots.crawl_delay(AGENT) or 1                           # 규칙에 없으면 1초 (예시 설정)

# ② HTML을 받아 그대로 저장하기
def fetch(url):
    r = requests.get(url, headers={"User-Agent": AGENT}, timeout=(3, 5))
    r.raise_for_status()
    return r

list_url = SITE + "/notices?page=1"
resp = fetch(list_url)
raw = HERE / "out" / "raw" / "notices_page1.html"
raw.parent.mkdir(parents=True, exist_ok=True)
raw.write_bytes(resp.content)

# ③ CSS Selector로 값 꺼내기
soup = BeautifulSoup(resp.content, "html.parser")
rows = []
for li in soup.select("ul.notice-list li.notice"):
    a = li.select_one("a")
    rows.append({"title": a.get_text(strip=True), "href": a["href"],
                 "date": li.select_one("span.date").get_text(strip=True) or None})
missing = soup.select_one("table.notice-table")                  # 없는 요소는 None

# ④ 상대 주소를 절대 주소로
next_link = soup.select_one("a.next")["href"]
next_url = urljoin(list_url, next_link)
detail_urls = [urljoin(list_url, r["href"]) for r in rows]

# ⑤ 링크를 따라 찾아가기 (Crawling)
def crawl(seed, max_pages=12):
    queue, seen, pages, skipped = deque([seed]), {seed}, {}, []
    while queue and len(pages) < max_pages:
        url = queue.popleft()
        if not robots.can_fetch(AGENT, url):
            skipped.append(url)
            continue
        time.sleep(delay)                                        # 요청 사이 간격
        pages[url] = fetch(url).text
        for a in BeautifulSoup(pages[url], "html.parser").select("a[href]"):
            nxt = urljoin(url, a["href"]).split("#")[0]
            if urlparse(nxt).netloc != urlparse(seed).netloc:    # 바깥 사이트는 따라가지 않아요
                continue
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    return pages, skipped

pages, skipped = crawl(SITE + "/")
notices = []
for url, html in pages.items():
    if "/notices/" not in urlparse(url).path:
        continue
    page = BeautifulSoup(html, "html.parser")
    when = page.select_one("article time")
    notices.append({"url": url.replace(SITE, ""), "title": page.select_one("h1.title").get_text(strip=True),
                    "date": when["datetime"] if when else None,   # 날짜가 없는 공지도 있어요
                    "body": page.select_one("div.body").get_text(" ", strip=True)})
(HERE / "out" / "notices.json").write_text(json.dumps(notices, ensure_ascii=False, indent=2), encoding="utf-8")

# ⑥ 화면에는 보이는데 HTML에는 없을 때
board_html = fetch(SITE + "/board").text
in_html = BeautifulSoup(board_html, "html.parser").select("#posts li")   # 처음 HTML의 목록
data_url = re.search(r'fetch\("([^"]+)"\)', board_html).group(1)         # 화면을 그리는 데이터 주소
posts = fetch(urljoin(SITE + "/board", data_url)).json()

print(len(notices), "notices,", len(posts), "posts")
