window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 2
  },
  {
   "t": "import sys",
   "s": 2
  },
  {
   "t": "import time",
   "s": 5
  },
  {
   "t": "import pandas as pd",
   "s": 4
  },
  {
   "t": "import requests",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "USGS = \"https://earthquake.usgs.gov/fdsnws/event/1\"",
   "s": 1
  },
  {
   "t": "WEEK = {\"format\": \"geojson\", \"starttime\": \"2024-01-01\", \"endtime\": \"2024-01-08\", \"minmagnitude\": 4.5}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 요청 보내고 JSON 읽기",
   "s": 1
  },
  {
   "t": "r = requests.get(USGS + \"/query\", params={**WEEK, \"limit\": 3, \"orderby\": \"time-asc\"}, timeout=(3, 30))",
   "s": 1
  },
  {
   "t": "body = r.json()  # JSON 글자 → dict",
   "s": 1
  },
  {
   "t": "quakes = body[\"features\"]  # 데이터는 features 안에 있어요",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 데이터가 왔는지 확인하기",
   "s": 2
  },
  {
   "t": "HERE = Path(__file__).resolve().parent",
   "s": 2
  },
  {
   "t": "sys.path.insert(0, str(HERE))",
   "s": 2
  },
  {
   "t": "import fake_server  # 점검 화면 같은 실패를 일부러 내는 연습 서버",
   "s": 2
  },
  {
   "t": "PRACTICE, _server = fake_server.start()",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def what_came(r):",
   "s": 2
  },
  {
   "t": "    if r.status_code != 200:",
   "s": 2
  },
  {
   "t": "        return f\"오류 {r.status_code}\"",
   "s": 2
  },
  {
   "t": "    if not r.headers.get(\"Content-Type\", \"\").startswith(\"application/json\"):",
   "s": 2
  },
  {
   "t": "        return \"데이터가 아님\"  # 200이어도 본문이 JSON이 아닐 수 있어요",
   "s": 2
  },
  {
   "t": "    return f\"{len(r.json()['features'])}건\"",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "checks = {\"정상\": what_came(r),",
   "s": 2
  },
  {
   "t": "          \"규모 9 이상\": what_came(requests.get(USGS + \"/query\", params={**WEEK, \"minmagnitude\": 9}, timeout=(3, 30))),",
   "s": 2
  },
  {
   "t": "          \"잘못된 조건\": what_came(requests.get(USGS + \"/query\", params={**WEEK, \"limit\": \"abc\"}, timeout=(3, 30))),",
   "s": 2
  },
  {
   "t": "          \"점검 중\": what_came(requests.get(PRACTICE + \"/maintenance\", timeout=(3, 5)))}",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 여러 쪽(Pagination)으로 나눠 받기",
   "s": 3
  },
  {
   "t": "total = requests.get(USGS + \"/count\", params=WEEK, timeout=(3, 30)).json()[\"count\"]",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "def fetch_all(total, limit=50):",
   "s": 3
  },
  {
   "t": "    quakes, pages = [], []",
   "s": 3
  },
  {
   "t": "    for offset in range(1, total + 1, limit):  # USGS는 offset이 1부터 시작해요",
   "s": 3
  },
  {
   "t": "        p = {**WEEK, \"limit\": limit, \"offset\": offset, \"orderby\": \"time-asc\"}  # 쪽이 바뀌어도 순서가 같게",
   "s": 3
  },
  {
   "t": "        page = requests.get(USGS + \"/query\", params=p, timeout=(3, 30)).json()",
   "s": 3
  },
  {
   "t": "        quakes += page[\"features\"]",
   "s": 3
  },
  {
   "t": "        pages.append({\"offset\": offset, \"got\": len(page[\"features\"])})",
   "s": 3
  },
  {
   "t": "    return quakes, pages",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "all_quakes, pages = fetch_all(total)",
   "s": 3
  },
  {
   "t": "unique = len({q[\"id\"] for q in all_quakes})",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 표로 만들기",
   "s": 4
  },
  {
   "t": "flat = pd.json_normalize(all_quakes)  # 중첩된 키를 properties.mag 같은 열로 펼쳐요",
   "s": 4
  },
  {
   "t": "table = pd.DataFrame({\"time\": pd.to_datetime(flat[\"properties.time\"], unit=\"ms\", utc=True),  # 1970년부터 ms → 시각",
   "s": 4
  },
  {
   "t": "                      \"mag\": flat[\"properties.mag\"],",
   "s": 4
  },
  {
   "t": "                      \"place\": flat[\"properties.place\"],",
   "s": 4
  },
  {
   "t": "                      \"depth_km\": flat[\"geometry.coordinates\"].str[2]})  # [경도, 위도, 깊이]의 세 번째",
   "s": 4
  },
  {
   "t": "table[\"region\"] = table[\"place\"].str.split(\", \").str[-1]  # \"… of Saipan, Northern Mariana Islands\" → 쉼표 뒤",
   "s": 4
  },
  {
   "t": "table[\"region\"] = table[\"region\"].str.replace(r\" (Earthquake|region)$\", \"\", regex=True)  # \"Japan Earthquake\", \"Japan region\" → \"Japan\"",
   "s": 4
  },
  {
   "t": "by_region = (table.groupby(\"region\").agg(quakes=(\"mag\", \"count\"), avg_mag=(\"mag\", \"mean\"), max_mag=(\"mag\", \"max\"))",
   "s": 4
  },
  {
   "t": "             .sort_values(\"quakes\", ascending=False, kind=\"stable\").head(5).round(2))",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 오류 다루기",
   "s": 5
  },
  {
   "t": "RETRY = {429, 500, 502, 503, 504}  # 잠시 뒤 다시 보내면 나아질 수 있는 응답",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "def get_with_retry(url, params=None, tries=3, timeout=(3, 30)):",
   "s": 5
  },
  {
   "t": "    tried = []",
   "s": 5
  },
  {
   "t": "    for _ in range(tries):",
   "s": 5
  },
  {
   "t": "        try:",
   "s": 5
  },
  {
   "t": "            r = requests.get(url, params=params, timeout=timeout)",
   "s": 5
  },
  {
   "t": "        except requests.Timeout:",
   "s": 5
  },
  {
   "t": "            tried.append(\"Timeout\")",
   "s": 5
  },
  {
   "t": "        else:",
   "s": 5
  },
  {
   "t": "            tried.append(r.status_code)",
   "s": 5
  },
  {
   "t": "            if r.status_code not in RETRY:",
   "s": 5
  },
  {
   "t": "                return r, tried  # 성공이거나, 다시 해도 같을 오류",
   "s": 5
  },
  {
   "t": "        time.sleep(1)",
   "s": 5
  },
  {
   "t": "    return None, tried",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "cases = {\"일시 장애\": get_with_retry(PRACTICE + \"/unavailable\"),",
   "s": 5
  },
  {
   "t": "         \"요청이 너무 많음\": get_with_retry(PRACTICE + \"/busy\"),",
   "s": 5
  },
  {
   "t": "         \"느린 응답\": get_with_retry(PRACTICE + \"/slow\", timeout=(2, 1)),",
   "s": 5
  },
  {
   "t": "         \"잘못된 조건\": get_with_retry(USGS + \"/query\", {**WEEK, \"limit\": \"abc\"})}",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "print(by_region, {k: v[1] for k, v in cases.items()})",
   "s": 5
  }
 ],
 "names": {
  "1": "요청 보내고 JSON 읽기",
  "2": "데이터가 왔는지 확인하기",
  "3": "여러 쪽(Pagination)으로 나눠 받기",
  "4": "표로 만들기",
  "5": "오류 다루기"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "why": {
   "title": "2024년 1월 첫 주의 규모 4.5 이상 지진을 3건만 요청하면 오는 JSON (첫 번째만 펼침)",
   "lines": [
    "{",
    "  \"type\": \"FeatureCollection\",",
    [
     "  \"metadata\": {\"title\": \"USGS Earthquakes\", \"status\": 200, \"limit\": 3, \"offset\": 1},",
     1
    ],
    [
     "  \"features\": [",
     2
    ],
    [
     "    {\"type\": \"Feature\", \"id\": \"us6000m0w6\",",
     2
    ],
    [
     "     \"properties\": {\"mag\": 4.7, \"place\": \"272 km N of Saipan, Northern Mariana Islands\", \"time\": 1704069429096, … 키 23개 더},",
     3
    ],
    [
     "     \"geometry\": {\"type\": \"Point\", \"coordinates\": [145.4596, 17.6625, 384.941]}},",
     4
    ],
    "    … 지진 2개 더",
    "  ]",
    "}"
   ],
   "notes": [
    "응답에 대한 정보예요. 한 번에 <code>limit</code>=3건, <code>offset</code>=1번째부터 줬다는 것만 있고, 조건에 맞는 지진이 모두 몇 건인지는 없어요.",
    "실제 데이터는 <code>features</code> 목록 안에 있어요. 지진 하나가 <code>Feature</code> 하나예요.",
    "규모(<code>mag</code>), 장소(<code>place</code>), 시각(<code>time</code>)이 <code>properties</code> 안에 한 겹 더 들어 있어요(중첩). 시각은 1970-01-01부터 센 밀리초라서 이대로는 날짜로 읽을 수 없어요. <code>1704069429096</code>은 2024-01-01 00:37(UTC)이에요.",
    "<code>coordinates</code>는 [경도, 위도, 깊이(km)] 순서예요. GeoJSON이라는 형식의 약속이에요(<a href=\"data-formats.html\">데이터 형식</a> ⑤)."
   ]
  },
  "s1": {
   "title": "① 만든 요청과 읽은 JSON",
   "lines": [
    [
     "r.url → https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2024-01-01&endtime=2024-01-08&minmagnitude=4.5&limit=3&orderby=time-asc",
     1
    ],
    [
     "r.status_code → 200",
     2
    ],
    [
     "list(body) → ['type', 'metadata', 'features', 'bbox']",
     3
    ],
    [
     "len(quakes) → 3,  quakes[0]['properties']['mag'] → 4.7",
     3
    ]
   ],
   "notes": [
    "사전으로 준 조건이 <code>?키=값&amp;…</code>로 붙었어요. 순서는 사전에 적은 대로예요. 값 안에 한국어나 공백 같은 글자가 있으면 requests가 <code>%EC%A0…</code> 같은 글자로 바꿔 줘요(퍼센트 인코딩).",
    "200은 서버가 요청을 처리했다는 뜻이에요. 받은 게 데이터인지는 ②에서 따로 봐요.",
    "<code>r.json()</code>이 JSON 글자를 파이썬 dict로 바꿨어요. 데이터 자리는 <code>features</code>이고, 그 안으로 <code>[0]['properties']['mag']</code>처럼 한 겹씩 들어가 값을 꺼내요. <code>bbox</code>는 결과 전체가 든 범위(경도, 위도, 깊이의 최솟값과 최댓값)예요."
   ]
  },
  "s2": {
   "title": "② 네 응답을 what_came으로 판정",
   "cols": [
    "경우",
    "요청",
    "상대",
    "상태 코드",
    "Content-Type",
    "what_came 결과"
   ],
   "rows": [
    [
     "정상",
     "<code>limit=3</code>",
     "USGS",
     200,
     "<code>application/json</code>",
     "<b>3건</b>"
    ],
    [
     "규모 9 이상",
     "<code>minmagnitude=9</code>",
     "USGS",
     200,
     "<code>application/json</code>",
     "<b>0건</b>"
    ],
    [
     "잘못된 조건",
     "<code>limit=abc</code>",
     "USGS",
     400,
     "<code>text/plain</code>",
     "<span class=\"bad\">오류 400</span>"
    ],
    [
     "점검 중",
     "<code>/maintenance</code>",
     "연습 서버",
     200,
     "<code>text/html</code>",
     "<span class=\"bad\">데이터가 아님</span>"
    ]
   ],
   "notes": [
    "규모 9 이상은 그 주에 없었어요. USGS는 결과가 없어도 200과 빈 <code>features</code>로 답해요. 오류가 아니라 0건이에요. API에 따라 <code>204 No Content</code>(본문 없음)로 답하기도 해요.",
    "<code>limit</code>에 숫자가 아닌 값을 주면 400(잘못된 요청)이에요. 본문은 JSON이 아니라 글자 안내문이고, 이유가 적혀 있어요: <code>Bad limit value &quot;abc&quot;. Valid values are 0 &lt;= limit &lt;= 20000</code>",
    "점검 중은 실제 USGS로는 일부러 만들 수 없어서 연습 서버로 재현했어요. 상태 코드는 200인데 본문이 \"시스템 점검 중입니다\"라는 HTML이에요. 상태 코드만 보면 성공이라 <code>raise_for_status()</code>도 통과해요. <code>Content-Type</code>까지 봐야 데이터가 아님을 알 수 있어요."
   ]
  },
  "s3": {
   "title": "③ /count로 전체 178건을 알고, 50건씩 받기",
   "cols": [
    "요청",
    "offset",
    "받은 건수"
   ],
   "rows": [
    [
     "1번째",
     1,
     50
    ],
    [
     "2번째",
     51,
     50
    ],
    [
     "3번째",
     101,
     50
    ],
    [
     "4번째",
     151,
     28
    ]
   ],
   "notes": [
    "4번 요청해서 모두 178건을 받았고, 서로 다른 <code>id</code>도 178개예요. 빠지거나 두 번 받은 지진이 없어요."
   ]
  },
  "s4rows": {
   "title": "④ json_normalize로 펼친 30열 중 필요한 것만 골라 만든 표 (규모 큰 순 세 행)",
   "cols": [
    "time (UTC)",
    "mag",
    "place",
    "depth_km",
    "region"
   ],
   "rows": [
    [
     "01-01 07:10",
     7.5,
     "2024 Noto Peninsula, Japan Earthquake",
     "10.0",
     "Japan"
    ],
    [
     "01-01 07:18",
     6.2,
     "8 km SW of Anamizu, Japan",
     "10.0",
     "Japan"
    ],
    [
     "01-01 07:06",
     5.8,
     "42 km NE of Anamizu, Japan",
     "10.0",
     "Japan"
    ]
   ],
   "notes": [
    "<code>json_normalize</code>가 중첩된 키를 <code>properties.mag</code>, <code>properties.place</code>, <code>properties.time</code>, <code>geometry.coordinates</code> 같은 열 30개로 펼쳤어요. 그중 네 개만 골랐어요.",
    "<code>time</code>은 밀리초 숫자를 <code>unit=\"ms\"</code>로 시각으로 바꾼 거예요. <code>depth_km</code>는 좌표 목록의 세 번째 값이에요."
   ]
  },
  "try_region": {
   "title": "지역 이름을 쉼표 뒤로만 자르면 (정리하는 줄을 빼고 실행)",
   "cols": [
    "region",
    "quakes",
    "avg_mag",
    "max_mag"
   ],
   "rows": [
    [
     "Japan",
     56,
     "4.83",
     "6.2"
    ],
    [
     "Indonesia",
     13,
     "4.71",
     "5.3"
    ],
    [
     "Northern Mariana Islands",
     7,
     "4.66",
     "5.0"
    ],
    [
     "Philippines",
     7,
     "4.70",
     "5.0"
    ],
    [
     "Papua New Guinea",
     6,
     "4.75",
     "5.2"
    ]
   ],
   "notes": [
    "Japan의 가장 큰 지진이 6.2로 나와요. 이 주에는 규모 7.5인 노토 반도 지진이 있었는데요. 그 지진의 <code>place</code>가 <code>\"2024 Noto Peninsula, Japan Earthquake\"</code>라서, 쉼표 뒤를 자르면 <code>Japan Earthquake</code>라는 다른 지역이 돼요. <code>Japan region</code>으로 적힌 지진도 따로 묶여요.",
    "실제 자료는 같은 것을 여러 이름으로 적기도 해요. 표를 만든 뒤에는 아는 사실(그 주의 가장 큰 지진)과 맞는지 한 번 대 보고, 이름을 정리하는 줄을 넣어요."
   ]
  },
  "s4": {
   "title": "④ 지역별로 묶으면 (지진이 많은 다섯 곳)",
   "cols": [
    "region",
    "quakes (지진 수)",
    "avg_mag (평균 규모)",
    "max_mag (가장 큰 규모)"
   ],
   "rows": [
    [
     "Japan",
     62,
     "4.85",
     "7.5"
    ],
    [
     "Indonesia",
     13,
     "4.71",
     "5.3"
    ],
    [
     "Northern Mariana Islands",
     7,
     "4.66",
     "5.0"
    ],
    [
     "Philippines",
     7,
     "4.70",
     "5.0"
    ],
    [
     "Papua New Guinea",
     6,
     "4.75",
     "5.2"
    ]
   ],
   "notes": [
    "이 쪽에서 처음에 만들고 싶던 표예요. 그 주 178건 중 62건이 일본이었어요. 1월 1일에 일본 노토 반도에서 규모 7.5 지진이 났던 주예요."
   ]
  },
  "s5": {
   "title": "⑤ get_with_retry 결과",
   "cols": [
    "상황",
    "시도마다 받은 것",
    "최종"
   ],
   "rows": [
    [
     "일시 장애 (연습 서버 <code>/unavailable</code>)",
     "<code>503</code> → <code>200</code>",
     "<b>200</b>"
    ],
    [
     "요청이 너무 많음 (연습 서버 <code>/busy</code>)",
     "<code>429</code> → <code>200</code>",
     "<b>200</b>"
    ],
    [
     "느린 응답 (연습 서버 <code>/slow</code>, 읽기 제한 1초)",
     "<code>Timeout</code> → <code>Timeout</code> → <code>Timeout</code>",
     "<span class=\"bad\">받지 못함 (None)</span>"
    ],
    [
     "잘못된 조건 (USGS <code>limit=abc</code>)",
     "<code>400</code>",
     "<b>400</b>"
    ]
   ],
   "notes": [
    "503(서버 일시 장애)과 429(요청이 너무 많음)는 1초 쉬고 다시 보내니 200이 왔어요.",
    "서버가 1.5초 걸리는데 읽기 제한이 1초라 세 번 모두 <code>Timeout</code>이에요. 횟수를 3번으로 정해 둬서 끝없이 기다리지 않고 멈췄어요.",
    "400은 요청이 틀렸다는 뜻이라 다시 보내도 같은 답이에요. 바로 돌려줬어요. 조건을 고쳐야 해요."
   ]
  },
  "final": {
   "title": "모든 단계를 실행한 뒤 남은 것",
   "cols": [
    "단계",
    "결과"
   ],
   "rows": [
    [
     "② 확인",
     "정상: 3건, 규모 9 이상: 0건, 잘못된 조건: 오류 400, 점검 중: 데이터가 아님"
    ],
    [
     "③ 여러 쪽",
     "4번 요청해 178건, 겹침 없음"
    ],
    [
     "④ 표",
     "Japan 62건, Indonesia 13건, Northern Mariana Islands 7건 …"
    ],
    [
     "⑤ 오류",
     "다시 보내서 받음 2개, 바로 멈춤 1개, 끝내 못 받음 1개"
    ]
   ],
   "notes": []
  }
 },
 "flow": [
  [
   1,
   "요청",
   "URL + 조건",
   "r.json()"
  ],
  [
   2,
   "확인",
   "상태 코드, 형식",
   "200이어도 확인"
  ],
  [
   3,
   "여러 쪽",
   "count, limit, offset",
   "offset은 1부터"
  ],
  [
   4,
   "표로",
   "json_normalize",
   "펼치고, 정리하고, 묶기"
  ],
  [
   5,
   "오류",
   "다시 할 것과 고칠 것",
   "Timeout, 429, 400"
  ]
 ],
 "env": "Python 3.13.5, requests 2.34.2, pandas 2.3.3"
};
