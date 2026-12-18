"""백엔드 > 데이터 수집 > API로 수집하기 (2부 Day01 2026-12-18).
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/pages/api_collection.py   (5초쯤)
상대 서버는 examples/api_collect/fake_server.py (127.0.0.1, 빈 포트).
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

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "api_collect"
FILE = "collect_api.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
wd = S.workdir(EX)
ns = S.run(code, 6, wd, filename=FILE)
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
port = re.compile(r"127\.0\.0\.1:\d+")
hide = lambda s: port.sub("127.0.0.1:포트", str(s))  # noqa: E731   실행마다 바뀌는 포트 번호는 가려요

outs = {}
# ---------- 왜 ----------
fs = (EX / "fake_server.py").read_text(encoding="utf-8").split("\n")
outs["server"] = S.table("연습 서버가 재현하는 상황", ["요청", "서버의 응답", "실제로는 언제"], [
    [c("/v1/visits?date=2026-12-17"), "200, JSON 이용 기록 23건", "정상"],
    [c("date=2026-12-25"), "204, 본문 없음", "그날 데이터가 없음(휴관)"],
    [c("date=2026-12-20"), "200, 그런데 본문이 HTML 안내문", "점검 화면, 로그인 페이지, 프록시 오류 페이지"],
    [c("date=2026-12-18"), "첫 요청 503, 다음부터 200", "서버 일시 장애"],
    [c("date=2026-12-21"), "첫 요청 429 + <code>Retry-After: 1</code>, 다음부터 200", "요청이 너무 많음(Rate Limit)"],
    [c("date=2026-12-19"), "1.5초 뒤에 응답", "느린 서버, 끊긴 네트워크"],
    [c("/v1/members"), "<code>X-Api-Key</code>가 맞으면 200, 아니면 401", "키가 필요한 API"],
], ["<code>examples/api_collect/fake_server.py</code>가 이 PC 안(127.0.0.1)에 띄우는 가상의 가람 도서관 API예요. 실제 공개 API(날씨, 지진, 공공데이터)도 같은 상황을 만들어요."])
chk = ns["checks"]
S.claim(chk["2026-12-20"]["http_status"] == 200 and chk["2026-12-20"]["status"] == "failed", "200인데 실패")
outs["why"] = S.table("상태 코드만 보고 판단하면", ["요청", "HTTP 상태", "상태 코드만 보면", "본문까지 보면"], [
    [c("date=2026-12-17"), chk["2026-12-17"]["http_status"], "성공", f"성공, {chk['2026-12-17']['count']}건"],
    [c("date=2026-12-20"), chk["2026-12-20"]["http_status"], "성공", "<span class=\"bad\">실패: 데이터가 아니라 점검 안내 HTML</span>"],
    [c("date=2026-12-25"), chk["2026-12-25"]["http_status"], "성공", "성공, 0건"],
], ["세 응답 모두 오류가 아니라서 <code>raise_for_status()</code>를 통과해요. 점검 안내를 데이터로 저장하면, 나중에 읽는 쪽에서야 문제가 드러나요."])

# ---------- ① ----------
first = ns["first"]
it0 = first["items"][0]
S.claim(first["total"] > len(first["items"]), "① 이번 응답은 전체 중 일부")
outs["s1"] = S.box("① 만든 요청과 첫 응답", [
    (f"r.url → {hide(ns['r'].url)}", 1),
    (f"r.status_code → {ns['r'].status_code}", 2),
    (f"first['total'] → {first['total']},  len(first['items']) → {len(first['items'])}", 3),
    (f"first['items'][0] → {json.dumps(it0, ensure_ascii=False)}", 4),
], ["사전으로 준 조건이 <code>?키=값&amp;…</code>로 붙었어요. 한국어 <code>제1열람실</code>은 <code>%EC%A0%9C1…</code>로 바뀌었어요(퍼센트 인코딩). URL에는 영문, 숫자와 몇몇 기호만 쓸 수 있어서 requests가 대신 바꿔 줘요.",
    "200은 서버가 요청을 처리했다는 뜻이에요(②에서 이것만으로는 부족함을 봐요).",
    f"조건에 맞는 기록은 모두 {first['total']}건이고, <code>limit=3</code>이라서 이번 응답에는 {len(first['items'])}건만 왔어요. 나머지는 ④에서 받아요.",
    "기록 하나예요. <code>left_at</code>이 <code>null</code>이면 아직 나가지 않은 이용이에요."])

# ---------- ② ----------
outs["s2"] = S.table("② 세 응답을 check로 판정", ["요청", "http_status", "content_type", "status", "count", "reason"], [
    [c(f"date={d}"), v["http_status"], c(v["content_type"] or "(없음)"), f"<b>{v['status']}</b>", c(v["count"]), v.get("reason", "")] for d, v in chk.items()
], ["204는 본문이 없어서 JSON으로 읽지 않고 바로 0건(<code>empty</code>)이에요.",
    "점검 중 응답은 200이지만 <code>Content-Type</code>이 <code>text/html</code>이라 실패예요. 실패의 <code>count</code>는 0이 아니라 <code>None</code>(모름)이에요. 0건과 모름은 다른 결과예요."])

# ---------- ③ ----------
sv = ns["saved"]
S.claim(ns["second_save"] == "FileExistsError", "③ 같은 이름으로 다시 저장하면 막힌다")
outs["s3"] = S.box("③ 원본 저장", [
    (f"raw_path → {sv['raw_path']}", 1), (f"bytes → {sv['bytes']}", 2), (f"sha256 → {sv['sha256'][:16]}…", 3, "newf"),
    (f"같은 이름으로 한 번 더 → {ns['second_save']}", 4, "bad"),
], ["해석(<code>.json()</code>)한 결과가 아니라 서버가 보낸 바이트 그대로예요. 나중에 읽는 방법을 고쳐도 원본에서 다시 시작할 수 있어요.",
    "바이트 수예요.", "내용으로 만든 지문(SHA-256)이에요. 한 바이트만 달라져도 값이 바뀌어서, 나중에 파일이 그대로인지 확인할 때 써요(<a href=\"collection-pipeline.html\">수집 파이프라인</a>).",
    "<code>\"xb\"</code>로 열어서, 이미 있는 원본을 덮어쓰지 못하고 멈춰요."])

# ---------- ④ ----------
pages, total, unique = ns["pages"], ns["total"], ns["unique"]
S.claim(unique == total == len(ns["items"]), "④ 정렬을 정하면 빠짐도 겹침도 없다")
outs["s4"] = S.table(f"④ 5건씩 받기 (전체 {total}건)", ["요청", "offset", "받은 건수"],
                     [[f"{i + 1}번째", p["offset"], p["got"]] for i, p in enumerate(pages)],
                     [f"모두 {len(ns['items'])}건을 받았고 서로 다른 <code>visit_id</code>도 {unique}개예요. 마지막 쪽은 {pages[-1]['got']}건이라 <code>offset</code>이 전체를 넘어서 멈췄어요."])
items2, _, _ = ns["fetch_all"]("2026-12-17", order=None)
u2 = len({x["visit_id"] for x in items2})
S.claim(u2 < total, "④ 정렬이 없으면 겹치거나 빠진다")
outs["try_order"] = S.box("order 없이 같은 방법으로 받으면", [(f"받은 건수 → {len(items2)}", 1), (f"서로 다른 visit_id → {u2}", 2, "bad"), (f"빠진 기록 → {total - u2}건", 3, "bad")],
                          ["건수만 보면 다 받은 것 같아요.", f"하지만 {len(items2) - u2}건은 두 번 받았고, 그만큼 한 번도 못 받은 기록이 있어요.",
                           "순서를 정하지 않으면 서버가 요청마다 순서를 다르게 줄 수 있어요(DB에서 <code>ORDER BY</code> 없이 자르는 것과 같아요). 그래서 쪽 나누기에는 바뀌지 않는 정렬 기준을 같이 보내요."])

# ---------- ⑤ ----------
cases = ns["cases"]
S.claim(cases["2026-12-18"][1] == [503, 200] and cases["2026-12-21"][1] == [429, 200] and cases["2026-12-19"][1] == ["ReadTimeout"] * 3 and cases["없는 경로"][1] == [404],
        "⑤ 503과 429는 다시 해서 성공, 느린 서버는 세 번 다 Timeout, 404는 한 번에 멈춤")
lab = {"2026-12-18": "일시 장애 (date=2026-12-18)", "2026-12-21": "요청 제한 (date=2026-12-21)", "2026-12-19": "느린 응답 (date=2026-12-19)", "없는 경로": "없는 경로 (/v1/visit)"}
outs["s5"] = S.table("⑤ get_with_retry 결과", ["상황", "시도마다 받은 것", "최종"], [
    [lab[k], " → ".join(c(x) for x in log), (f"<b>{resp.status_code}</b>" if resp is not None else "<span class=\"bad\">실패 (None)</span>")]
    for k, (resp, log) in cases.items()
], ["503은 0.2초 쉬고 다시 보내 성공했어요. 429는 서버가 <code>Retry-After: 1</code>로 1초 뒤에 오라고 해서 그만큼 기다렸어요.",
    "서버가 1.5초 걸리는데 읽기 제한이 1초라 세 번 모두 <code>ReadTimeout</code>이에요. 상한(3번)이 있어서 끝없이 기다리지 않아요.",
    "404는 다시 보내도 같은 답이라 바로 돌려줬어요. 주소나 조건을 고쳐야 하는 오류예요."])

# ---------- ⑥ ----------
lr = ns["log_row"]
S.claim(ns["no_key"].status_code == 401 and ns["with_key"].status_code == 200, "⑥ 키 없이는 401, 있으면 200")
outs["s6"] = S.box("⑥ 키가 필요한 요청", [
    (f"키 없이 → {ns['no_key'].status_code} {ns['no_key'].text}", 1, "bad"),
    (f"X-Api-Key 헤더와 함께 → {ns['with_key'].status_code}", 2),
    (f"남기는 기록 → {hide(json.dumps(lr, ensure_ascii=False))}", 3, "newf"),
], ["401은 \"누구인지 확인할 수 없다\"예요. 키를 고치기 전에는 다시 보내도 같아서 ⑤의 재시도 대상이 아니에요.",
    "키는 URL이 아니라 헤더로 보내요. URL은 서버 로그, 브라우저 기록에 그대로 남거든요.", "기록에는 어떤 방식으로 인증했는지만 적고 키 값은 적지 않아요."])

flow = [[1, "요청", "URL + 조건", "requests.get"], [2, "확인", "상태, 형식, 구조", "success / empty / failed"], [3, "저장", "받은 그대로", "덮어쓰기 금지"],
        [4, "여러 쪽", "limit, offset", "정렬 고정"], [5, "오류", "다시 할 것과 멈출 것", "Timeout, 429"], [6, "키", "환경변수, 헤더", "기록에서 빼기"]]
outs["final"] = S.table("모든 단계를 실행한 뒤 남은 것", ["단계", "결과"], [
    ["② 판정", ", ".join(f"{d}: {v['status']}" for d, v in chk.items())],
    ["③ 원본", f"{c(sv['raw_path'])} ({sv['bytes']} 바이트)"],
    ["④ 여러 쪽", f"{len(pages)}번 요청해 {len(ns['items'])}건, 겹침 없음"],
    ["⑤ 재시도", f"성공 {sum(1 for r, _ in cases.values() if r is not None and r.status_code == 200)}개, 바로 멈춤 1개, 실패 1개"],
    ["⑥ 인증", f"키 없이 {ns['no_key'].status_code}, 헤더로 {ns['with_key'].status_code}"],
])
env = ", ".join([f"Python {sys.version.split()[0]}", f"requests {version('requests')}"])
S.save(ROOT / "topics" / "backend" / "api-collection-data.js", {"code": code, "names": names, "range": [1, 6], "outs": outs, "flow": flow, "env": env})

why = f"""<p><b>API</b>(Application Programming Interface)는 프로그램이 다른 시스템의 데이터나 기능을 쓰는 약속이에요. 웹 API는 HTTP로 요청을 보내면 JSON 같은 형식으로 답해요. 데이터를 제공하는 곳에 공개 API가 있으면, 웹 화면을 긁는 것(<a href="web-collection.html">웹 수집</a>)보다 API를 먼저 써요. 형식이 정해져 있고 화면이 바뀌어도 그대로예요.</p>
<p>이 쪽은 실제 공개 API 대신, 같은 상황을 재현하는 연습 서버에 요청을 보내요. 그래야 장애나 요청 제한 같은 상황을 언제든 똑같이 다시 볼 수 있어요.</p>
{K.out("server")}
<p>요청은 <code>requests.get</code> 한 줄이면 보내져요. 어려운 건 <b>받은 것이 정말 원하던 데이터인지</b> 판단하는 일이에요. 상태 코드만 보면:</p>
{K.out("why")}
<p>그래서 API 수집은 요청을 만들고, 응답을 확인하고, 받은 그대로 저장하고, 여러 번에 나눠 받고, 오류를 나누고, 키를 안전하게 다루는 일까지예요.</p>"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "주소(Base URL + Endpoint)와 조건(Query Parameter)으로 GET 요청을 보내요.",
           "<p>요청 주소는 세 부분이에요. <b>Base URL</b>(서버, 예: <code>https://earthquake.usgs.gov</code>), <b>Endpoint</b>(어떤 자원인지, 예: <code>/fdsnws/event/1/query</code>), <b>Query Parameter</b>(어떤 조건으로, 예: <code>starttime=2014-01-01&amp;minmagnitude=4</code>). 조건 이름과 뜻은 API 문서에 있고, API마다 달라요.</p>"
           + K.code_table([("requests.get(url, params=params, timeout=(3, 5))", "<code>params</code> 사전을 <code>?키=값</code>으로 붙여 GET 요청. 연결은 3초, 응답 읽기는 5초까지만 기다려요"),
                           ("r.json()", "본문(JSON 글자)을 dict로"), ("fake_server.start()", "연습 서버를 이 PC에 띄우고 주소를 받아요. 실제로는 제공처 주소를 적어요")])
           + "<p><code>timeout</code>을 주지 않으면 requests는 응답이 올 때까지 <b>끝없이</b> 기다려요. 수집 프로그램이 멈춘 채로 남지 않게 항상 줘요.</p>", "s1"),
    K.step(2, names[2], "상태 코드, 본문 형식, 구조, 건수를 차례로 보고 success, empty, failed로 판정해요.",
           "<p>응답은 상태 코드(<code>200</code>, <code>404</code>…), 헤더(<code>Content-Type</code> 등 부가 정보), 본문으로 이뤄져요. 상태 코드는 \"서버가 요청을 어떻게 처리했나\"일 뿐, 본문이 원하던 데이터인지는 따로 봐야 해요.</p>"
           + K.code_table([("r.headers.get(\"Content-Type\", \"\").split(\";\")[0]", "<code>application/json; charset=utf-8</code>에서 앞부분만"),
                           ("isinstance(body.get(\"items\"), list)", "이 API의 데이터 자리(<code>items</code>)가 정말 목록인지"),
                           ("\"count\": None", "건수를 모름. 0건과 구분해요")]), "s2"),
    K.step(3, names[3], "응답 바이트를 손대지 않고 파일로 저장해요. 이미 있으면 덮어쓰지 않아요.",
           "<p>받은 응답에서 필요한 값만 골라 저장하면, 나중에 다른 값이 필요하거나 고르는 방법이 틀렸을 때 다시 요청해야 해요. 그 사이 데이터가 바뀌었거나 요청 한도가 찼으면 같은 것을 다시 못 받아요. 그래서 <b>받은 그대로(원본, Raw)</b>를 먼저 남기고, 표로 바꾼 미리보기는 다른 파일로 만들어요.</p>"
           + K.code_table([("path.open(\"xb\")", "<code>x</code>: 새 파일만 만들기, <code>b</code>: 바이트로 쓰기"), ("r.content", "본문 바이트 그대로 (<code>r.text</code>는 글자로 바꾼 것)"),
                           ("hashlib.sha256(r.content).hexdigest()", "내용 지문 64자리")]), "s3"),
    K.step(4, names[4], "한 번에 다 주지 않는 API에서 limit과 offset을 바꿔 가며 끝까지 받아요.",
           "<p>API는 보통 한 응답의 건수를 제한해요. <b>Pagination</b>은 이걸 여러 쪽으로 나눠 받는 방법이에요. <code>limit</code>은 한 쪽의 건수, <code>offset</code>은 몇 건을 건너뛰고 시작할지예요. 쪽마다 조건과 <b>정렬 기준</b>이 같아야 빠짐과 겹침이 없어요.</p>"
           + K.code_table([("offset += limit", "다음 쪽 시작 위치"), ("offset >= body[\"total\"]", "전체 건수를 넘으면 멈춤"), ("p[\"order\"] = order", "바뀌지 않는 기준(<code>visit_id</code>)으로 정렬")])
           + K.try_("정렬 기준(order) 없이 받으면?", "try_order")
           + "<p>API마다 방식이 달라요. 이 서버와 Socrata(SODA 2)는 <code>offset</code>이 0부터, USGS 지진 API는 1부터 시작해요. 쪽 번호(<code>page</code>)나 다음 쪽 표시(<code>cursor</code>)를 주는 API도 있어요. 문서를 보고 맞춰요.</p>", "s4"),
    K.step(5, names[5], "다시 보내면 나아질 오류만 몇 번까지 다시 보내고, 나머지는 바로 멈춰요.",
           "<p>오류는 두 가지예요. <b>기다리면 나아질 수 있는 것</b>(429 요청 제한, 5xx 서버 오류, Timeout)과 <b>고쳐야 하는 것</b>(400 잘못된 요청, 401, 403 권한, 404 없는 주소)이에요. 앞의 것만 간격을 늘려 가며 다시 보내고(backoff), 횟수에 상한을 둬요. 429에 <code>Retry-After</code>가 있으면 그만큼 기다려요.</p>"
           + K.code_table([("except requests.Timeout", "연결(<code>ConnectTimeout</code>)이나 읽기(<code>ReadTimeout</code>) 제한 시간 초과"),
                           ("0.2 * 2 ** (attempt - 1)", "0.2초, 0.4초, 0.8초… 두 배씩 (예시 설정)"), ("r.headers.get(\"Retry-After\")", "서버가 알려 준 대기 초"),
                           ("tries=3", "최대 3번 (예시 설정). 끝없이 다시 보내면 서버에 부담을 주고 수집도 끝나지 않아요")]), "s5"),
    K.step(6, names[6], "키는 코드 밖(환경변수)에서 읽어 헤더로 보내고, 기록에는 남기지 않아요.",
           "<p>키(API Key, Token)가 필요한 API가 있어요. 키가 코드나 Git, 로그, 수집 기록에 들어가면 남이 내 이름으로 요청할 수 있어요. 그래서 키는 환경변수나 <code>.env</code> 파일(Git에서 빼 둔 설정 파일)에서 읽어요.</p>"
           + K.code_table([("os.environ[\"GARAM_API_KEY\"]", "환경변수 읽기. 없으면 KeyError로 바로 알 수 있어요"), ("headers={\"X-Api-Key\": …}", "키를 헤더로. 헤더 이름은 API마다 달라요(예: <code>X-App-Token</code>, <code>Authorization</code>)"),
                           ("os.environ.setdefault(…)", "이 예제에서만 연습 서버의 가짜 키를 넣는 줄이에요")]), "s6"),
]
practice = [
    ("이용 조건", "공개 API라도 저장, 재배포, 학습 데이터로 쓰는 것이 허락된 건 아니에요. 문서의 이용 조건(라이선스, 출처 표시, 상업 이용)을 먼저 읽고 수집 계획에 적어요. 예: Open-Meteo 무료 API는 비상업용과 출처 표시(CC BY 4.0), NAVER 검색 결과는 저장과 재가공 금지."),
    ("요청 예절", "짧은 기간과 적은 건수로 먼저 시험하고, 요청 사이에 간격을 둬요. 여러 사람이 같은 네트워크에서 동시에 부르면 한 곳에서 오는 요청으로 묶여 429가 날 수 있어요. SEC EDGAR처럼 <code>User-Agent</code>에 연락처를 요구하는 곳도 있어요."),
    ("401, 403", "키나 권한 문제예요. 다른 키를 돌려 쓰거나 제한을 우회하지 않아요."),
    ("응답 구조", "같은 JSON이라도 데이터 자리가 API마다 달라요. 예: Open-Meteo는 <code>data[\"hourly\"][\"temperature_2m\"]</code>(시간별 배열), USGS는 <code>data[\"features\"][i][\"properties\"][\"mag\"]</code>(GeoJSON, <a href=\"data-formats.html\">데이터 형식</a>), NYC 311(SODA)은 최상위가 바로 목록이에요."),
    ("외부에 못 나갈 때", "예전에 받아 둔 원본(snapshot)으로 대신하되, 언제 어디서 받은 것인지 함께 기록해요(<a href=\"collection-pipeline.html\">수집 파이프라인</a>의 실행 모드)."),
    ("큰 파일 받기", "<code>requests.get(url, stream=True)</code>와 <code>r.iter_content()</code>로 조금씩 받아 파일에 써요. 한 번에 메모리에 올리지 않아요."),
]
libs = [("①", "<code>requests.get(url, params=, timeout=)</code>, <code>Response.url</code>, <code>Response.json()</code>", "GET 요청 (requests)"),
        ("②", "<code>Response.status_code</code>, <code>Response.headers</code>", "상태와 헤더"),
        ("③", "<code>Response.content</code>, <code>Path.open(\"xb\")</code>, <code>hashlib.sha256()</code>", "바이트 그대로 저장, 지문"),
        ("⑤", "<code>requests.Timeout</code>, <code>time.sleep()</code>", "제한 시간 초과 잡기, 기다리기"),
        ("⑥", "<code>os.environ</code>, <code>requests.get(headers=)</code>", "환경변수, 헤더")]
K.build(ROOT / "topics" / "backend" / "api-collection.html", title="API로 수집하기", h1="API로 수집하기: 요청, 확인, 원본 저장, 재시도", track="백엔드",
        crumb="백엔드 &gt; 데이터 수집",
        one_line="공개 API에서 데이터를 받을 때는 <b>요청이 성공했는지</b>보다 <b>받은 것이 원하던 데이터인지</b>를 확인해요. 받은 그대로 원본을 남기고, 여러 쪽으로 나눠 받고, 다시 보낼 오류와 멈출 오류를 나눠요.",
        why=why, whole=whole, steps=steps, code_file="examples/api_collect/collect_api.py", practice=practice, libs=libs,
        libs_note="<code>check</code>, <code>save_raw</code>, <code>fetch_all</code>, <code>get_with_retry</code>는 이 파일 안에서 정의한 함수예요. 상대 서버는 같은 폴더의 <code>fake_server.py</code>(표준 라이브러리 <code>http.server</code>)예요.",
        next_rows=[("<a href=\"data-formats.html\">데이터 형식</a>", "받은 JSON, GeoJSON, XML의 구조"), ("<a href=\"collection-pipeline.html\">수집 파이프라인</a>", "여러 출처를 한 번에 돌리고 결과를 기록하기"),
                   ("<a href=\"llm-client.html\">LLM API 클라이언트</a>", "같은 요청, 재시도 원리를 LLM API에")],
        sources=["다루는 범위: 2부 Day01 (2026-12-18) Data Acquisition &amp; Collection 중 공개 API(Open API), URL과 Endpoint와 Query Parameter, 응답 확인, Pagination, HTTP 오류와 Timeout, API Key와 Rate Limit, 원본 저장",
                 "상대 서버: <code>examples/api_collect/fake_server.py</code> (이 노트용으로 만든 가상의 가람 도서관 API, 이 PC 안에서만 열림). 수업에서는 USGS 지진 API, Open-Meteo 날씨 API 등 실제 공개 API를 불렀어요",
                 "결과 값: <code>tools/pages/api_collection.py</code>가 코드를 실제로 실행해 만든 <code>topics/backend/api-collection-data.js</code>. 포트 번호는 실행마다 달라서 가렸어요",
                 "공식 문서: <a href=\"https://requests.readthedocs.io/en/latest/user/quickstart/\" target=\"_blank\">Requests Quickstart</a>, <a href=\"https://requests.readthedocs.io/en/latest/user/advanced/#timeouts\" target=\"_blank\">Requests Timeouts</a>, <a href=\"https://developer.mozilla.org/en-US/docs/Web/HTTP/Status\" target=\"_blank\">MDN HTTP 상태 코드</a>, <a href=\"https://earthquake.usgs.gov/fdsnws/event/1/\" target=\"_blank\">USGS FDSN Event API</a>, <a href=\"https://open-meteo.com/en/docs\" target=\"_blank\">Open-Meteo</a>, <a href=\"https://dev.socrata.com/docs/queries/offset.html\" target=\"_blank\">Socrata OFFSET</a>"])
print("ok")
