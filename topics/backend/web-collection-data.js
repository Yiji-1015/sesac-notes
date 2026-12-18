window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "from collections import deque",
   "s": 5
  },
  {
   "t": "from urllib.parse import urljoin, urlparse",
   "s": 4
  },
  {
   "t": "from urllib.robotparser import RobotFileParser",
   "s": 1
  },
  {
   "t": "import json",
   "s": 5
  },
  {
   "t": "import re",
   "s": 6
  },
  {
   "t": "import sys",
   "s": 1
  },
  {
   "t": "import time",
   "s": 5
  },
  {
   "t": "import requests",
   "s": 1
  },
  {
   "t": "from bs4 import BeautifulSoup",
   "s": 3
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
   "t": "sys.path.insert(0, str(HERE))",
   "s": 1
  },
  {
   "t": "import fake_site",
   "s": 1
  },
  {
   "t": "SITE, _server = fake_site.start()",
   "s": 1
  },
  {
   "t": "AGENT = \"GaramNoteBot/1.0\"",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 수집 규칙 먼저 읽기",
   "s": 1
  },
  {
   "t": "robots = RobotFileParser(SITE + \"/robots.txt\")",
   "s": 1
  },
  {
   "t": "robots.read()",
   "s": 1
  },
  {
   "t": "allowed = {p: robots.can_fetch(AGENT, SITE + p) for p in [\"/notices?page=1\", \"/admin/stats\"]}",
   "s": 1
  },
  {
   "t": "delay = robots.crawl_delay(AGENT) or 1  # 규칙에 없으면 1초 (예시 설정)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② HTML을 받아 그대로 저장하기",
   "s": 2
  },
  {
   "t": "def fetch(url):",
   "s": 2
  },
  {
   "t": "    r = requests.get(url, headers={\"User-Agent\": AGENT}, timeout=(3, 5))",
   "s": 2
  },
  {
   "t": "    r.raise_for_status()",
   "s": 2
  },
  {
   "t": "    return r",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "list_url = SITE + \"/notices?page=1\"",
   "s": 2
  },
  {
   "t": "resp = fetch(list_url)",
   "s": 2
  },
  {
   "t": "raw = HERE / \"out\" / \"raw\" / \"notices_page1.html\"",
   "s": 2
  },
  {
   "t": "raw.parent.mkdir(parents=True, exist_ok=True)",
   "s": 2
  },
  {
   "t": "raw.write_bytes(resp.content)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ CSS Selector로 값 꺼내기",
   "s": 3
  },
  {
   "t": "soup = BeautifulSoup(resp.content, \"html.parser\")",
   "s": 3
  },
  {
   "t": "rows = []",
   "s": 3
  },
  {
   "t": "for li in soup.select(\"ul.notice-list li.notice\"):",
   "s": 3
  },
  {
   "t": "    a = li.select_one(\"a\")",
   "s": 3
  },
  {
   "t": "    rows.append({\"title\": a.get_text(strip=True), \"href\": a[\"href\"],",
   "s": 3
  },
  {
   "t": "                 \"date\": li.select_one(\"span.date\").get_text(strip=True) or None})",
   "s": 3
  },
  {
   "t": "missing = soup.select_one(\"table.notice-table\")  # 없는 요소는 None",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 상대 주소를 절대 주소로",
   "s": 4
  },
  {
   "t": "next_link = soup.select_one(\"a.next\")[\"href\"]",
   "s": 4
  },
  {
   "t": "next_url = urljoin(list_url, next_link)",
   "s": 4
  },
  {
   "t": "detail_urls = [urljoin(list_url, r[\"href\"]) for r in rows]",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 링크를 따라 찾아가기 (Crawling)",
   "s": 5
  },
  {
   "t": "def crawl(seed, max_pages=12):",
   "s": 5
  },
  {
   "t": "    queue, seen, pages, skipped = deque([seed]), {seed}, {}, []",
   "s": 5
  },
  {
   "t": "    while queue and len(pages) < max_pages:",
   "s": 5
  },
  {
   "t": "        url = queue.popleft()",
   "s": 5
  },
  {
   "t": "        if not robots.can_fetch(AGENT, url):",
   "s": 5
  },
  {
   "t": "            skipped.append(url)",
   "s": 5
  },
  {
   "t": "            continue",
   "s": 5
  },
  {
   "t": "        time.sleep(delay)  # 요청 사이 간격",
   "s": 5
  },
  {
   "t": "        pages[url] = fetch(url).text",
   "s": 5
  },
  {
   "t": "        for a in BeautifulSoup(pages[url], \"html.parser\").select(\"a[href]\"):",
   "s": 5
  },
  {
   "t": "            nxt = urljoin(url, a[\"href\"]).split(\"#\")[0]",
   "s": 5
  },
  {
   "t": "            if urlparse(nxt).netloc != urlparse(seed).netloc:  # 바깥 사이트는 따라가지 않아요",
   "s": 5
  },
  {
   "t": "                continue",
   "s": 5
  },
  {
   "t": "            if nxt not in seen:",
   "s": 5
  },
  {
   "t": "                seen.add(nxt)",
   "s": 5
  },
  {
   "t": "                queue.append(nxt)",
   "s": 5
  },
  {
   "t": "    return pages, skipped",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "pages, skipped = crawl(SITE + \"/\")",
   "s": 5
  },
  {
   "t": "notices = []",
   "s": 5
  },
  {
   "t": "for url, html in pages.items():",
   "s": 5
  },
  {
   "t": "    if \"/notices/\" not in urlparse(url).path:",
   "s": 5
  },
  {
   "t": "        continue",
   "s": 5
  },
  {
   "t": "    page = BeautifulSoup(html, \"html.parser\")",
   "s": 5
  },
  {
   "t": "    when = page.select_one(\"article time\")",
   "s": 5
  },
  {
   "t": "    notices.append({\"url\": url.replace(SITE, \"\"), \"title\": page.select_one(\"h1.title\").get_text(strip=True),",
   "s": 5
  },
  {
   "t": "                    \"date\": when[\"datetime\"] if when else None,  # 날짜가 없는 공지도 있어요",
   "s": 5
  },
  {
   "t": "                    \"body\": page.select_one(\"div.body\").get_text(\" \", strip=True)})",
   "s": 5
  },
  {
   "t": "(HERE / \"out\" / \"notices.json\").write_text(json.dumps(notices, ensure_ascii=False, indent=2), encoding=\"utf-8\")",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "# ⑥ 화면에는 보이는데 HTML에는 없을 때",
   "s": 6
  },
  {
   "t": "board_html = fetch(SITE + \"/board\").text",
   "s": 6
  },
  {
   "t": "in_html = BeautifulSoup(board_html, \"html.parser\").select(\"#posts li\")  # 처음 HTML의 목록",
   "s": 6
  },
  {
   "t": "data_url = re.search(r'fetch\\(\"([^\"]+)\"\\)', board_html).group(1)  # 화면을 그리는 데이터 주소",
   "s": 6
  },
  {
   "t": "posts = fetch(urljoin(SITE + \"/board\", data_url)).json()",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "print(len(notices), \"notices,\", len(posts), \"posts\")",
   "s": 6
  }
 ],
 "names": {
  "1": "수집 규칙 먼저 읽기",
  "2": "HTML을 받아 그대로 저장하기",
  "3": "CSS Selector로 값 꺼내기",
  "4": "상대 주소를 절대 주소로",
  "5": "링크를 따라 찾아가기 (Crawling)",
  "6": "화면에는 보이는데 HTML에는 없을 때"
 },
 "range": [
  1,
  6
 ],
 "outs": {
  "raw": {
   "title": "/notices?page=1 의 HTML (서버가 보낸 글자 그대로)",
   "lines": [
    "<!DOCTYPE html>",
    "<html lang=\"ko\"><head><meta charset=\"utf-8\"><title>공지사항 | 가람 도서관</title></head>",
    "<body><header><a href=\"/\">가람 도서관</a></header>",
    "<main><h1>공지사항</h1>",
    "<ul class=\"notice-list\">",
    "  <li class=\"notice\"><a href=\"/notices/101\">겨울방학 운영 시간 안내</a> <span class=\"date\">2026-12-15</span></li>",
    "  <li class=\"notice\"><a href=\"/notices/102\">12월 독서 모임 모집</a> <span class=\"date\">2026-12-10</span></li>",
    "  <li class=\"notice\"><a href=\"/notices/103\">승강기 점검 안내</a> <span class=\"date\">2026-12-08</span></li>",
    "</ul>",
    "<a class=\"next\" href=\"?page=2\">다음 쪽</a></main></body></html>"
   ],
   "notes": [
    "브라우저는 이걸 그려서 목록으로 보여 줘요. 수집 프로그램은 그림이 아니라 이 글자를 받아요. 공지 제목은 <code>&lt;li class=\"notice\"&gt;</code> 안의 <code>&lt;a&gt;</code>에, 날짜는 <code>&lt;span class=\"date\"&gt;</code>에 있어요."
   ]
  },
  "s1": {
   "title": "① robots.txt와 판정",
   "lines": [
    "  User-agent: *",
    "  Disallow: /admin/",
    "  Crawl-delay: 1",
    [
     "can_fetch(\"/notices?page=1\") → True",
     1
    ],
    [
     "can_fetch(\"/admin/stats\") → False",
     2,
     "bad"
    ],
    [
     "crawl_delay → 1",
     3
    ]
   ],
   "notes": [
    "<code>Disallow</code>에 없는 경로라 자동 수집이 허용돼요.",
    "<code>/admin/</code>으로 시작해서 금지예요. ⑤의 Crawling이 이 링크를 만나도 건너뛰어요.",
    "요청 사이에 1초를 두라는 뜻이에요."
   ]
  },
  "s2": {
   "title": "② 받은 응답",
   "lines": [
    [
     "status_code → 200",
     1
    ],
    [
     "Content-Type → text/html; charset=utf-8",
     2
    ],
    [
     "저장 → out/raw/notices_page1.html (650 바이트)",
     3,
     "newf"
    ]
   ],
   "notes": [
    "정상 응답이에요.",
    "HTML이 왔어요. API와 달리 웹 쪽은 사람이 보라고 만든 글이라 값이 화면 구조 속에 섞여 있어요.",
    "꺼내기 전에 원본부터 저장해요. 사이트는 바뀌어서, 나중에 꺼내는 방법을 고치려면 그때의 HTML이 필요해요."
   ]
  },
  "s3": {
   "title": "③ 꺼낸 값 (rows)",
   "cols": [
    "title",
    "href",
    "date"
   ],
   "rows": [
    [
     "겨울방학 운영 시간 안내",
     "<code>/notices/101</code>",
     "2026-12-15"
    ],
    [
     "12월 독서 모임 모집",
     "<code>/notices/102</code>",
     "2026-12-10"
    ],
    [
     "승강기 점검 안내",
     "<code>/notices/103</code>",
     "2026-12-08"
    ]
   ],
   "notes": [
    "<code>soup.select_one(\"table.notice-table\")</code>처럼 없는 요소를 찾으면 오류가 아니라 <code>None</code>이 와요. 그 상태로 <code>.get_text()</code>를 부르면 <code>AttributeError</code>가 나서, 있을 수도 없을 수도 있는 요소는 먼저 확인해요(⑤의 날짜)."
   ]
  },
  "try_sel": {
   "title": "선택자를 li.notices 로 잘못 쓰면",
   "lines": [
    [
     "len(soup.select(\"ul.notice-list li.notices\")) → 0",
     1,
     "bad"
    ]
   ],
   "notes": [
    "class 이름이 한 글자 달라서 아무것도 못 찾았어요. 오류도 안 나고 빈 목록이 와서, 결과 건수를 확인하지 않으면 \"공지가 없는 날\"로 착각해요. 사이트가 화면을 고쳐도 똑같이 조용히 0건이 돼요."
   ]
  },
  "s4": {
   "title": "④ urljoin",
   "lines": [
    [
     "urljoin(list_url, \"?page=2\") → http://127.0.0.1:포트/notices?page=2",
     1,
     "newf"
    ],
    [
     "urljoin(list_url, \"/notices/101\") → http://127.0.0.1:포트/notices/101",
     2,
     "newf"
    ]
   ],
   "notes": [
    "<code>?page=2</code>는 \"지금 주소에서 조건만 바꾸기\"라 <code>/notices</code>가 유지됐어요.",
    "<code>/</code>로 시작하는 주소는 사이트 맨 위에서부터예요. 상세 쪽의 <code>../notices?page=1</code>처럼 상위 폴더로 가는 주소도 같은 방법으로 풀려요."
   ]
  },
  "s5": {
   "title": "⑤ 방문 순서 (seed: /)",
   "cols": [
    "순서",
    "주소",
    "결과"
   ],
   "rows": [
    [
     1,
     "<code>/</code>",
     "받음"
    ],
    [
     2,
     "<code>/notices?page=1</code>",
     "받음"
    ],
    [
     3,
     "<code>/about</code>",
     "받음"
    ],
    [
     4,
     "<code>/board</code>",
     "받음"
    ],
    [
     5,
     "<code>/notices/101</code>",
     "받음"
    ],
    [
     6,
     "<code>/notices/102</code>",
     "받음"
    ],
    [
     7,
     "<code>/notices/103</code>",
     "받음"
    ],
    [
     8,
     "<code>/notices?page=2</code>",
     "받음"
    ],
    [
     9,
     "<code>/notices/104</code>",
     "받음"
    ],
    [
     10,
     "<code>/notices/105</code>",
     "받음"
    ],
    [
     "",
     "<code>/admin/stats</code>",
     "<span class=\"bad\">건너뜀 (robots.txt 금지)</span>"
    ]
   ],
   "notes": [
    "첫 화면에서 시작해 링크를 따라 10쪽을 받았어요. 바깥 사이트(<code>example.org</code>)는 대기열에 넣지 않았고, 관리자 통계는 규칙 때문에 건너뛰었어요.",
    "쪽마다 1초씩 쉬어서, 이 실행만 10초 넘게 걸렸어요."
   ]
  },
  "notices": {
   "title": "⑤ 상세 쪽에서 꺼낸 공지 (out/notices.json)",
   "cols": [
    "url",
    "title",
    "date",
    "body"
   ],
   "rows": [
    [
     "<code>/notices/101</code>",
     "겨울방학 운영 시간 안내",
     "2026-12-15",
     "겨울방학 동안 열람실은 오후 6시에 닫습니다."
    ],
    [
     "<code>/notices/102</code>",
     "12월 독서 모임 모집",
     "2026-12-10",
     "12월 독서 모임 참가자를 20명 모집합니다."
    ],
    [
     "<code>/notices/103</code>",
     "승강기 점검 안내",
     "2026-12-08",
     "12월 둘째 주에는 승강기를 점검합니다."
    ],
    [
     "<code>/notices/104</code>",
     "희망 도서 신청 방법 변경",
     "<span class=\"bad\">None</span>",
     "희망 도서는 홈페이지에서만 신청할 수 있습니다."
    ],
    [
     "<code>/notices/105</code>",
     "노트북 대여 시작",
     "2026-12-01",
     "2층 일반 자료실에서 노트북을 빌릴 수 있습니다."
    ]
   ],
   "notes": [
    "104번 공지는 쪽에 날짜가 없어서 <code>None</code>이에요. 빈 칸을 지어서 채우지 않고 없는 그대로 남겨요."
   ]
  },
  "s6": {
   "title": "⑥ /board",
   "lines": [
    [
     "BeautifulSoup(board_html).select(\"#posts li\") → 0개",
     1,
     "bad"
    ],
    [
     "script 안의 데이터 주소 → /api/board.json",
     2
    ],
    [
     "그 주소의 JSON → [{\"id\": 1, \"title\": \"열람실 의자가 삐걱거려요\"}, {\"id\": 2, \"title\": \"주말에도 문을 열어 주세요\"}]",
     3,
     "newf"
    ]
   ],
   "notes": [
    "브라우저에서는 글 두 개가 보이는데, 서버가 보낸 HTML의 목록은 비어 있어요. 목록은 브라우저가 JavaScript를 실행해서 나중에 채워요.",
    "그 JavaScript가 부르는 주소예요. 브라우저 개발자 도구(F12)의 Network 탭에서 Fetch/XHR로 보이는 요청이 이런 거예요.",
    "화면을 긁는 대신 데이터 주소를 바로 부르면 JSON으로 와요(<a href=\"api-collection.html\">API로 수집하기</a>). 이 주소가 공개 API가 아니면 이용 조건을 먼저 확인해요."
   ]
  },
  "final": {
   "title": "⑤ 상세 쪽에서 꺼낸 공지 (out/notices.json)",
   "cols": [
    "url",
    "title",
    "date",
    "body"
   ],
   "rows": [
    [
     "<code>/notices/101</code>",
     "겨울방학 운영 시간 안내",
     "2026-12-15",
     "겨울방학 동안 열람실은 오후 6시에 닫습니다."
    ],
    [
     "<code>/notices/102</code>",
     "12월 독서 모임 모집",
     "2026-12-10",
     "12월 독서 모임 참가자를 20명 모집합니다."
    ],
    [
     "<code>/notices/103</code>",
     "승강기 점검 안내",
     "2026-12-08",
     "12월 둘째 주에는 승강기를 점검합니다."
    ],
    [
     "<code>/notices/104</code>",
     "희망 도서 신청 방법 변경",
     "<span class=\"bad\">None</span>",
     "희망 도서는 홈페이지에서만 신청할 수 있습니다."
    ],
    [
     "<code>/notices/105</code>",
     "노트북 대여 시작",
     "2026-12-01",
     "2층 일반 자료실에서 노트북을 빌릴 수 있습니다."
    ]
   ],
   "notes": [
    "104번 공지는 쪽에 날짜가 없어서 <code>None</code>이에요. 빈 칸을 지어서 채우지 않고 없는 그대로 남겨요."
   ]
  }
 },
 "flow": [
  [
   1,
   "규칙",
   "robots.txt",
   "허용, 간격"
  ],
  [
   2,
   "받기",
   "HTML 원본",
   "저장 먼저"
  ],
  [
   3,
   "꺼내기",
   "CSS Selector",
   "없으면 None"
  ],
  [
   4,
   "주소",
   "urljoin",
   "상대 → 절대"
  ],
  [
   5,
   "Crawling",
   "링크 따라가기",
   "대기열, 방문 기록"
  ],
  [
   6,
   "동적 쪽",
   "JavaScript",
   "데이터 주소"
  ]
 ],
 "env": "Python 3.13.16, requests 2.34.2, beautifulsoup4 4.15.0"
};
