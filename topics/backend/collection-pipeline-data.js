window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import csv",
   "s": 4
  },
  {
   "t": "import hashlib",
   "s": 3
  },
  {
   "t": "import io",
   "s": 4
  },
  {
   "t": "import json",
   "s": 4
  },
  {
   "t": "import shutil",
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
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 설정과 실행 폴더",
   "s": 1
  },
  {
   "t": "CONFIG = {",
   "s": 1
  },
  {
   "t": "    \"run_id\": \"2026-12-18_0900\",  # 실행 하나의 이름 (보통은 실행 시각)",
   "s": 1
  },
  {
   "t": "    \"network\": False,  # 이 실행에서 외부로 나갈 수 있는지",
   "s": 1
  },
  {
   "t": "    \"sources\": [",
   "s": 1
  },
  {
   "t": "        {\"name\": \"loans\", \"mode\": \"snapshot\", \"path\": \"sources/loans_1217.csv\", \"kind\": \"csv\"},",
   "s": 1
  },
  {
   "t": "        {\"name\": \"visits\", \"mode\": \"snapshot\", \"path\": \"sources/visits_1225.json\", \"kind\": \"json\", \"list_key\": \"items\"},",
   "s": 1
  },
  {
   "t": "        {\"name\": \"reviews\", \"mode\": \"snapshot\", \"path\": \"sources/reviews.json\", \"kind\": \"json\", \"list_key\": \"reviews\"},",
   "s": 1
  },
  {
   "t": "        {\"name\": \"weather\", \"mode\": \"live\", \"url\": \"https://api.open-meteo.com/v1/forecast?latitude=37.57&longitude=126.98&hourly=temperature_2m\", \"kind\": \"json\"},",
   "s": 1
  },
  {
   "t": "    ],",
   "s": 1
  },
  {
   "t": "}",
   "s": 1
  },
  {
   "t": "RUN = HERE / \"out\" / \"runs\" / CONFIG[\"run_id\"]",
   "s": 1
  },
  {
   "t": "shutil.rmtree(RUN, ignore_errors=True)  # 연습용: 같은 이름의 실행을 새로 시작",
   "s": 1
  },
  {
   "t": "(RUN / \"raw\").mkdir(parents=True)",
   "s": 1
  },
  {
   "t": "(RUN / \"config.json\").write_text(json.dumps(CONFIG, ensure_ascii=False, indent=2), encoding=\"utf-8\")",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 수집기는 모두 같은 모양의 행을 돌려줘요",
   "s": 2
  },
  {
   "t": "def new_row(src):",
   "s": 2
  },
  {
   "t": "    return {\"source\": src[\"name\"], \"mode\": src[\"mode\"], \"status\": None, \"count\": None,",
   "s": 2
  },
  {
   "t": "            \"raw_path\": None, \"sha256\": None, \"reason\": None}",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def collect(src):",
   "s": 2
  },
  {
   "t": "    row = new_row(src)",
   "s": 2
  },
  {
   "t": "    if src[\"mode\"] == \"live\" and not CONFIG[\"network\"]:",
   "s": 2
  },
  {
   "t": "        return {**row, \"status\": \"not_run\", \"reason\": \"외부 연결 없음\"}",
   "s": 2
  },
  {
   "t": "    data = (HERE / src[\"path\"]).read_bytes()  # live였다면 여기서 requests.get(...).content",
   "s": 2
  },
  {
   "t": "    row = save_raw(row, data, Path(src.get(\"path\") or src[\"name\"]).name)",
   "s": 2
  },
  {
   "t": "    return validate(row, data, src)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 받은 그대로 저장하고 지문 남기기",
   "s": 3
  },
  {
   "t": "def save_raw(row, data, name):",
   "s": 3
  },
  {
   "t": "    path = RUN / \"raw\" / name",
   "s": 3
  },
  {
   "t": "    path.write_bytes(data)",
   "s": 3
  },
  {
   "t": "    return {**row, \"raw_path\": path.relative_to(RUN).as_posix(), \"sha256\": hashlib.sha256(data).hexdigest()}",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 내용 확인하기: success, empty, failed",
   "s": 4
  },
  {
   "t": "def validate(row, data, src):",
   "s": 4
  },
  {
   "t": "    try:",
   "s": 4
  },
  {
   "t": "        if src[\"kind\"] == \"csv\":",
   "s": 4
  },
  {
   "t": "            records = list(csv.DictReader(io.StringIO(data.decode(\"utf-8\"))))",
   "s": 4
  },
  {
   "t": "        else:",
   "s": 4
  },
  {
   "t": "            records = json.loads(data)[src[\"list_key\"]]",
   "s": 4
  },
  {
   "t": "    except (UnicodeDecodeError, json.JSONDecodeError, KeyError) as e:",
   "s": 4
  },
  {
   "t": "        return {**row, \"status\": \"failed\", \"reason\": type(e).__name__}  # count는 None: 몇 건인지 모름",
   "s": 4
  },
  {
   "t": "    return {**row, \"status\": \"success\" if records else \"empty\", \"count\": len(records)}",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "rows = [collect(src) for src in CONFIG[\"sources\"]]",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 실행 전체를 manifest로 남기기",
   "s": 5
  },
  {
   "t": "def overall(rows):",
   "s": 5
  },
  {
   "t": "    states = {r[\"status\"] for r in rows}",
   "s": 5
  },
  {
   "t": "    if states <= {\"success\", \"empty\"}:",
   "s": 5
  },
  {
   "t": "        return \"success\"",
   "s": 5
  },
  {
   "t": "    if \"success\" in states or \"empty\" in states:",
   "s": 5
  },
  {
   "t": "        return \"partial\"  # 일부만 받음",
   "s": 5
  },
  {
   "t": "    return \"incomplete\"  # 쓸 만한 결과가 없음",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "manifest = {\"run_id\": CONFIG[\"run_id\"], \"overall\": overall(rows), \"sources\": rows}",
   "s": 5
  },
  {
   "t": "(RUN / \"manifest.json\").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding=\"utf-8\")",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "# ⑥ 나중에 원본이 그대로인지 확인하기",
   "s": 6
  },
  {
   "t": "def verify(manifest):",
   "s": 6
  },
  {
   "t": "    result = {}",
   "s": 6
  },
  {
   "t": "    for r in manifest[\"sources\"]:",
   "s": 6
  },
  {
   "t": "        if r[\"raw_path\"]:",
   "s": 6
  },
  {
   "t": "            now = hashlib.sha256((RUN / r[\"raw_path\"]).read_bytes()).hexdigest()",
   "s": 6
  },
  {
   "t": "            result[r[\"source\"]] = \"같음\" if now == r[\"sha256\"] else \"바뀜\"",
   "s": 6
  },
  {
   "t": "    return result",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "before = verify(manifest)",
   "s": 6
  },
  {
   "t": "with (RUN / \"raw\" / \"loans_1217.csv\").open(\"a\", encoding=\"utf-8\") as f:",
   "s": 6
  },
  {
   "t": "    f.write(\"L-9999,00000,몰래 넣은 줄,2026-12-17T23:59:00\\n\")  # 누군가 원본을 고쳤다고 해 봐요",
   "s": 6
  },
  {
   "t": "after = verify(manifest)",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "# ⑦ 새로 생긴 것만 받기 (Watermark)",
   "s": 7
  },
  {
   "t": "STATE = RUN / \"state.json\"",
   "s": 7
  },
  {
   "t": "def incremental(path, state_file):",
   "s": 7
  },
  {
   "t": "    last = json.loads(state_file.read_text())[\"loans_last\"] if state_file.exists() else \"\"",
   "s": 7
  },
  {
   "t": "    records = list(csv.DictReader(io.StringIO((HERE / path).read_text(encoding=\"utf-8\"))))",
   "s": 7
  },
  {
   "t": "    new = [rec for rec in records if rec[\"borrowed_at\"] > last]  # ISO 형식 시각은 글자 비교로 순서가 맞아요",
   "s": 7
  },
  {
   "t": "    if new:",
   "s": 7
  },
  {
   "t": "        state_file.write_text(json.dumps({\"loans_last\": max(rec[\"borrowed_at\"] for rec in new)}))",
   "s": 7
  },
  {
   "t": "    return [rec[\"loan_id\"] for rec in new], last",
   "s": 7
  },
  {
   "t": "",
   "s": 7
  },
  {
   "t": "first_run = incremental(\"sources/loans_1217.csv\", STATE)",
   "s": 7
  },
  {
   "t": "second_run = incremental(\"sources/loans_1218.csv\", STATE)",
   "s": 7
  },
  {
   "t": "third_run = incremental(\"sources/loans_1218.csv\", STATE)",
   "s": 7
  },
  {
   "t": "",
   "s": 7
  },
  {
   "t": "print(manifest[\"overall\"], [(r[\"source\"], r[\"status\"], r[\"count\"]) for r in rows], after, second_run)",
   "s": 7
  }
 ],
 "names": {
  "1": "설정과 실행 폴더",
  "2": "수집기는 모두 같은 모양의 행을 돌려줘요",
  "3": "받은 그대로 저장하고 지문 남기기",
  "4": "내용 확인하기: success, empty, failed",
  "5": "실행 전체를 manifest로 남기기",
  "6": "나중에 원본이 그대로인지 확인하기",
  "7": "새로 생긴 것만 받기 (Watermark)"
 },
 "range": [
  1,
  7
 ],
 "outs": {
  "sources": {
   "title": "이번에 모을 출처 4개",
   "cols": [
    "이름",
    "가져오는 곳",
    "들어 있는 것"
   ],
   "rows": [
    [
     "loans",
     "<code>sources/loans_1217.csv</code>",
     "대출 기록 3건"
    ],
    [
     "visits",
     "<code>sources/visits_1225.json</code>",
     "휴관일이라 <code>items</code>가 빈 목록"
    ],
    [
     "reviews",
     "<code>sources/reviews.json</code>",
     "받다가 끊겨서 중간에 잘린 JSON"
    ],
    [
     "weather",
     "Open-Meteo 날씨 API",
     "이 실행 환경은 외부로 나갈 수 없어요"
    ]
   ],
   "notes": [
    "처음 셋은 이 노트용 가상의 가람 도서관 자료이고, 앞에서 이미 받아 둔 파일(snapshot)이에요."
   ]
  },
  "why": {
   "title": "출처를 차례로 읽기만 하는 반복문을 돌리면",
   "lines": [
    [
     "읽은 출처 → ['loans', 'visits']",
     1
    ],
    [
     "멈춘 곳 → reviews: JSONDecodeError",
     2,
     "bad"
    ],
    [
     "weather → 시도도 안 함",
     3,
     "bad"
    ]
   ],
   "notes": [
    "visits는 0건인데 오류가 없어서, 반복문은 \"잘 읽었다\"와 구분하지 못해요.",
    "잘린 JSON에서 프로그램 전체가 멈췄어요. 앞에서 받은 loans도 어디에 무엇이 남았는지 기록이 없어요.",
    "외부에 못 나가는 환경인지, 실패한 건지, 원래 0건인지 아무 흔적이 없어요."
   ]
  },
  "s1": {
   "title": "① 만들어진 실행 폴더",
   "lines": [
    [
     "RUN → out/runs/2026-12-18_0900/",
     1
    ],
    [
     "  config.json",
     2,
     "newf"
    ],
    [
     "  raw/",
     3
    ]
   ],
   "notes": [
    "실행마다 폴더 하나예요. 다음 실행이 이전 결과를 덮어쓰지 않아요.",
    "이번 실행이 어떤 설정으로 돌았는지 결과 옆에 함께 남겨요.",
    "받은 원본이 들어갈 곳이에요(③)."
   ]
  },
  "s2": {
   "title": "② collect(weather)",
   "lines": [
    "source → 'weather'",
    "mode → 'live'",
    "status → 'not_run'",
    "count → None",
    "raw_path → None",
    "sha256 → None",
    "reason → '외부 연결 없음'"
   ],
   "notes": [
    "실패(<code>failed</code>)가 아니라 <b>안 함</b>(<code>not_run</code>)이에요. 고칠 것은 API가 아니라 실행 환경이에요. 모든 출처가 같은 일곱 칸을 돌려주니, 출처가 늘어도 결과를 한 표로 모을 수 있어요."
   ]
  },
  "s3": {
   "title": "③ raw/ 에 남은 원본",
   "cols": [
    "source",
    "raw_path",
    "sha256 (앞 16자리)"
   ],
   "rows": [
    [
     "loans",
     "<code>raw/loans_1217.csv</code>",
     "<code>8abbb72028f310e8…</code>"
    ],
    [
     "visits",
     "<code>raw/visits_1225.json</code>",
     "<code>7f1296358a15eb50…</code>"
    ],
    [
     "reviews",
     "<code>raw/reviews.json</code>",
     "<code>7e2dc1b890d89aab…</code>"
    ]
   ],
   "notes": [
    "잘린 <code>reviews.json</code>도 원본으로 남았어요. 왜 실패했는지 나중에 열어 볼 수 있어요. 받지 않은 weather는 원본이 없어요."
   ]
  },
  "s4": {
   "title": "④ 출처별 결과 (rows)",
   "cols": [
    "source",
    "mode",
    "status",
    "count",
    "reason"
   ],
   "rows": [
    [
     "loans",
     "snapshot",
     "<b>success</b>",
     "<code>3</code>",
     ""
    ],
    [
     "visits",
     "snapshot",
     "<b>empty</b>",
     "<code>0</code>",
     ""
    ],
    [
     "reviews",
     "snapshot",
     "<b>failed</b>",
     "<code>None</code>",
     "JSONDecodeError"
    ],
    [
     "weather",
     "live",
     "<b>not_run</b>",
     "<code>None</code>",
     "외부 연결 없음"
    ]
   ],
   "notes": [
    "visits의 <code>0</code>은 \"확인해 보니 0건\", reviews의 <code>None</code>은 \"몇 건인지 모름\"이에요. 둘을 같은 0으로 적으면 실패가 빈 날로 숨어요.",
    "잘린 JSON은 예외를 잡아 <code>failed</code>로 적고, 다음 출처로 넘어갔어요. 한 출처의 실패가 전체를 멈추지 않아요."
   ]
  },
  "s5": {
   "title": "⑤ manifest.json (앞부분)",
   "lines": [
    "{",
    "  \"run_id\": \"2026-12-18_0900\",",
    "  \"overall\": \"partial\",",
    "  \"sources\": [",
    "    {",
    "      \"source\": \"loans\",",
    "      \"mode\": \"snapshot\",",
    "      \"status\": \"success\",",
    "      \"count\": 3,",
    "      \"raw_path\": \"raw/loans_1217.csv\",",
    "      \"sha256\": \"8abbb72028f310e859016246e6a0799de682df658864b0dc1f8e0f8506e7ff9b\",",
    "      \"reason\": null",
    "    },",
    "    \"…\"",
    "  ]",
    "}"
   ],
   "notes": [
    "출처 4개 중 success 1, empty 1, failed 1, not_run 1이라 전체는 <code>partial</code>(일부만 받음)예요."
   ]
  },
  "try_overall": {
   "title": "overall()에 다른 결과를 넣어 보면",
   "cols": [
    "경우",
    "출처 상태",
    "overall"
   ],
   "rows": [
    [
     "모두 success 또는 empty",
     "success, empty",
     "<b>success</b>"
    ],
    [
     "하나라도 failed나 not_run",
     "success, failed, not_run",
     "<b>partial</b>"
    ],
    [
     "받은 게 하나도 없음",
     "failed, not_run",
     "<b>incomplete</b>"
    ]
   ],
   "notes": [
    "empty는 정상 결과라 success에 포함돼요. 전체 상태가 partial이면 다음 단계(전처리, 학습)에 넘기기 전에 사람이 확인해요."
   ]
  },
  "s6": {
   "title": "⑥ verify 결과",
   "cols": [
    "source",
    "저장 직후",
    "loans_1217.csv에 한 줄 덧붙인 뒤"
   ],
   "rows": [
    [
     "loans",
     "같음",
     "<span class=\"bad\">바뀜</span>"
    ],
    [
     "visits",
     "같음",
     "같음"
    ],
    [
     "reviews",
     "같음",
     "같음"
    ]
   ],
   "notes": [
    "한 줄만 덧붙였는데도 지문이 달라져서 바로 드러나요. 파일 이름, 크기, 수정 시각은 바뀌지 않게 고칠 수도 있지만 지문은 내용 전체로 계산해서 속일 수 없어요."
   ]
  },
  "s7": {
   "title": "⑦ 세 번 실행",
   "cols": [
    "실행",
    "읽은 파일",
    "그때의 watermark",
    "새로 받은 것"
   ],
   "rows": [
    [
     "첫 번째",
     "<code>loans_1217.csv (3건)</code>",
     "<code>(없음)</code>",
     "<code>[&#x27;L-0001&#x27;, &#x27;L-0002&#x27;, &#x27;L-0003&#x27;]</code>"
    ],
    [
     "두 번째",
     "<code>loans_1218.csv (5건)</code>",
     "<code>2026-12-17T11:40:00</code>",
     "<code>[&#x27;L-0004&#x27;, &#x27;L-0005&#x27;]</code>"
    ],
    [
     "세 번째",
     "<code>loans_1218.csv (5건)</code>",
     "<code>2026-12-18T13:30:00</code>",
     "<code>[]</code>"
    ]
   ],
   "notes": [
    "처음에는 기준이 없어서 전부 받아요.",
    "하루 뒤 파일에는 5건이 있지만, 앞의 3건은 이미 받았으니 기준 시각 뒤의 2건만 받아요.",
    "같은 파일을 또 돌리면 새로 받을 게 없어요. 겹쳐 쌓이지 않아요."
   ]
  },
  "final": {
   "title": "④ 출처별 결과 (rows)",
   "cols": [
    "source",
    "mode",
    "status",
    "count",
    "reason"
   ],
   "rows": [
    [
     "loans",
     "snapshot",
     "<b>success</b>",
     "<code>3</code>",
     ""
    ],
    [
     "visits",
     "snapshot",
     "<b>empty</b>",
     "<code>0</code>",
     ""
    ],
    [
     "reviews",
     "snapshot",
     "<b>failed</b>",
     "<code>None</code>",
     "JSONDecodeError"
    ],
    [
     "weather",
     "live",
     "<b>not_run</b>",
     "<code>None</code>",
     "외부 연결 없음"
    ]
   ],
   "notes": [
    "visits의 <code>0</code>은 \"확인해 보니 0건\", reviews의 <code>None</code>은 \"몇 건인지 모름\"이에요. 둘을 같은 0으로 적으면 실패가 빈 날로 숨어요.",
    "잘린 JSON은 예외를 잡아 <code>failed</code>로 적고, 다음 출처로 넘어갔어요. 한 출처의 실패가 전체를 멈추지 않아요."
   ]
  }
 },
 "flow": [
  [
   1,
   "설정",
   "실행 폴더",
   "config.json"
  ],
  [
   2,
   "수집기",
   "같은 모양의 행",
   "not_run"
  ],
  [
   3,
   "원본",
   "raw + sha256",
   "실패해도 남김"
  ],
  [
   4,
   "확인",
   "success / empty / failed",
   "0과 None"
  ],
  [
   5,
   "manifest",
   "실행 전체 상태",
   "partial"
  ],
  [
   6,
   "검증",
   "지문 다시 계산",
   "바뀜 찾기"
  ],
  [
   7,
   "증분",
   "watermark",
   "새 것만"
  ]
 ],
 "env": "Python 3.13.16 (표준 라이브러리만)"
};
