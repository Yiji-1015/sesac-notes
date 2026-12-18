window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import hashlib",
   "s": 3
  },
  {
   "t": "import os",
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
   "t": "import fake_server",
   "s": 1
  },
  {
   "t": "BASE, _server = fake_server.start()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 요청 만들기",
   "s": 1
  },
  {
   "t": "ENDPOINT = \"/v1/visits\"",
   "s": 1
  },
  {
   "t": "params = {\"date\": \"2026-12-17\", \"room\": \"제1열람실\", \"limit\": 3, \"offset\": 0, \"order\": \"visit_id\"}",
   "s": 1
  },
  {
   "t": "r = requests.get(BASE + ENDPOINT, params=params, timeout=(3, 5))  # (연결, 읽기) 제한 시간",
   "s": 1
  },
  {
   "t": "first = r.json()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 응답 확인하기",
   "s": 2
  },
  {
   "t": "def check(r):",
   "s": 2
  },
  {
   "t": "    rec = {\"http_status\": r.status_code, \"content_type\": r.headers.get(\"Content-Type\", \"\").split(\";\")[0]}",
   "s": 2
  },
  {
   "t": "    if r.status_code == 204:  # 본문 없는 정상 응답: 0건",
   "s": 2
  },
  {
   "t": "        return {**rec, \"status\": \"empty\", \"count\": 0}",
   "s": 2
  },
  {
   "t": "    if r.status_code != 200:",
   "s": 2
  },
  {
   "t": "        return {**rec, \"status\": \"failed\", \"count\": None, \"reason\": f\"HTTP {r.status_code}\"}",
   "s": 2
  },
  {
   "t": "    if rec[\"content_type\"] != \"application/json\":",
   "s": 2
  },
  {
   "t": "        return {**rec, \"status\": \"failed\", \"count\": None, \"reason\": \"JSON이 아님\"}",
   "s": 2
  },
  {
   "t": "    body = r.json()",
   "s": 2
  },
  {
   "t": "    if not isinstance(body.get(\"items\"), list):",
   "s": 2
  },
  {
   "t": "        return {**rec, \"status\": \"failed\", \"count\": None, \"reason\": \"items 목록이 없음\"}",
   "s": 2
  },
  {
   "t": "    n = len(body[\"items\"])",
   "s": 2
  },
  {
   "t": "    return {**rec, \"status\": \"success\" if n else \"empty\", \"count\": n}",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "checks = {d: check(requests.get(BASE + ENDPOINT, params={\"date\": d}, timeout=(3, 5)))",
   "s": 2
  },
  {
   "t": "          for d in [\"2026-12-17\", \"2026-12-25\", \"2026-12-20\"]}",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 받은 그대로 저장하기",
   "s": 3
  },
  {
   "t": "RAW = HERE / \"out\" / \"raw\"",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "def save_raw(r, name):",
   "s": 3
  },
  {
   "t": "    path = RAW / name",
   "s": 3
  },
  {
   "t": "    path.parent.mkdir(parents=True, exist_ok=True)",
   "s": 3
  },
  {
   "t": "    with path.open(\"xb\") as f:  # x: 이미 있으면 FileExistsError. 덮어쓰지 않아요",
   "s": 3
  },
  {
   "t": "        f.write(r.content)  # 해석하기 전의 바이트 그대로",
   "s": 3
  },
  {
   "t": "    return {\"raw_path\": path.relative_to(HERE).as_posix(), \"bytes\": len(r.content),",
   "s": 3
  },
  {
   "t": "            \"sha256\": hashlib.sha256(r.content).hexdigest()}",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "saved = save_raw(r, \"visits_2026-12-17_room1_p1.json\")",
   "s": 3
  },
  {
   "t": "try:",
   "s": 3
  },
  {
   "t": "    save_raw(r, \"visits_2026-12-17_room1_p1.json\")",
   "s": 3
  },
  {
   "t": "    second_save = \"저장됨\"",
   "s": 3
  },
  {
   "t": "except FileExistsError as e:",
   "s": 3
  },
  {
   "t": "    second_save = type(e).__name__",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 여러 쪽(Pagination)으로 나눠 받기",
   "s": 4
  },
  {
   "t": "def fetch_all(date, limit=5, order=\"visit_id\"):",
   "s": 4
  },
  {
   "t": "    items, pages, offset = [], [], 0",
   "s": 4
  },
  {
   "t": "    while True:",
   "s": 4
  },
  {
   "t": "        p = {\"date\": date, \"limit\": limit, \"offset\": offset}",
   "s": 4
  },
  {
   "t": "        if order:",
   "s": 4
  },
  {
   "t": "            p[\"order\"] = order  # 쪽이 바뀌어도 순서가 같아야 해요",
   "s": 4
  },
  {
   "t": "        body = requests.get(BASE + ENDPOINT, params=p, timeout=(3, 5)).json()",
   "s": 4
  },
  {
   "t": "        items += body[\"items\"]",
   "s": 4
  },
  {
   "t": "        pages.append({\"offset\": offset, \"got\": len(body[\"items\"])})",
   "s": 4
  },
  {
   "t": "        offset += limit",
   "s": 4
  },
  {
   "t": "        if not body[\"items\"] or offset >= body[\"total\"]:",
   "s": 4
  },
  {
   "t": "            return items, pages, body[\"total\"]",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "items, pages, total = fetch_all(\"2026-12-17\")",
   "s": 4
  },
  {
   "t": "unique = len({it[\"visit_id\"] for it in items})",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 오류와 Timeout 나누기",
   "s": 5
  },
  {
   "t": "RETRY = {429, 500, 502, 503, 504}  # 기다리면 나아질 수 있는 응답",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "def get_with_retry(path, params, tries=3, timeout=(2, 1)):",
   "s": 5
  },
  {
   "t": "    log = []",
   "s": 5
  },
  {
   "t": "    for attempt in range(1, tries + 1):",
   "s": 5
  },
  {
   "t": "        try:",
   "s": 5
  },
  {
   "t": "            r = requests.get(BASE + path, params=params, timeout=timeout)",
   "s": 5
  },
  {
   "t": "        except requests.Timeout as e:",
   "s": 5
  },
  {
   "t": "            log.append(type(e).__name__)",
   "s": 5
  },
  {
   "t": "            wait = 0.2 * 2 ** (attempt - 1)  # 0.2초, 0.4초 … 점점 길게",
   "s": 5
  },
  {
   "t": "        else:",
   "s": 5
  },
  {
   "t": "            log.append(r.status_code)",
   "s": 5
  },
  {
   "t": "            if r.status_code not in RETRY:",
   "s": 5
  },
  {
   "t": "                return r, log  # 성공이거나, 다시 해도 같을 오류",
   "s": 5
  },
  {
   "t": "            wait = float(r.headers.get(\"Retry-After\", 0.2 * 2 ** (attempt - 1)))",
   "s": 5
  },
  {
   "t": "        if attempt < tries:",
   "s": 5
  },
  {
   "t": "            time.sleep(wait)",
   "s": 5
  },
  {
   "t": "    return None, log",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "cases = {d: get_with_retry(ENDPOINT, {\"date\": d}) for d in [\"2026-12-18\", \"2026-12-21\", \"2026-12-19\"]}",
   "s": 5
  },
  {
   "t": "cases[\"없는 경로\"] = get_with_retry(\"/v1/visit\", {\"date\": \"2026-12-17\"})",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "# ⑥ 키는 환경변수에서 읽기",
   "s": 6
  },
  {
   "t": "os.environ.setdefault(\"GARAM_API_KEY\", \"practice-key-1234\")  # 연습 서버용 가짜 키. 실제 키는 코드에 적지 않아요",
   "s": 6
  },
  {
   "t": "no_key = requests.get(BASE + \"/v1/members\", timeout=(3, 5))",
   "s": 6
  },
  {
   "t": "headers = {\"X-Api-Key\": os.environ[\"GARAM_API_KEY\"]}",
   "s": 6
  },
  {
   "t": "with_key = requests.get(BASE + \"/v1/members\", headers=headers, timeout=(3, 5))",
   "s": 6
  },
  {
   "t": "log_row = {\"url\": with_key.url, \"http_status\": with_key.status_code, \"auth\": \"X-Api-Key 헤더 (값은 남기지 않음)\"}",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "print(saved, len(items), unique, {k: v[1] for k, v in cases.items()}, log_row)",
   "s": 6
  }
 ],
 "names": {
  "1": "요청 만들기",
  "2": "응답 확인하기",
  "3": "받은 그대로 저장하기",
  "4": "여러 쪽(Pagination)으로 나눠 받기",
  "5": "오류와 Timeout 나누기",
  "6": "키는 환경변수에서 읽기"
 },
 "range": [
  1,
  6
 ],
 "outs": {
  "server": {
   "title": "연습 서버가 재현하는 상황",
   "cols": [
    "요청",
    "서버의 응답",
    "실제로는 언제"
   ],
   "rows": [
    [
     "<code>/v1/visits?date=2026-12-17</code>",
     "200, JSON 이용 기록 23건",
     "정상"
    ],
    [
     "<code>date=2026-12-25</code>",
     "204, 본문 없음",
     "그날 데이터가 없음(휴관)"
    ],
    [
     "<code>date=2026-12-20</code>",
     "200, 그런데 본문이 HTML 안내문",
     "점검 화면, 로그인 페이지, 프록시 오류 페이지"
    ],
    [
     "<code>date=2026-12-18</code>",
     "첫 요청 503, 다음부터 200",
     "서버 일시 장애"
    ],
    [
     "<code>date=2026-12-21</code>",
     "첫 요청 429 + <code>Retry-After: 1</code>, 다음부터 200",
     "요청이 너무 많음(Rate Limit)"
    ],
    [
     "<code>date=2026-12-19</code>",
     "1.5초 뒤에 응답",
     "느린 서버, 끊긴 네트워크"
    ],
    [
     "<code>/v1/members</code>",
     "<code>X-Api-Key</code>가 맞으면 200, 아니면 401",
     "키가 필요한 API"
    ]
   ],
   "notes": [
    "<code>examples/api_collect/fake_server.py</code>가 이 PC 안(127.0.0.1)에 띄우는 가상의 가람 도서관 API예요. 실제 공개 API(날씨, 지진, 공공데이터)도 같은 상황을 만들어요."
   ]
  },
  "why": {
   "title": "상태 코드만 보고 판단하면",
   "cols": [
    "요청",
    "HTTP 상태",
    "상태 코드만 보면",
    "본문까지 보면"
   ],
   "rows": [
    [
     "<code>date=2026-12-17</code>",
     200,
     "성공",
     "성공, 23건"
    ],
    [
     "<code>date=2026-12-20</code>",
     200,
     "성공",
     "<span class=\"bad\">실패: 데이터가 아니라 점검 안내 HTML</span>"
    ],
    [
     "<code>date=2026-12-25</code>",
     204,
     "성공",
     "성공, 0건"
    ]
   ],
   "notes": [
    "세 응답 모두 오류가 아니라서 <code>raise_for_status()</code>를 통과해요. 점검 안내를 데이터로 저장하면, 나중에 읽는 쪽에서야 문제가 드러나요."
   ]
  },
  "s1": {
   "title": "① 만든 요청과 첫 응답",
   "lines": [
    [
     "r.url → http://127.0.0.1:포트/v1/visits?date=2026-12-17&room=%EC%A0%9C1%EC%97%B4%EB%9E%8C%EC%8B%A4&limit=3&offset=0&order=visit_id",
     1
    ],
    [
     "r.status_code → 200",
     2
    ],
    [
     "first['total'] → 5,  len(first['items']) → 3",
     3
    ],
    [
     "first['items'][0] → {\"visit_id\": \"V-1217-001\", \"room\": \"제1열람실\", \"seat\": \"B-23\", \"entered_at\": \"2026-12-17T12:39:00+09:00\", \"left_at\": \"2026-12-17T15:14:00+09:00\"}",
     4
    ]
   ],
   "notes": [
    "사전으로 준 조건이 <code>?키=값&amp;…</code>로 붙었어요. 한국어 <code>제1열람실</code>은 <code>%EC%A0%9C1…</code>로 바뀌었어요(퍼센트 인코딩). URL에는 영문, 숫자와 몇몇 기호만 쓸 수 있어서 requests가 대신 바꿔 줘요.",
    "200은 서버가 요청을 처리했다는 뜻이에요(②에서 이것만으로는 부족함을 봐요).",
    "조건에 맞는 기록은 모두 5건이고, <code>limit=3</code>이라서 이번 응답에는 3건만 왔어요. 나머지는 ④에서 받아요.",
    "기록 하나예요. <code>left_at</code>이 <code>null</code>이면 아직 나가지 않은 이용이에요."
   ]
  },
  "s2": {
   "title": "② 세 응답을 check로 판정",
   "cols": [
    "요청",
    "http_status",
    "content_type",
    "status",
    "count",
    "reason"
   ],
   "rows": [
    [
     "<code>date=2026-12-17</code>",
     200,
     "<code>application/json</code>",
     "<b>success</b>",
     "<code>23</code>",
     ""
    ],
    [
     "<code>date=2026-12-25</code>",
     204,
     "<code>(없음)</code>",
     "<b>empty</b>",
     "<code>0</code>",
     ""
    ],
    [
     "<code>date=2026-12-20</code>",
     200,
     "<code>text/html</code>",
     "<b>failed</b>",
     "<code>None</code>",
     "JSON이 아님"
    ]
   ],
   "notes": [
    "204는 본문이 없어서 JSON으로 읽지 않고 바로 0건(<code>empty</code>)이에요.",
    "점검 중 응답은 200이지만 <code>Content-Type</code>이 <code>text/html</code>이라 실패예요. 실패의 <code>count</code>는 0이 아니라 <code>None</code>(모름)이에요. 0건과 모름은 다른 결과예요."
   ]
  },
  "s3": {
   "title": "③ 원본 저장",
   "lines": [
    [
     "raw_path → out/raw/visits_2026-12-17_room1_p1.json",
     1
    ],
    [
     "bytes → 526",
     2
    ],
    [
     "sha256 → 7a6c561ae26982cb…",
     3,
     "newf"
    ],
    [
     "같은 이름으로 한 번 더 → FileExistsError",
     4,
     "bad"
    ]
   ],
   "notes": [
    "해석(<code>.json()</code>)한 결과가 아니라 서버가 보낸 바이트 그대로예요. 나중에 읽는 방법을 고쳐도 원본에서 다시 시작할 수 있어요.",
    "바이트 수예요.",
    "내용으로 만든 지문(SHA-256)이에요. 한 바이트만 달라져도 값이 바뀌어서, 나중에 파일이 그대로인지 확인할 때 써요(<a href=\"collection-pipeline.html\">수집 파이프라인</a>).",
    "<code>\"xb\"</code>로 열어서, 이미 있는 원본을 덮어쓰지 못하고 멈춰요."
   ]
  },
  "s4": {
   "title": "④ 5건씩 받기 (전체 23건)",
   "cols": [
    "요청",
    "offset",
    "받은 건수"
   ],
   "rows": [
    [
     "1번째",
     0,
     5
    ],
    [
     "2번째",
     5,
     5
    ],
    [
     "3번째",
     10,
     5
    ],
    [
     "4번째",
     15,
     5
    ],
    [
     "5번째",
     20,
     3
    ]
   ],
   "notes": [
    "모두 23건을 받았고 서로 다른 <code>visit_id</code>도 23개예요. 마지막 쪽은 3건이라 <code>offset</code>이 전체를 넘어서 멈췄어요."
   ]
  },
  "try_order": {
   "title": "order 없이 같은 방법으로 받으면",
   "lines": [
    [
     "받은 건수 → 23",
     1
    ],
    [
     "서로 다른 visit_id → 11",
     2,
     "bad"
    ],
    [
     "빠진 기록 → 12건",
     3,
     "bad"
    ]
   ],
   "notes": [
    "건수만 보면 다 받은 것 같아요.",
    "하지만 12건은 두 번 받았고, 그만큼 한 번도 못 받은 기록이 있어요.",
    "순서를 정하지 않으면 서버가 요청마다 순서를 다르게 줄 수 있어요(DB에서 <code>ORDER BY</code> 없이 자르는 것과 같아요). 그래서 쪽 나누기에는 바뀌지 않는 정렬 기준을 같이 보내요."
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
     "일시 장애 (date=2026-12-18)",
     "<code>503</code> → <code>200</code>",
     "<b>200</b>"
    ],
    [
     "요청 제한 (date=2026-12-21)",
     "<code>429</code> → <code>200</code>",
     "<b>200</b>"
    ],
    [
     "느린 응답 (date=2026-12-19)",
     "<code>ReadTimeout</code> → <code>ReadTimeout</code> → <code>ReadTimeout</code>",
     "<span class=\"bad\">실패 (None)</span>"
    ],
    [
     "없는 경로 (/v1/visit)",
     "<code>404</code>",
     "<b>404</b>"
    ]
   ],
   "notes": [
    "503은 0.2초 쉬고 다시 보내 성공했어요. 429는 서버가 <code>Retry-After: 1</code>로 1초 뒤에 오라고 해서 그만큼 기다렸어요.",
    "서버가 1.5초 걸리는데 읽기 제한이 1초라 세 번 모두 <code>ReadTimeout</code>이에요. 상한(3번)이 있어서 끝없이 기다리지 않아요.",
    "404는 다시 보내도 같은 답이라 바로 돌려줬어요. 주소나 조건을 고쳐야 하는 오류예요."
   ]
  },
  "s6": {
   "title": "⑥ 키가 필요한 요청",
   "lines": [
    [
     "키 없이 → 401 {\"error\": \"invalid api key\"}",
     1,
     "bad"
    ],
    [
     "X-Api-Key 헤더와 함께 → 200",
     2
    ],
    [
     "남기는 기록 → {\"url\": \"http://127.0.0.1:포트/v1/members\", \"http_status\": 200, \"auth\": \"X-Api-Key 헤더 (값은 남기지 않음)\"}",
     3,
     "newf"
    ]
   ],
   "notes": [
    "401은 \"누구인지 확인할 수 없다\"예요. 키를 고치기 전에는 다시 보내도 같아서 ⑤의 재시도 대상이 아니에요.",
    "키는 URL이 아니라 헤더로 보내요. URL은 서버 로그, 브라우저 기록에 그대로 남거든요.",
    "기록에는 어떤 방식으로 인증했는지만 적고 키 값은 적지 않아요."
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
     "② 판정",
     "2026-12-17: success, 2026-12-25: empty, 2026-12-20: failed"
    ],
    [
     "③ 원본",
     "<code>out/raw/visits_2026-12-17_room1_p1.json</code> (526 바이트)"
    ],
    [
     "④ 여러 쪽",
     "5번 요청해 23건, 겹침 없음"
    ],
    [
     "⑤ 재시도",
     "성공 2개, 바로 멈춤 1개, 실패 1개"
    ],
    [
     "⑥ 인증",
     "키 없이 401, 헤더로 200"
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
   "requests.get"
  ],
  [
   2,
   "확인",
   "상태, 형식, 구조",
   "success / empty / failed"
  ],
  [
   3,
   "저장",
   "받은 그대로",
   "덮어쓰기 금지"
  ],
  [
   4,
   "여러 쪽",
   "limit, offset",
   "정렬 고정"
  ],
  [
   5,
   "오류",
   "다시 할 것과 멈출 것",
   "Timeout, 429"
  ],
  [
   6,
   "키",
   "환경변수, 헤더",
   "기록에서 빼기"
  ]
 ],
 "env": "Python 3.13.16, requests 2.34.2"
};
