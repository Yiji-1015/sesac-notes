"""백엔드 > 데이터 수집 > 웹 수집 (2부 Day01 2026-12-18).
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/pages/web_collection.py   (요청 간격 때문에 15초쯤)
상대 사이트는 examples/web_collect/fake_site.py (127.0.0.1, 빈 포트).
"""
from html import escape
from importlib.metadata import version
from pathlib import Path
import json
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402
from bs4 import BeautifulSoup  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "web_collect"
FILE = "scrape.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
ns = S.run(code, 6, S.workdir(EX), filename=FILE)
SITE = ns["SITE"]
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
hide = lambda s: re.sub(r"http://127\.0\.0\.1:\d+", "http://127.0.0.1:포트", str(s))  # noqa: E731
rel = lambda u: u.replace(SITE, "") or "/"  # noqa: E731

outs = {}
html1 = ns["resp"].text
body_lines = html1.split("\n")
outs["raw"] = S.box("/notices?page=1 의 HTML (서버가 보낸 글자 그대로)", body_lines,
                    ["브라우저는 이걸 그려서 목록으로 보여 줘요. 수집 프로그램은 그림이 아니라 이 글자를 받아요. 공지 제목은 <code>&lt;li class=\"notice\"&gt;</code> 안의 <code>&lt;a&gt;</code>에, 날짜는 <code>&lt;span class=\"date\"&gt;</code>에 있어요."])

# ① ----------
al = ns["allowed"]
S.claim(al == {"/notices?page=1": True, "/admin/stats": False} and ns["delay"] == 1, "① 공지는 허용, 관리자는 금지, 간격 1초")
outs["s1"] = S.box("① robots.txt와 판정", [
    *[f"  {ln}" for ln in "User-agent: *\nDisallow: /admin/\nCrawl-delay: 1".split("\n")],
    (f"can_fetch(\"/notices?page=1\") → {al['/notices?page=1']}", 1), (f"can_fetch(\"/admin/stats\") → {al['/admin/stats']}", 2, "bad"), (f"crawl_delay → {ns['delay']}", 3),
], ["<code>Disallow</code>에 없는 경로라 자동 수집이 허용돼요.", "<code>/admin/</code>으로 시작해서 금지예요. ⑤의 Crawling이 이 링크를 만나도 건너뛰어요.", "요청 사이에 1초를 두라는 뜻이에요."])

# ② ----------
r = ns["resp"]
saved = (Path(ns["raw"]))
outs["s2"] = S.box("② 받은 응답", [
    (f"status_code → {r.status_code}", 1), (f"Content-Type → {r.headers['Content-Type']}", 2),
    (f"저장 → out/raw/notices_page1.html ({len(r.content)} 바이트)", 3, "newf"),
], ["정상 응답이에요.", "HTML이 왔어요. API와 달리 웹 쪽은 사람이 보라고 만든 글이라 값이 화면 구조 속에 섞여 있어요.",
    "꺼내기 전에 원본부터 저장해요. 사이트는 바뀌어서, 나중에 꺼내는 방법을 고치려면 그때의 HTML이 필요해요."])

# ③ ----------
rows = ns["rows"]
soup = ns["soup"]
wrong = len(soup.select("ul.notice-list li.notices"))
S.claim(ns["missing"] is None and wrong == 0 and len(rows) == 3, "③ 3개 꺼냄, 없는 요소는 None, 틀린 선택자는 0개")
outs["s3"] = S.table("③ 꺼낸 값 (rows)", ["title", "href", "date"], [[r_["title"], c(r_["href"]), r_["date"]] for r_ in rows],
                     [f"<code>soup.select_one(\"table.notice-table\")</code>처럼 없는 요소를 찾으면 오류가 아니라 <code>{ns['missing']}</code>이 와요. 그 상태로 <code>.get_text()</code>를 부르면 <code>AttributeError</code>가 나서, 있을 수도 없을 수도 있는 요소는 먼저 확인해요(⑤의 날짜)."])
outs["try_sel"] = S.box("선택자를 li.notices 로 잘못 쓰면", [(f'len(soup.select("ul.notice-list li.notices")) → {wrong}', 1, "bad")],
                        ["class 이름이 한 글자 달라서 아무것도 못 찾았어요. 오류도 안 나고 빈 목록이 와서, 결과 건수를 확인하지 않으면 \"공지가 없는 날\"로 착각해요. 사이트가 화면을 고쳐도 똑같이 조용히 0건이 돼요."])

# ④ ----------
outs["s4"] = S.box("④ urljoin", [
    (f"urljoin(list_url, \"{ns['next_link']}\") → {hide(ns['next_url'])}", 1, "newf"),
    (f"urljoin(list_url, \"{rows[0]['href']}\") → {hide(ns['detail_urls'][0])}", 2, "newf"),
], ["<code>?page=2</code>는 \"지금 주소에서 조건만 바꾸기\"라 <code>/notices</code>가 유지됐어요.", "<code>/</code>로 시작하는 주소는 사이트 맨 위에서부터예요. 상세 쪽의 <code>../notices?page=1</code>처럼 상위 폴더로 가는 주소도 같은 방법으로 풀려요."])

# ⑤ ----------
pages, skipped, notices = ns["pages"], ns["skipped"], ns["notices"]
S.claim(not any("example.org" in u for u in pages) and [rel(u) for u in skipped] == ["/admin/stats"] and sum(n["date"] is None for n in notices) == 1,
        "⑤ 바깥 사이트는 안 가고, /admin/은 건너뛰고, 날짜 없는 공지가 하나")
outs["s5"] = S.table(f"⑤ 방문 순서 (seed: /)", ["순서", "주소", "결과"],
                     [[i + 1, c(rel(u)), "받음"] for i, u in enumerate(pages)] + [["", c(rel(u)), "<span class=\"bad\">건너뜀 (robots.txt 금지)</span>"] for u in skipped],
                     [f"첫 화면에서 시작해 링크를 따라 {len(pages)}쪽을 받았어요. 바깥 사이트(<code>example.org</code>)는 대기열에 넣지 않았고, 관리자 통계는 규칙 때문에 건너뛰었어요.",
                      f"쪽마다 {ns['delay']}초씩 쉬어서, 이 실행만 {len(pages) * ns['delay']}초 넘게 걸렸어요."])
outs["notices"] = S.table("⑤ 상세 쪽에서 꺼낸 공지 (out/notices.json)", ["url", "title", "date", "body"],
                          [[c(n["url"]), n["title"], n["date"] if n["date"] else "<span class=\"bad\">None</span>", n["body"]] for n in notices],
                          ["104번 공지는 쪽에 날짜가 없어서 <code>None</code>이에요. 빈 칸을 지어서 채우지 않고 없는 그대로 남겨요."])

# ⑥ ----------
S.claim(len(ns["in_html"]) == 0 and len(ns["posts"]) == 2, "⑥ HTML에는 0개, 데이터 주소에는 2개")
outs["s6"] = S.box("⑥ /board", [
    (f'BeautifulSoup(board_html).select("#posts li") → {len(ns["in_html"])}개', 1, "bad"),
    (f"script 안의 데이터 주소 → {ns['data_url']}", 2), (f"그 주소의 JSON → {json.dumps(ns['posts'], ensure_ascii=False)}", 3, "newf"),
], ["브라우저에서는 글 두 개가 보이는데, 서버가 보낸 HTML의 목록은 비어 있어요. 목록은 브라우저가 JavaScript를 실행해서 나중에 채워요.",
    "그 JavaScript가 부르는 주소예요. 브라우저 개발자 도구(F12)의 Network 탭에서 Fetch/XHR로 보이는 요청이 이런 거예요.",
    "화면을 긁는 대신 데이터 주소를 바로 부르면 JSON으로 와요(<a href=\"api-collection.html\">API로 수집하기</a>). 이 주소가 공개 API가 아니면 이용 조건을 먼저 확인해요."])

flow = [[1, "규칙", "robots.txt", "허용, 간격"], [2, "받기", "HTML 원본", "저장 먼저"], [3, "꺼내기", "CSS Selector", "없으면 None"],
        [4, "주소", "urljoin", "상대 → 절대"], [5, "Crawling", "링크 따라가기", "대기열, 방문 기록"], [6, "동적 쪽", "JavaScript", "데이터 주소"]]
outs["final"] = outs["notices"]
env = ", ".join([f"Python {sys.version.split()[0]}", f"requests {version('requests')}", f"beautifulsoup4 {version('beautifulsoup4')}"])
S.save(ROOT / "topics" / "backend" / "web-collection-data.js", {"code": code, "names": names, "range": [1, 6], "outs": outs, "flow": flow, "env": env})

why = f"""<p>공개 API가 없으면 웹페이지에서 직접 값을 모아요. 하는 일은 두 가지예요.</p>
{K.table(["", "Web Crawling (찾아가기)", "Web Scraping (꺼내기)"], [
    ["묻는 것", "어떤 쪽을 더 방문할까?", "이 쪽에서 어떤 값을 꺼낼까?"],
    ["하는 일", "시작 주소(seed)에서 링크를 찾아 다음 방문 대상에 넣기를 반복", "HTML을 해석해 제목, 날짜, 본문 같은 값을 골라내기"],
    ["결과", "주소 목록, 받은 HTML", "JSON, CSV 같은 표"],
    ["도구 예", "requests + 대기열, Scrapy", "BeautifulSoup의 <code>select()</code>"],
])}
<p>둘은 한 프로그램 안에서 같이 돌아요. 링크를 꺼내는 Scraping이 Crawling의 재료가 되거든요. 이 쪽은 이 PC 안에 띄운 가상의 가람 도서관 누리집(<code>examples/web_collect/fake_site.py</code>)에서 공지를 모아요. 공지 목록 쪽을 받으면 이런 글자가 와요.</p>
{K.out("raw")}
<p>값이 화면 구조 사이에 섞여 있어요. 그래서 웹 수집은 <b>어디까지 가져가도 되는지</b> 확인하고, 구조에서 값을 정확히 <b>골라내고</b>, 링크를 <b>따라가는 범위</b>를 정하는 일이에요. 사이트가 화면을 바꾸면 고르는 방법도 다시 맞춰야 해서, 같은 데이터를 주는 API가 있으면 그쪽을 먼저 써요.</p>"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "사이트의 robots.txt로 자동 수집이 허용된 경로와 요청 간격을 확인해요.",K.idea("웹 수집은 사람이 브라우저로 하던 \"쪽 열기 → 읽기 → 링크 따라가기\"를 프로그램이 대신하는 일이에요. 다만 프로그램은 사람보다 훨씬 빠르게, 많이 요청할 수 있어요.", "그래서 먼저 사이트 주인의 안내문을 읽어요. <b>robots.txt</b>는 \"이 경로는 자동으로 가져가지 마세요\", \"이만큼 간격을 두세요\"를 적어 둔 파일이에요. 법적인 잠금장치는 아니지만 지키는 것이 기본 예의예요.")
           + 
           "<p><b>robots.txt</b>는 사이트 맨 위(<code>/robots.txt</code>)에 두는 자동 방문 규칙이에요(RFC 9309). 어떤 프로그램(<code>User-agent</code>)이 어떤 경로를 가면 안 되는지(<code>Disallow</code>) 적어요. 다만 이건 <b>자동 접근 지침</b>이지 저작권 허락이 아니에요. 이용약관, 저작권, 개인정보는 따로 확인해요.</p>"
           + K.result("s1")
           + K.code_table([("RobotFileParser(url).read()", "robots.txt를 받아 해석 (표준 라이브러리)"), ("robots.can_fetch(AGENT, url)", "이 이름의 프로그램이 이 주소를 받아도 되는지"),
                           ("robots.crawl_delay(AGENT)", "요청 간격(초). 규칙에 없으면 None"), ("AGENT = \"GaramNoteBot/1.0\"", "요청에 붙일 내 프로그램 이름. 누가 보냈는지 사이트가 알 수 있게")]), "s1"),
    K.step(2, names[2], "쪽을 받아 HTML 원본을 파일로 남겨요.",K.idea("브라우저가 보여 주는 화면은 사실 <b>HTML</b>이라는 글을 그려 놓은 거예요. 프로그램은 그림 대신 그 글을 받아요.", "받은 HTML은 파일로 남겨 둬요. 꺼내는 코드를 고칠 때마다 사이트에 다시 요청하지 않아도 되고, 나중에 사이트가 바뀌어도 그때 무엇을 받았는지 알 수 있어요.")
           + 
           K.result("s2")
           + K.code_table([("requests.get(url, headers={\"User-Agent\": AGENT}, timeout=(3, 5))", "내 프로그램 이름을 밝히고, 제한 시간을 둬요"), ("r.raise_for_status()", "4xx, 5xx면 예외"),
                         ("raw.write_bytes(resp.content)", "받은 바이트 그대로 저장")]), "s2"),
    K.step(3, names[3], "HTML을 태그 나무(DOM)로 해석하고, CSS Selector로 필요한 요소를 골라 글자를 꺼내요.",K.idea("HTML은 태그 안에 태그가 들어 있는 나무 모양이에요. 이 나무를 <b>DOM</b>이라고 불러요. 원하는 글자는 나무의 어느 가지 끝에 매달려 있어요.", "그 가지를 가리키는 주소가 <b>CSS Selector</b>예요. \"class가 title인 h2 안의 a\"처럼 적으면 해당하는 요소만 골라 줘요. 웹페이지 꾸밀 때 쓰는 그 문법이라, 브라우저 개발자 도구에서 바로 확인해 볼 수 있어요.")
           + 
           "<p>HTML은 태그 안에 태그가 들어간 구조예요. 해석기(parser)는 이걸 나무 모양의 객체(<b>DOM</b>, Document Object Model)로 만들어요. <b>CSS Selector</b>는 그 나무에서 원하는 요소를 가리키는 짧은 패턴이에요. 원래 화면을 꾸밀 때 쓰는 문법이라, 브라우저 개발자 도구(F12)의 Elements 탭에서 본 태그와 class를 그대로 옮기면 돼요.</p>"
           + K.table(["Selector", "고르는 것"], [[c("li"), "모든 <code>&lt;li&gt;</code>"], [c("li.notice"), "class가 <code>notice</code>인 <code>&lt;li&gt;</code>"], [c("#posts"), "id가 <code>posts</code>인 요소"],
                                                 [c("ul.notice-list li"), "<code>ul.notice-list</code> 안에 있는 <code>&lt;li&gt;</code> (띄어쓰기 = 안쪽)"], [c("a[href]"), "<code>href</code> 속성이 있는 <code>&lt;a&gt;</code>"]])
           + K.result("s3")
           + K.code_table([("BeautifulSoup(html, \"html.parser\")", "HTML을 DOM으로 (파이썬 내장 해석기 사용)"), ("soup.select(sel)", "맞는 요소 목록. 없으면 빈 목록"),
                           ("li.select_one(sel)", "맞는 첫 요소. 없으면 None"), ("a.get_text(strip=True)", "태그를 뺀 글자, 앞뒤 공백 제거"), ("a[\"href\"]", "속성 값")])
           + K.try_("선택자를 한 글자 틀리면?", "try_sel"), "s3"),
    K.step(4, names[4], "HTML 속 상대 주소를 지금 쪽 주소에 붙여 완전한 주소로 만들어요.",K.idea("HTML 속 링크는 종종 <code>/notice/3</code>처럼 앞부분이 빠져 있어요. 사람은 지금 보는 사이트 기준이라는 걸 알지만, 프로그램은 알려 줘야 해요.", "지금 쪽의 주소를 기준으로 빠진 앞부분을 채우면 완전한 주소가 돼요. 집 주소에서 \"같은 동 3호\"를 \"OO시 OO동 3호\"로 풀어 쓰는 것과 같아요.")
           + 
           "<p>HTML의 링크는 <code>/notices/101</code>, <code>?page=2</code>, <code>../notices</code>처럼 <b>지금 쪽을 기준으로 한 상대 주소</b>가 많아요. 그대로 요청하면 실패해요. 브라우저가 하는 것처럼 기준 주소와 합쳐야 해요.</p>"
           + K.result("s4")
           + K.code_table([("urljoin(base, href)", "기준 주소 <code>base</code>에서 <code>href</code>로 가면 어디인지 (표준 라이브러리 urllib.parse)")]), "s4"),
    K.step(5, names[5], "시작 쪽에서 링크를 찾아 대기열에 넣고, 같은 사이트 안에서 규칙을 지키며 차례로 방문해요.",K.idea("쪽 하나에서 끝나지 않고, 링크를 따라 여러 쪽을 돌아야 할 때가 많아요. 이렇게 도는 프로그램을 <b>크롤러</b>라고 해요.", "갈 곳을 줄 세워 두고(<b>대기열</b>) 하나씩 꺼내 방문해요. 방문한 쪽에서 새 링크를 찾으면 줄 뒤에 붙여요. 같은 쪽을 두 번 가지 않게, 사이트 밖으로 나가지 않게, ①의 간격을 지키게 막아 두는 것이 핵심이에요.")
           + 
           "<p>Crawling은 \"방문할 주소 대기열\"과 \"이미 본 주소 목록\"으로 돌아요. 꺼내서 받고, 그 쪽의 링크를 대기열에 넣고, 다시 꺼내고. 범위(같은 사이트), 규칙(robots.txt), 간격, 최대 쪽 수를 정하지 않으면 끝없이 퍼져 나가요.</p>"
           + K.result("s5")
           + K.code_table([("deque([seed])", "앞에서 꺼내고 뒤에 넣는 대기열. 가까운 쪽부터 방문해요"), ("seen", "한 번 넣은 주소는 다시 넣지 않아요 (같은 쪽 반복 방지)"),
                           ("urlparse(nxt).netloc != urlparse(seed).netloc", "주소의 사이트 부분이 다르면 바깥 사이트"), ("max_pages=12", "최대 쪽 수 (예시 설정)"),
                           ("when[\"datetime\"] if when else None", "날짜 요소가 없는 쪽도 멈추지 않게")]), "s5"),
    K.step(6, names[6], "브라우저에서는 보이는데 받은 HTML에는 없는 값의 출처를 찾아요.",K.idea("브라우저에는 분명히 보이는데 받은 HTML에는 없는 값이 있어요. 쪽이 열린 뒤 JavaScript가 서버에 따로 물어서 채워 넣은 값이에요.", "그 값의 진짜 출처는 브라우저 개발자 도구의 네트워크 탭에서 찾을 수 있어요. 대개 JSON을 주는 주소라서, HTML을 뒤지는 것보다 그 주소를 직접 부르는 편이 쉽고 정확해요. 이게 다음 쪽 API 수집으로 이어져요.")
           + 
           "<p>요즘 사이트는 처음에 빈 틀만 보내고, 브라우저가 JavaScript로 데이터를 받아 화면을 채우는 경우가 많아요(Client-side Rendering). requests는 JavaScript를 실행하지 않아서 빈 틀만 받아요. 방법은 둘이에요. 화면을 채우는 <b>데이터 주소를 찾아 직접 받거나</b>, 진짜 브라우저를 프로그램으로 움직이는 도구(Selenium, Playwright)를 써요. 앞의 것이 가볍고 결과도 깔끔해요.</p>"
           + K.result("s6")
           + K.code_table([("re.search(r'fetch\\(\"([^\"]+)\"\\)', board_html)", "script 안에서 <code>fetch(\"…\")</code>의 주소 부분만. 실제로는 F12 Network 탭에서 찾아요")]), "s6"),
]
practice = [
    ("수집 전 검토", "대상 주소, 이용약관과 재사용 조건, robots.txt, 저작권과 출처, 개인정보, 요청량을 수집 <b>전에</b> 적어 둬요. 로그인이 필요하거나 차단된 곳을 우회하지 않아요."),
    ("요청량", "요청 사이에 간격을 두고(<code>Crawl-delay</code>가 있으면 따르고), 쪽 수에 상한을 둬요. 여러 사람이 동시에 같은 사이트를 긁지 않아요."),
    ("화면이 바뀌면", "선택자는 사이트 구조에 묶여 있어서 화면 개편 한 번에 조용히 0건이 돼요. 꺼낸 건수와 빈 값 수를 매번 확인하고, 원본 HTML을 남겨 다시 꺼낼 수 있게 해요."),
    ("파일 받기", "웹에서 CSV, ZIP 같은 파일을 받을 때도 같은 원칙이에요. 받은 바이트를 그대로 저장하고, 앞 바이트로 형식을 확인하고(ZIP은 <code>PK</code>, <a href=\"data-formats.html\">데이터 형식</a>), 출처 주소와 받은 시각을 기록해요."),
    ("큰 규모", "여러 사이트, 수만 쪽 규모면 Scrapy 같은 Crawling 도구가 대기열, 간격, 재시도, 중복 제거를 맡아요."),
    ("브라우저 자동화", "JavaScript로 그리는 쪽에서 데이터 주소를 쓸 수 없으면 Playwright, Selenium으로 실제 브라우저를 띄워 읽어요. 무겁고 느려서 마지막 수단이에요."),
]
libs = [("①", "<code>RobotFileParser.read()</code>, <code>can_fetch()</code>, <code>crawl_delay()</code>", "robots.txt 해석 (urllib.robotparser)"),
        ("②", "<code>requests.get(headers=, timeout=)</code>, <code>raise_for_status()</code>", "HTML 받기"),
        ("③", "<code>BeautifulSoup(html, \"html.parser\")</code>, <code>select()</code>, <code>select_one()</code>, <code>get_text(strip=True)</code>", "DOM 해석, CSS Selector (beautifulsoup4)"),
        ("④⑤", "<code>urljoin()</code>, <code>urlparse().netloc</code>, <code>collections.deque</code>", "주소 합치기, 사이트 비교, 대기열"),
        ("⑥", "<code>re.search()</code>, <code>Response.json()</code>", "데이터 주소 찾기, JSON 받기")]
K.build(ROOT / "topics" / "backend" / "web-collection.html", title="웹 수집", h1="웹 수집: Crawling과 Scraping", track="백엔드", crumb="백엔드 &gt; 데이터 수집",
        one_line="웹 수집은 링크를 따라 <b>쪽을 찾아가는 일(Crawling)</b>과 쪽의 HTML에서 <b>값을 꺼내는 일(Scraping)</b>이에요. robots.txt와 이용 조건을 먼저 확인하고, 원본 HTML을 남기고, CSS Selector로 고른 값이 비어 있지 않은지 확인해요.",
        why=why, whole=whole, steps=steps, code_file="examples/web_collect/scrape.py", practice=practice, libs=libs,
        libs_note="<code>fetch</code>, <code>crawl</code>은 이 파일 안에서 정의한 함수예요. 상대 사이트는 같은 폴더의 <code>fake_site.py</code>(표준 라이브러리 <code>http.server</code>)예요.",
        next_rows=[("<a href=\"api-collection.html\">API로 수집하기</a>", "데이터 주소를 찾았다면 그다음"), ("<a href=\"document-reading.html\">문서 읽기</a>", "HTML에서 본문만 꺼내고 잡음 정리하기"),
                   ("<a href=\"collection-pipeline.html\">수집 파이프라인</a>", "웹, API, 파일 수집을 한 번에 기록하기")],
        sources=["다루는 범위: 2부 Day01 (2026-12-18) Data Acquisition &amp; Collection 중 Web Crawling과 Scraping, 이용 조건 확인, robots.txt, DOM, CSS Selector, BeautifulSoup, 정적 HTML과 동적 렌더링, 파일 받기",
                 "상대 사이트: <code>examples/web_collect/fake_site.py</code> (이 노트용으로 만든 가상의 가람 도서관 누리집, 이 PC 안에서만 열림). 수업에서는 nginx 기본 페이지 HTML을 썼어요",
                 "결과 값: <code>tools/pages/web_collection.py</code>가 코드를 실제로 실행해 만든 <code>topics/backend/web-collection-data.js</code>. 포트 번호는 실행마다 달라서 가렸어요",
                 "공식 문서: <a href=\"https://www.crummy.com/software/BeautifulSoup/bs4/doc/\" target=\"_blank\">Beautiful Soup</a>, <a href=\"https://docs.python.org/3/library/urllib.robotparser.html\" target=\"_blank\">urllib.robotparser</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc9309\" target=\"_blank\">RFC 9309 (robots.txt)</a>, <a href=\"https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_selectors\" target=\"_blank\">MDN CSS Selectors</a>, <a href=\"https://docs.scrapy.org/en/latest/topics/spiders.html\" target=\"_blank\">Scrapy Spiders</a>"])
print("ok")
