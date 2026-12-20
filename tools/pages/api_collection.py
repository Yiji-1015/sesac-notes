"""백엔드 > 데이터 수집 > API로 수집하기 (2부 Day01 2026-12-18).
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/pages/api_collection.py   (10초쯤)
핵심 질문: 공개 API를 불러 원하는 값을 표로 만들려면? (STYLE.md 4.1: 원본 저장, 지문, 키, 재시도 간격은 🛠️로)
상대: USGS 지진 API. 빌드는 실제 USGS 대신 examples/api_collect/data/usgs/의 스냅샷을 돌려주는 usgs_replay.py로 바꿔 실행해요(STYLE.md 6장).
  스냅샷을 새로 받으려면: cd examples/api_collect && python save_usgs.py
실패 장면(점검 HTML, 503, 429, 느린 응답)은 examples/api_collect/fake_server.py(연습 서버)가 재현해요.
"""
from html import escape
from importlib.metadata import version
from pathlib import Path
import json
import re
import sys

import pandas as pd
import requests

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
sys.path.insert(0, str(wd))
REAL = "https://earthquake.usgs.gov/fdsnws/event/1"
REPLAY = [(f'USGS = "{REAL}"', "import usgs_replay as _rp; USGS = _rp.start()")]   # 실제 USGS 대신 스냅샷
REGION_FIX = 'table["region"] = table["region"].str.replace(r" (Earthquake|region)$", "", regex=True)'
run = lambda k, extra=(): S.run(code, k, wd, REPLAY + list(extra), filename=FILE)  # noqa: E731
ns = run(5)
SNAP_INDEX = json.loads((EX / "data" / "usgs" / "index.json").read_text(encoding="utf-8"))
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
USGS, PRACTICE = ns["USGS"], ns["PRACTICE"]
real_url = lambda s: str(s).replace(USGS, REAL)  # noqa: E731   스냅샷 서버 주소를 실제 USGS 주소로 보여 줘요
hide = lambda s: re.sub(r"127\.0\.0\.1:\d+", "127.0.0.1:포트", str(s))  # noqa: E731

outs = {}
# ---------- 왜: 응답 하나를 그대로 ----------
body, quakes = ns["body"], ns["quakes"]
q0 = quakes[0]
p0 = q0["properties"]
meta = {k: v for k, v in body["metadata"].items() if k not in ("url", "generated", "api")}
S.claim("bbox" in body and len(quakes) == 3 and "count" not in body["metadata"] and len(p0) > 20, "왜: 3건, metadata에 전체 건수 없음, properties 키가 많음")
outs["why"] = S.box("2024년 1월 첫 주의 규모 4.5 이상 지진을 3건만 요청하면 오는 JSON (첫 번째만 펼침)", [
    "{",
    '  "type": "FeatureCollection",',
    (f'  "metadata": {json.dumps(meta, ensure_ascii=False)},', 1),
    ('  "features": [', 2),
    (f'    {{"type": "Feature", "id": "{q0["id"]}",', 2),
    (f'     "properties": {{"mag": {p0["mag"]}, "place": "{p0["place"]}", "time": {p0["time"]}, … 키 {len(p0) - 3}개 더}},', 3),
    (f'     "geometry": {{"type": "Point", "coordinates": {json.dumps(q0["geometry"]["coordinates"])}}}}},', 4),
    f"    … 지진 {len(quakes) - 1}개 더",
    "  ]",
    "}",
], ["응답에 대한 정보예요. 한 번에 <code>limit</code>=3건, <code>offset</code>=1번째부터 줬다는 것만 있고, 조건에 맞는 지진이 모두 몇 건인지는 없어요.",
    "실제 데이터는 <code>features</code> 목록 안에 있어요. 지진 하나가 <code>Feature</code> 하나예요.",
    f"규모(<code>mag</code>), 장소(<code>place</code>), 시각(<code>time</code>)이 <code>properties</code> 안에 한 겹 더 들어 있어요(중첩). 시각은 1970-01-01부터 센 밀리초라서 이대로는 날짜로 읽을 수 없어요. <code>{p0['time']}</code>은 {pd.to_datetime(p0['time'], unit='ms', utc=True):%Y-%m-%d %H:%M}(UTC)이에요.",
    "<code>coordinates</code>는 [경도, 위도, 깊이(km)] 순서예요. GeoJSON이라는 형식의 약속이에요(<a href=\"data-formats.html\">데이터 형식</a> ⑤)."])

# ---------- ① ----------
r = ns["r"]
outs["s1"] = S.box("① 만든 요청과 읽은 JSON", [
    (f"r.url → {real_url(r.url)}", 1),
    (f"r.status_code → {r.status_code}", 2),
    (f"list(body) → {list(body)}", 3),
    (f"len(quakes) → {len(quakes)},  quakes[0]['properties']['mag'] → {p0['mag']}", 3),
], ["사전으로 준 조건이 <code>?키=값&amp;…</code>로 붙었어요. 순서는 사전에 적은 대로예요. 값 안에 한국어나 공백 같은 글자가 있으면 requests가 <code>%EC%A0…</code> 같은 글자로 바꿔 줘요(퍼센트 인코딩).",
    "200은 서버가 요청을 처리했다는 뜻이에요. 받은 게 데이터인지는 ②에서 따로 봐요.",
    "<code>r.json()</code>이 JSON 글자를 파이썬 dict로 바꿨어요. 데이터 자리는 <code>features</code>이고, 그 안으로 <code>[0]['properties']['mag']</code>처럼 한 겹씩 들어가 값을 꺼내요. <code>bbox</code>는 결과 전체가 든 범위(경도, 위도, 깊이의 최솟값과 최댓값)예요."])

# ---------- ② ----------
chk = ns["checks"]
reqs = {"정상": r,
        "규모 9 이상": requests.get(USGS + "/query", params={**ns["WEEK"], "minmagnitude": 9}, timeout=(3, 5)),
        "잘못된 조건": requests.get(USGS + "/query", params={**ns["WEEK"], "limit": "abc"}, timeout=(3, 5)),
        "점검 중": requests.get(PRACTICE + "/maintenance", timeout=(3, 5))}
ctype = lambda x: x.headers.get("Content-Type", "").split(";")[0] or "(없음)"  # noqa: E731
err_line = next((ln for ln in reqs["잘못된 조건"].text.splitlines() if ln.startswith("Bad")), "")
S.claim(chk["규모 9 이상"] == "0건" and reqs["규모 9 이상"].status_code == 200, "② 결과가 없어도 200, 0건")
S.claim(chk["잘못된 조건"] == "오류 400" and ctype(reqs["잘못된 조건"]) == "text/plain" and "limit" in err_line, "② 잘못된 조건은 400, 글자 안내")
S.claim(reqs["점검 중"].status_code == 200 and chk["점검 중"] == "데이터가 아님", "② 점검 중은 200인데 데이터가 아님")
where = {"정상": "USGS", "규모 9 이상": "USGS", "잘못된 조건": "USGS", "점검 중": "연습 서버"}
cond = {"정상": "<code>limit=3</code>", "규모 9 이상": "<code>minmagnitude=9</code>", "잘못된 조건": "<code>limit=abc</code>", "점검 중": "<code>/maintenance</code>"}
outs["s2"] = S.table("② 네 응답을 what_came으로 판정", ["경우", "요청", "상대", "상태 코드", "Content-Type", "what_came 결과"], [
    [k, cond[k], where[k], reqs[k].status_code, c(ctype(reqs[k])), f"<span class=\"bad\">{escape(v)}</span>" if k in ("잘못된 조건", "점검 중") else f"<b>{escape(v)}</b>"] for k, v in chk.items()
], ["규모 9 이상은 그 주에 없었어요. USGS는 결과가 없어도 200과 빈 <code>features</code>로 답해요. 오류가 아니라 0건이에요. API에 따라 <code>204 No Content</code>(본문 없음)로 답하기도 해요.",
    f"<code>limit</code>에 숫자가 아닌 값을 주면 400(잘못된 요청)이에요. 본문은 JSON이 아니라 글자 안내문이고, 이유가 적혀 있어요: <code>{escape(err_line)}</code>",
    "점검 중은 실제 USGS로는 일부러 만들 수 없어서 연습 서버로 재현했어요. 상태 코드는 200인데 본문이 \"시스템 점검 중입니다\"라는 HTML이에요. 상태 코드만 보면 성공이라 <code>raise_for_status()</code>도 통과해요. <code>Content-Type</code>까지 봐야 데이터가 아님을 알 수 있어요."])

# ---------- ③ ----------
pages, total, unique, allq = ns["pages"], ns["total"], ns["unique"], ns["all_quakes"]
S.claim(unique == total == len(allq) and pages[0]["offset"] == 1, "③ offset 1부터, 빠짐과 겹침 없음")
outs["s3"] = S.table(f"③ /count로 전체 {total}건을 알고, 50건씩 받기", ["요청", "offset", "받은 건수"],
                     [[f"{i + 1}번째", p["offset"], p["got"]] for i, p in enumerate(pages)],
                     [f"{len(pages)}번 요청해서 모두 {len(allq)}건을 받았고, 서로 다른 <code>id</code>도 {unique}개예요. 빠지거나 두 번 받은 지진이 없어요."])

# ---------- ④ ----------
flat, table, by_region = ns["flat"], ns["table"], ns["by_region"]
pick = [col for col in ("properties.mag", "properties.place", "properties.time", "geometry.coordinates") if col in flat.columns]
show = table.sort_values("mag", ascending=False).head(3)
outs["s4rows"] = S.table(f"④ json_normalize로 펼친 {flat.shape[1]}열 중 필요한 것만 골라 만든 표 (규모 큰 순 세 행)", ["time (UTC)", "mag", "place", "depth_km", "region"], [
    [x.time.strftime("%m-%d %H:%M"), x.mag, escape(x.place), f"{x.depth_km:.1f}", escape(x.region)] for x in show.itertuples()
], [f"<code>json_normalize</code>가 중첩된 키를 <code>{'</code>, <code>'.join(pick)}</code> 같은 열 {flat.shape[1]}개로 펼쳤어요. 그중 네 개만 골랐어요.",
    "<code>time</code>은 밀리초 숫자를 <code>unit=\"ms\"</code>로 시각으로 바꾼 거예요. <code>depth_km</code>는 좌표 목록의 세 번째 값이에요."])
before = run(4, [(REGION_FIX, "")])["by_region"]
S.claim(by_region.index[0] == "Japan" and float(by_region.loc["Japan", "max_mag"]) == 7.5 and float(before.loc["Japan", "max_mag"]) < 7.5, "④ 이름을 정리해야 본진(7.5)이 Japan에 들어간다")
noto = table.loc[table["mag"].idxmax(), "place"]
outs["try_region"] = S.table("지역 이름을 쉼표 뒤로만 자르면 (정리하는 줄을 빼고 실행)", ["region", "quakes", "avg_mag", "max_mag"],
                             [[escape(i), int(r_.quakes), f"{r_.avg_mag:.2f}", f"{r_.max_mag:.1f}"] for i, r_ in before.iterrows()],
                             [f"Japan의 가장 큰 지진이 {before.loc['Japan', 'max_mag']:.1f}로 나와요. 이 주에는 규모 7.5인 노토 반도 지진이 있었는데요. 그 지진의 <code>place</code>가 <code>\"{escape(noto)}\"</code>라서, 쉼표 뒤를 자르면 <code>Japan Earthquake</code>라는 다른 지역이 돼요. <code>Japan region</code>으로 적힌 지진도 따로 묶여요.",
                              "실제 자료는 같은 것을 여러 이름으로 적기도 해요. 표를 만든 뒤에는 아는 사실(그 주의 가장 큰 지진)과 맞는지 한 번 대 보고, 이름을 정리하는 줄을 넣어요."])
outs["s4"] = S.table("④ 지역별로 묶으면 (지진이 많은 다섯 곳)", ["region", "quakes (지진 수)", "avg_mag (평균 규모)", "max_mag (가장 큰 규모)"],
                     [[escape(i), int(r_.quakes), f"{r_.avg_mag:.2f}", f"{r_.max_mag:.1f}"] for i, r_ in by_region.iterrows()],
                     [f"이 쪽에서 처음에 만들고 싶던 표예요. 그 주 {total}건 중 {int(by_region.loc['Japan', 'quakes'])}건이 일본이었어요. 1월 1일에 일본 노토 반도에서 규모 7.5 지진이 났던 주예요."])

# ---------- ⑤ ----------
cases = ns["cases"]
S.claim(cases["일시 장애"][1] == [503, 200] and cases["요청이 너무 많음"][1] == [429, 200] and cases["느린 응답"][1] == ["Timeout"] * 3 and cases["잘못된 조건"][1] == [400],
        "⑤ 503과 429는 다시 해서 성공, 느린 서버는 세 번 다 Timeout, 400은 한 번에 멈춤")
lab = {"일시 장애": "일시 장애 (연습 서버 <code>/unavailable</code>)", "요청이 너무 많음": "요청이 너무 많음 (연습 서버 <code>/busy</code>)",
       "느린 응답": "느린 응답 (연습 서버 <code>/slow</code>, 읽기 제한 1초)", "잘못된 조건": "잘못된 조건 (USGS <code>limit=abc</code>)"}
outs["s5"] = S.table("⑤ get_with_retry 결과", ["상황", "시도마다 받은 것", "최종"], [
    [lab[k], " → ".join(c(x) for x in log), (f"<b>{resp.status_code}</b>" if resp is not None else "<span class=\"bad\">받지 못함 (None)</span>")]
    for k, (resp, log) in cases.items()
], ["503(서버 일시 장애)과 429(요청이 너무 많음)는 1초 쉬고 다시 보내니 200이 왔어요.",
    "서버가 1.5초 걸리는데 읽기 제한이 1초라 세 번 모두 <code>Timeout</code>이에요. 횟수를 3번으로 정해 둬서 끝없이 기다리지 않고 멈췄어요.",
    "400은 요청이 틀렸다는 뜻이라 다시 보내도 같은 답이에요. 바로 돌려줬어요. 조건을 고쳐야 해요."])

flow = [[1, "요청", "URL + 조건", "r.json()"], [2, "확인", "상태 코드, 형식", "200이어도 확인"], [3, "여러 쪽", "count, limit, offset", "offset은 1부터"],
        [4, "표로", "json_normalize", "펼치고, 정리하고, 묶기"], [5, "오류", "다시 할 것과 고칠 것", "Timeout, 429, 400"]]
outs["final"] = S.table("모든 단계를 실행한 뒤 남은 것", ["단계", "결과"], [
    ["② 확인", ", ".join(f"{k}: {v_}" for k, v_ in chk.items())],
    ["③ 여러 쪽", f"{len(pages)}번 요청해 {len(allq)}건, 겹침 없음"],
    ["④ 표", ", ".join(f"{escape(i)} {int(r_.quakes)}건" for i, r_ in by_region.head(3).iterrows()) + " …"],
    ["⑤ 오류", f"다시 보내서 받음 {sum(1 for r_, _ in cases.values() if r_ is not None and r_.status_code == 200)}개, 바로 멈춤 1개, 끝내 못 받음 1개"],
])
env = ", ".join([f"Python {sys.version.split()[0]}", f"requests {version('requests')}", f"pandas {version('pandas')}"])
S.save(ROOT / "topics" / "backend" / "api-collection-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": env})

why = f"""<p><b>API</b>(Application Programming Interface)는 프로그램이 다른 시스템의 데이터나 기능을 쓰는 약속이에요. 웹 API는 정해진 주소로 HTTP 요청을 보내면 JSON 같은 형식으로 답해요. 데이터를 제공하는 곳에 공개 API가 있으면, 웹 화면을 긁는 것(<a href="web-collection.html">웹 수집</a>)보다 API를 먼저 써요. 형식이 정해져 있고, 화면 디자인이 바뀌어도 그대로예요.</p>
<p>이 쪽의 예제는 미국 지질조사국(USGS)의 지진 API예요. 실제 공개 API이고 키 없이 쓸 수 있어요. 하고 싶은 일은 <b>2024년 1월 첫 주(1일~7일)에 난 규모 4.5 이상 지진을 모두 받아, 어느 지역에서 몇 번, 얼마나 크게 났는지 표로 만드는 것</b>이에요. 요청을 하나 보내면 이런 답이 와요.</p>
{K.out("why")}
<p>바로 표가 되지는 않아요. 데이터는 <code>features</code> 안에, 값은 그 안의 <code>properties</code> 안에 들어 있고, 한 번에 일부만 오고, 시각은 숫자예요. 그리고 서버가 늘 이렇게 답해 주지도 않아요. 그래서 요청을 보내고, 데이터가 왔는지 확인하고, 여러 번에 나눠 받고, 표로 바꾸고, 오류가 나면 다시 할지 정해요.</p>"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "주소(Base URL + Endpoint)와 조건(Query Parameter)으로 GET 요청을 보내고, 답으로 온 JSON을 dict로 읽어요.",K.idea("<b>API</b>는 \"이 주소로 이런 조건을 보내면 데이터를 이 모양으로 돌려줄게\"라는 약속이에요. 웹페이지처럼 사람 눈에 맞춘 화면이 아니라 프로그램이 읽기 좋은 데이터를 줘요.", "주소는 기본 주소(<b>Base URL</b>)와 기능별 경로(<b>Endpoint</b>)로 되고, 조건은 주소 뒤 <code>?</code> 다음에 붙여요(<b>Query Parameter</b>). 답은 보통 <b>JSON</b>이라 파이썬에서는 dict로 바로 읽혀요.")
           + 
           "<p>요청 주소는 세 부분이에요. <b>Base URL</b>(어느 서버인지: <code>https://earthquake.usgs.gov</code>), <b>Endpoint</b>(어떤 데이터인지: <code>/fdsnws/event/1/query</code>), <b>Query Parameter</b>(어떤 조건으로: <code>starttime=2024-01-01&amp;minmagnitude=4.5</code>)예요. 조건 이름과 뜻은 <a href=\"https://earthquake.usgs.gov/fdsnws/event/1/\" target=\"_blank\">API 문서</a>에 있고, API마다 달라요. 이 API는 <code>format=geojson</code>을 줘야 JSON으로 답해요.</p>"
           "<p>답은 JSON 글자예요. <code>r.json()</code>으로 dict로 바꾸면, 문서에 적힌 데이터 자리(여기서는 <code>features</code>)에서 목록을 꺼낼 수 있어요.</p>"
           + K.result("s1")
           + K.code_table([("requests.get(url, params=..., timeout=(3, 30))", "<code>params</code> 사전을 <code>?키=값</code>으로 붙여 GET 요청. 연결은 3초, 응답 읽기는 30초까지만 기다려요"),
                           ("{**WEEK, \"limit\": 3}", "<code>WEEK</code> 사전을 펼치고 키를 더한 새 사전. 같은 기간 조건을 여러 요청에서 다시 써요"),
                           ("r.json()", "본문(JSON 글자)을 dict로"), ("body[\"features\"]", "이 API의 데이터 자리")])
           + "<p><code>timeout</code>을 주지 않으면 requests는 응답이 올 때까지 <b>끝없이</b> 기다려요. 서버가 답하지 않으면 프로그램도 멈춘 채로 남아서, 항상 줘요.</p>", "s1"),
    K.step(2, names[2], "상태 코드와 Content-Type을 보고, 받은 것이 정말 데이터인지 판단해요.",K.idea("요청이 실패해도 답은 와요. \"없는 주소예요\" 같은 안내문이 데이터처럼 보일 수 있어요.", "그래서 내용을 읽기 전에 겉봉투부터 봐요. <b>상태 코드</b>(200이면 성공, 4xx면 내 요청이 잘못됨, 5xx면 서버 문제)와 <b>Content-Type</b>(JSON인지 HTML인지)이에요.")
           + 
           "<p>응답은 세 부분이에요. <b>상태 코드</b>(서버가 요청을 어떻게 처리했나: 200 성공, 400 잘못된 요청, 404 없음…), <b>헤더</b>(부가 정보, 그중 <code>Content-Type</code>은 본문의 형식), <b>본문</b>이에요. 상태 코드는 처리 결과일 뿐, 본문이 원하던 데이터인지는 알려 주지 않아요. 점검 화면이나 로그인 페이지도 200으로 올 수 있어요.</p>"
           "<p>연습 서버(<code>fake_server.py</code>)는 실제 API로는 마음대로 일으킬 수 없는 실패를 일부러 내는 작은 서버예요. 이 PC 안에서만 열려요.</p>"
           + K.result("s2")
           + K.code_table([("r.headers.get(\"Content-Type\", \"\")", "본문의 형식. JSON이면 <code>application/json</code>으로 시작해요"),
                           ("startswith(\"application/json\")", "<code>application/json; charset=utf-8</code>처럼 뒤에 붙는 것이 있어서 앞부분만 봐요"),
                           ("fake_server.start()", "연습 서버를 띄우고 주소를 받아요")]), "s2"),
    K.step(3, names[3], "전체 건수를 먼저 알아낸 뒤, limit과 offset을 바꿔 가며 끝까지 받아요.",K.idea("API는 한 번에 다 주지 않아요. 결과가 많으면 정해진 개수씩 나눠서 줘요(<b>페이지네이션</b>).", "책을 쪽마다 넘기듯, \"몇 개씩(<b>limit</b>)\", \"몇 번째부터(<b>offset</b>)\"를 바꿔 가며 끝까지 받아요. 전체가 몇 건인지 먼저 알면 언제 멈출지 정확히 알 수 있어요.")
           + 
           "<p>API는 보통 한 응답의 건수를 제한해요. <b>Pagination</b>은 이걸 여러 쪽으로 나눠 받는 방법이에요. <code>limit</code>은 한 쪽의 건수, <code>offset</code>은 몇 번째부터 줄지예요. USGS는 응답에 전체 건수가 없어서, 같은 조건으로 <code>/count</code>를 불러 먼저 알아내요.</p>"
           "<p>쪽마다 조건과 <b>정렬 기준</b>(<code>orderby=time-asc</code>, 오래된 것부터)이 같아야 빠짐과 겹침이 없어요. 정렬이 쪽마다 다르면 앞 쪽에 있던 기록이 뒤 쪽에 또 나오거나 아예 안 나올 수 있어요.</p>"
           + K.result("s3")
           + K.code_table([("requests.get(USGS + \"/count\", params=WEEK)", "같은 조건의 전체 건수 <code>{\"count\": …}</code>"), ("range(1, total + 1, limit)", "1, 51, 101, … USGS는 <code>offset</code>이 1부터예요"),
                           ("\"orderby\": \"time-asc\"", "오래된 것부터 같은 순서로")])
           + "<p>API마다 방식이 달라요. USGS는 <code>offset</code>이 1부터, Socrata(SODA 2)는 0부터 시작해요. 쪽 번호(<code>page</code>)나 다음 쪽 표시(<code>cursor</code>)를 주는 API도 있어요. 문서를 보고 맞춰요.</p>", "s3"),
    K.step(4, names[4], "중첩된 JSON을 json_normalize로 펼치고, 필요한 열만 골라 다듬은 뒤 지역별로 묶어요.",K.idea("JSON은 안에 또 dict와 목록이 들어 있는 모양이 흔해요. 표로 분석하려면 이걸 한 줄에 한 건인 평평한 표로 펴야 해요.", "<code>json_normalize</code>는 안쪽 키를 <code>properties.mag</code>처럼 점으로 이은 열 이름으로 펴 줘요. 편 다음에 필요한 열만 남기고, 이름과 단위를 다듬어서 묶어 봐요.")
           + 
           "<p>지진 하나가 <code>{\"properties\": {\"mag\": …}, \"geometry\": {…}}</code>처럼 사전 안에 사전이 든 모양이에요. <code>pd.json_normalize</code>는 이런 목록을 받아 <code>properties.mag</code>처럼 경로를 이름으로 한 열로 펼쳐 줘요. 펼친 뒤에는 필요한 열만 골라 이름을 짧게 붙이고, 밀리초 숫자는 시각으로, 좌표 목록에서는 깊이만 꺼내요.</p>"
           + K.out("s4rows")
           + f"<p>지역은 <code>place</code>의 쉼표 뒤 부분이에요. 그런데 그대로 자르면 같은 일본이 여러 이름으로 갈라져서, 이름을 정리하는 줄을 하나 더 넣었어요.</p>"
           + K.try_("지역 이름을 쉼표 뒤로만 자르면?", "try_region", hint="정리하는 줄을 빼면 일본 줄이 어떻게 보일지 먼저 생각해 보고 펼쳐 보세요.")
           + K.result("s4")
           + K.code_table([("pd.json_normalize(all_quakes)", "중첩된 dict의 list → 경로 이름 열로 펼친 표"), ("pd.to_datetime(..., unit=\"ms\", utc=True)", "1970-01-01부터 센 밀리초 → UTC 시각"),
                           (".str[2]", "각 칸의 목록에서 세 번째 값 (깊이)"), (".str.split(\", \").str[-1]", "쉼표로 나눈 마지막 조각"),
                           (".str.replace(r\" (Earthquake|region)$\", \"\", regex=True)", "끝에 붙은 \" Earthquake\", \" region\"을 지워요 (정규식, <code>$</code>는 끝)"),
                           ("groupby(\"region\").agg(이름=(열, 함수))", "지역마다 묶어서, 열마다 함수를 적용한 결과를 이름 붙여 모아요")]), "s4"),
    K.step(5, names[5], "다시 보내면 나아질 오류만 몇 번까지 다시 보내고, 고쳐야 하는 오류는 바로 멈춰요.",K.idea("오류에도 종류가 있어요. 서버가 잠깐 바쁘거나 너무 자주 요청했다는 오류는 조금 기다렸다 다시 보내면 돼요.", "반대로 주소나 조건이 틀린 오류는 백 번 다시 보내도 똑같아요. 그래서 \"다시 보내면 나아질 오류\"만 횟수를 정해 다시 보내고, 나머지는 바로 멈춰서 고쳐야 할 곳을 알려 줘요.")
           + 
           "<p>오류는 두 가지예요. <b>잠시 뒤 나아질 수 있는 것</b>(429 요청이 너무 많음, 5xx 서버 오류, Timeout)과 <b>고쳐야 하는 것</b>(400 잘못된 요청, 401, 403 권한 없음, 404 없는 주소)이에요. 앞의 것은 조금 쉬고 다시 보내고, 뒤의 것은 다시 보내도 같은 답이라 바로 멈춰요. 다시 보내는 횟수에는 상한을 둬요. 상한이 없으면 느린 서버 앞에서 수집이 끝나지 않아요.</p>"
           + K.result("s5")
           + K.code_table([("except requests.Timeout", "정한 시간 안에 연결되지 않거나 응답이 오지 않음"), ("RETRY = {429, 500, …}", "다시 보낼 상태 코드"),
                           ("time.sleep(1)", "1초 쉬기 (예시 설정)"), ("tries=3", "최대 3번 (예시 설정)")]), "s5"),
]
practice = [
    ("이용 조건", "공개 API라도 저장, 재배포, 학습 데이터로 쓰는 것이 허락된 건 아니에요. 문서의 이용 조건(라이선스, 출처 표시, 상업 이용)을 먼저 읽어요. 예: USGS 지진 자료는 미국 연방정부 자료라 퍼블릭 도메인이에요(출처 표시는 해 줘요). Open-Meteo 무료 API는 비상업용과 출처 표시(CC BY 4.0), NAVER 검색 결과는 저장과 재가공 금지."),
    ("키가 필요한 API", "키(API Key, Token)는 보통 헤더로 보내요(예: <code>headers={\"X-Api-Key\": 키}</code>, 헤더 이름은 API마다 달라요). URL에 넣으면 서버 로그와 브라우저 기록에 남아요. 키는 코드에 적지 않고 환경변수나 <code>.env</code>(Git에서 빼 둔 파일)에서 <code>os.environ[\"키_이름\"]</code>으로 읽고, 기록에도 남기지 않아요. 401, 403은 키나 권한 문제라 다시 보내도 같아요."),
    ("받은 그대로 남기기", "표로 바꾸기 전에 응답 바이트(<code>r.content</code>)를 파일로 남겨 두면, 나중에 바꾸는 방법이 틀렸을 때 다시 요청하지 않고 원본에서 다시 시작할 수 있어요. 이 쪽도 빌드할 때는 실제 USGS 대신 저장해 둔 응답(스냅샷)을 써요. 지문(SHA-256)으로 원본이 그대로인지 확인하는 방법은 <a href=\"collection-pipeline.html\">수집 파이프라인</a>에서 다뤄요."),
    ("다시 보내는 간격", "실제로는 1초 고정 대신 0.5초, 1초, 2초…처럼 점점 늘려요(backoff). 429 응답에 <code>Retry-After</code> 헤더가 있으면 서버가 알려 준 만큼 기다려요."),
    ("요청 예절", "짧은 기간과 적은 건수로 먼저 시험하고, 요청 사이에 간격을 둬요. USGS는 한 번에 최대 20,000건까지 줘요. 여러 사람이 같은 네트워크에서 동시에 부르면 한 곳에서 오는 요청으로 묶여 429가 날 수 있어요."),
    ("응답 구조", "같은 JSON이라도 데이터 자리가 API마다 달라요. 예: USGS는 <code>data[\"features\"][i][\"properties\"][\"mag\"]</code>(GeoJSON), Open-Meteo는 <code>data[\"hourly\"][\"temperature_2m\"]</code>(시간별 배열), NYC 311(SODA)은 최상위가 바로 목록이에요."),
    ("큰 파일 받기", "<code>requests.get(url, stream=True)</code>와 <code>r.iter_content()</code>로 조금씩 받아 파일에 써요. 한 번에 메모리에 올리지 않아요."),
]
libs = [("①", "<code>requests.get(url, params=, timeout=)</code>, <code>Response.url</code>, <code>Response.json()</code>", "GET 요청, JSON 읽기 (requests)"),
        ("②", "<code>Response.status_code</code>, <code>Response.headers</code>", "상태 코드와 헤더"),
        ("④", "<code>pd.json_normalize</code>, <code>pd.to_datetime</code>, <code>.str</code>, <code>groupby().agg()</code>", "펼치고, 다듬고, 묶기 (pandas)"),
        ("⑤", "<code>requests.Timeout</code>, <code>time.sleep()</code>", "제한 시간 초과 잡기, 기다리기")]
saved = SNAP_INDEX.get("_saved", "")
K.build(ROOT / "topics" / "backend" / "api-collection.html", title="API로 수집하기", h1="API로 수집하기: 요청하고, 확인하고, 표로 만들기", track="백엔드",
        crumb="백엔드 &gt; 데이터 수집",
        one_line="공개 API는 정해진 주소에 조건을 붙여 요청하면 JSON으로 답해요. <b>상태 코드와 형식으로 데이터가 왔는지 확인</b>하고, 여러 쪽을 이어 받아 <b>표로</b> 만들어요.",
        why=why, whole=whole, steps=steps, code_file="examples/api_collect/collect_api.py", practice=practice, libs=libs,
        libs_note="<code>what_came</code>, <code>fetch_all</code>, <code>get_with_retry</code>는 이 파일 안에서 정의한 함수예요. 연습 서버는 같은 폴더의 <code>fake_server.py</code>(표준 라이브러리 <code>http.server</code>)예요.",
        next_rows=[("<a href=\"data-formats.html\">데이터 형식</a>", "받은 JSON, GeoJSON, XML의 구조"), ("<a href=\"collection-pipeline.html\">수집 파이프라인</a>", "여러 출처를 한 번에 돌리고, 원본과 결과를 기록하기"),
                   ("<a href=\"llm-client.html\">LLM API 클라이언트</a>", "같은 요청, 재시도 원리를 LLM API에")],
        sources=["다루는 범위: 2부 Day01 (2026-12-18) Data Acquisition &amp; Collection 중 공개 API(Open API), URL과 Endpoint와 Query Parameter, 응답 확인, Pagination, HTTP 오류와 Timeout. API Key, Rate Limit, 원본 저장은 🛠️ 실제로 할 때에 정리했어요",
                 f"데이터: USGS Earthquake Hazards Program의 FDSN Event API 응답 (퍼블릭 도메인). 2024-01-01~2024-01-08, 규모 4.5 이상. {saved}에 <code>examples/api_collect/save_usgs.py</code>로 받아 <code>data/usgs/</code>에 저장한 스냅샷이고, 빌드는 이 스냅샷을 돌려주는 <code>usgs_replay.py</code>로 실행했어요. <code>collect_api.py</code>를 직접 실행하면 실제 USGS에 요청해요",
                 "연습 서버: <code>examples/api_collect/fake_server.py</code> (점검 화면, 503, 429, 느린 응답을 일부러 내는 이 노트용 서버, 이 PC 안에서만 열림)",
                 "결과 값: <code>tools/pages/api_collection.py</code>가 코드를 실제로 실행해 만든 <code>topics/backend/api-collection-data.js</code>",
                 "공식 문서: <a href=\"https://earthquake.usgs.gov/fdsnws/event/1/\" target=\"_blank\">USGS FDSN Event API</a>, <a href=\"https://requests.readthedocs.io/en/latest/user/quickstart/\" target=\"_blank\">Requests Quickstart</a>, <a href=\"https://requests.readthedocs.io/en/latest/user/advanced/#timeouts\" target=\"_blank\">Requests Timeouts</a>, <a href=\"https://developer.mozilla.org/en-US/docs/Web/HTTP/Status\" target=\"_blank\">MDN HTTP 상태 코드</a>, <a href=\"https://pandas.pydata.org/docs/reference/api/pandas.json_normalize.html\" target=\"_blank\">pandas json_normalize</a>, <a href=\"https://dev.socrata.com/docs/queries/offset.html\" target=\"_blank\">Socrata OFFSET</a>"])
print("ok")
