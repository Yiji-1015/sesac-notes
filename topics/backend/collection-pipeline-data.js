window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import csv",
   "s": 1
  },
  {
   "t": "import io",
   "s": 1
  },
  {
   "t": "import json",
   "s": 1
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
   "t": "OUT = HERE / \"out\"",
   "s": 1
  },
  {
   "t": "shutil.rmtree(OUT, ignore_errors=True)",
   "s": 1
  },
  {
   "t": "OUT.mkdir()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 핵심: 받기, 확인, 저장",
   "s": 1
  },
  {
   "t": "def fetch(file):",
   "s": 1
  },
  {
   "t": "    return (HERE / \"sources\" / file).read_bytes()  # 실제로는 requests.get(url).content",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def parse(file, data):",
   "s": 1
  },
  {
   "t": "    text = data.decode(\"utf-8\")",
   "s": 1
  },
  {
   "t": "    if file.endswith(\".csv\"):",
   "s": 1
  },
  {
   "t": "        return list(csv.DictReader(io.StringIO(text)))",
   "s": 1
  },
  {
   "t": "    return json.loads(text)[\"items\"]  # 모양이 다르면 여기서 오류가 나요",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def save(name, rows):",
   "s": 1
  },
  {
   "t": "    (OUT / f\"{name}.json\").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding=\"utf-8\")",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def collect(name, file):",
   "s": 1
  },
  {
   "t": "    data = fetch(file)",
   "s": 1
  },
  {
   "t": "    (OUT / f\"{name}.raw\").write_bytes(data)",
   "s": 5
  },
  {
   "t": "    rows = parse(file, data)",
   "s": 1
  },
  {
   "t": "    save(name, rows)",
   "s": 1
  },
  {
   "t": "    return rows",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "loans = collect(\"loans\", \"loans_1217.csv\")",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 하나가 실패해도 나머지는 받기",
   "s": 2
  },
  {
   "t": "SOURCES = {\"loans\": \"loans_1217.csv\", \"reviews\": \"reviews.json\", \"visits\": \"visits_1225.json\"}",
   "s": 2
  },
  {
   "t": "counts = {}",
   "s": 2
  },
  {
   "t": "report = {}",
   "s": 3
  },
  {
   "t": "for name, file in SOURCES.items():",
   "s": 2
  },
  {
   "t": "    error = None",
   "s": 3
  },
  {
   "t": "    try:",
   "s": 2
  },
  {
   "t": "        rows = collect(name, file)",
   "s": 2
  },
  {
   "t": "    except (json.JSONDecodeError, KeyError) as e:  # 깨진 JSON이거나 items 칸이 없을 때",
   "s": 2
  },
  {
   "t": "        rows = []",
   "s": 2
  },
  {
   "t": "        error = type(e).__name__",
   "s": 3
  },
  {
   "t": "    counts[name] = len(rows)",
   "s": 2
  },
  {
   "t": "    status = \"failed\" if error else \"success\" if rows else \"empty\"",
   "s": 3
  },
  {
   "t": "    report[name] = {\"status\": status, \"count\": None if error else len(rows), \"error\": error}",
   "s": 3
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 0건과 실패를 구분해서 기록하기",
   "s": 3
  },
  {
   "t": "(OUT / \"report.json\").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding=\"utf-8\")",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 다음 날에는 새로 생긴 것만 받기",
   "s": 4
  },
  {
   "t": "STATE = OUT / \"loans_last.txt\"  # 지난번에 어디까지 받았는지 적어 두는 파일",
   "s": 4
  },
  {
   "t": "def collect_new(name, file):",
   "s": 4
  },
  {
   "t": "    last = STATE.read_text() if STATE.exists() else \"\"",
   "s": 4
  },
  {
   "t": "    new = [r for r in parse(file, fetch(file)) if r[\"borrowed_at\"] > last]  # 2026-12-17T11:40:00 꼴은 글자로 비교해도 시간 순서예요",
   "s": 4
  },
  {
   "t": "    if new:",
   "s": 4
  },
  {
   "t": "        save(name, new)",
   "s": 4
  },
  {
   "t": "        STATE.write_text(max(r[\"borrowed_at\"] for r in new))  # 저장이 끝난 다음에 표시를 옮겨요",
   "s": 4
  },
  {
   "t": "    return new",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "day1 = collect_new(\"loans_1217\", \"loans_1217.csv\")",
   "s": 4
  },
  {
   "t": "day2 = collect_new(\"loans_1218\", \"loans_1218.csv\")",
   "s": 4
  },
  {
   "t": "day2_again = collect_new(\"loans_1218\", \"loans_1218.csv\")",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 받은 원본 남겨 두기",
   "s": 5
  },
  {
   "t": "broken = (OUT / \"reviews.raw\").read_text(encoding=\"utf-8\")  # 실패한 출처도 원본이 있으니 열어 볼 수 있어요",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "print(report)",
   "s": 5
  },
  {
   "t": "print([len(d) for d in (day1, day2, day2_again)], broken[-20:])",
   "s": 5
  }
 ],
 "names": {
  "1": "핵심: 받기, 확인, 저장",
  "2": "하나가 실패해도 나머지는 받기",
  "3": "0건과 실패를 구분해서 기록하기",
  "4": "다음 날에는 새로 생긴 것만 받기",
  "5": "받은 원본 남겨 두기"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "sources": {
   "title": "오늘 모을 출처 3개",
   "cols": [
    "이름",
    "파일",
    "들어 있는 것"
   ],
   "rows": [
    [
     "loans",
     "<code>loans_1217.csv</code>",
     "<code>loan_id,member_id,title,borrowed_at</code><br><code>L-0001,00123,데이터 과학 입문,2026-12-15T10:20:00</code><br><code>L-0002,04501,도시의 지진,2026-12-16T14:05:00</code><br><code>L-0003,00123,고양이와 퍼셀,2026-12-17T11:40:00</code>"
    ],
    [
     "reviews",
     "<code>reviews.json</code>",
     "<code>{&quot;items&quot;: [{&quot;id&quot;: 1, &quot;text&quot;: &quot;좋아요&quot;}, {&quot;id&quot;: 2, &quot;te</code><br>받다가 끊겨서 뒤가 잘렸어요"
    ],
    [
     "visits",
     "<code>visits_1225.json</code>",
     "<code>{&quot;date&quot;: &quot;2026-12-25&quot;, &quot;items&quot;: []}</code><br>휴관일이라 방문이 0건이에요. 정상이에요"
    ]
   ],
   "notes": [
    "실제로는 인터넷에서 받아 오지만, 여기서는 누가 돌려도 결과가 같게 파일로 두었어요."
   ]
  },
  "s1": {
   "title": "① loans 하나를 모은 결과",
   "lines": [
    [
     "collect(\"loans\", \"loans_1217.csv\") → 3건",
     1
    ],
    [
     "첫 건 → {'loan_id': 'L-0001', 'member_id': '00123', 'title': '데이터 과학 입문', 'borrowed_at': '2026-12-15T10:20:00'}",
     2
    ],
    [
     "out/loans.json 저장",
     3,
     "newf"
    ]
   ],
   "notes": [
    "받은 바이트가 행 목록이 됐어요.",
    "CSV의 한 줄이 이름 붙은 칸들(dict)이 돼요.",
    "수집은 이걸로 끝이에요. 출처가 하나고, 한 번만 돌리고, 아무 문제가 없다면요."
   ]
  },
  "b2": {
   "title": "①의 collect를 세 출처에 그냥 반복하면",
   "lines": [
    [
     "loans → 3건",
     1
    ],
    [
     "reviews → JSONDecodeError, 프로그램이 멈춤",
     2,
     "bad"
    ],
    [
     "visits → 차례가 오지 않음",
     3,
     "bad"
    ]
   ],
   "notes": [
    "여기까지는 괜찮아요.",
    "잘린 JSON을 읽다가 오류가 났어요.",
    "visits는 아무 문제가 없는데도 못 받았어요."
   ]
  },
  "s2": {
   "title": "② counts",
   "lines": [
    [
     "loans → 3건",
     1
    ],
    [
     "reviews → 0건",
     2
    ],
    [
     "visits → 0건",
     3,
     "newf"
    ]
   ],
   "notes": [
    "전과 같아요.",
    "실패했지만 멈추지 않고 다음으로 넘어갔어요.",
    "이제 visits까지 차례가 왔어요. 그런데 reviews도 0건, visits도 0건이에요. 어느 쪽이 문제일까요?"
   ]
  },
  "s3": {
   "title": "③ report.json",
   "cols": [
    "출처",
    "②의 counts",
    "status",
    "count",
    "error"
   ],
   "rows": [
    [
     "loans",
     3,
     "<b>success</b>",
     "<code>3</code>",
     ""
    ],
    [
     "reviews",
     0,
     "<b>failed</b>",
     "<code>null</code>",
     "JSONDecodeError"
    ],
    [
     "visits",
     0,
     "<b>empty</b>",
     "<code>0</code>",
     ""
    ]
   ],
   "notes": [
    "②에서 똑같이 0이던 둘이 갈렸어요. visits의 <code>0</code>은 \"확인해 보니 0건\", reviews의 <code>null</code>은 \"몇 건인지 모름\"이에요.",
    "이제 할 일이 보여요. reviews만 다시 받으면 되고, visits는 그냥 두면 돼요."
   ]
  },
  "s4": {
   "title": "④ 세 번 돌리기",
   "cols": [
    "실행",
    "출처에 있는 것",
    "그때의 표시",
    "새로 받은 것"
   ],
   "rows": [
    [
     "17일",
     "3건",
     "(없음)",
     "<code>L-0001, L-0002, L-0003</code>"
    ],
    [
     "18일",
     "5건 (어제 3건 포함)",
     "<code>2026-12-17T11:40:00</code>",
     "<code>L-0004, L-0005</code>"
    ],
    [
     "18일에 한 번 더",
     "5건",
     "<code>2026-12-18T13:30:00</code>",
     "없음"
    ]
   ],
   "notes": [
    "처음에는 표시가 없으니 전부 받아요.",
    "18일 파일에는 어제 것도 들어 있지만, 표시보다 뒤인 2건만 받아요.",
    "실수로 두 번 돌려도 같은 기록이 겹쳐 쌓이지 않아요."
   ]
  },
  "t4": {
   "title": "18일 것을 저장하다가 프로그램이 꺼졌다면, 다시 돌렸을 때",
   "cols": [
    "순서",
    "꺼진 순간의 표시",
    "다시 돌리면 받는 것"
   ],
   "rows": [
    [
     "표시를 먼저 옮기고 저장",
     "<code>2026-12-18T13:30:00</code>",
     "<span class=\"bad\">없음. L-0004, L-0005를 영영 놓쳐요</span>"
    ],
    [
     "<b>저장하고 표시를 옮김</b> (지금)",
     "<code>2026-12-17T11:40:00</code>",
     "<code>L-0004, L-0005</code> 다시 받아요"
    ]
   ],
   "notes": [
    "표시는 \"여기까지는 확실히 갖고 있다\"는 뜻이에요. 그러니 갖고 난 다음에 옮겨야 해요."
   ]
  },
  "s5": {
   "title": "⑤ 실패한 reviews를 열어 보기",
   "lines": [
    [
     "report.json → error: JSONDecodeError",
     1
    ],
    [
     "reviews.raw 끝부분 → 좋아요\"}, {\"id\": 2, \"te",
     2,
     "newf"
    ]
   ],
   "notes": [
    "기록만 보면 \"JSON이 깨졌다\"까지만 알 수 있어요.",
    "원본을 열어 보니 두 번째 글 중간에서 끊겼어요. 출처의 형식이 바뀐 게 아니라 받다가 끊긴 거니, 다시 받으면 돼요."
   ]
  },
  "final": {
   "title": "①에 붙인 것들, 그리고 없으면 나는 사고",
   "cols": [
    "단계",
    "붙인 줄 수",
    "없으면 나는 사고"
   ],
   "rows": [
    [
     "<b>① 받기, 확인, 저장</b>",
     "19줄 (핵심)",
     "수집 자체가 안 돼요"
    ],
    [
     "② 실패해도 계속",
     "8줄",
     "출처 하나가 깨지면 멀쩡한 출처까지 못 받아요"
    ],
    [
     "③ 상태 기록",
     "6줄",
     "0건과 실패가 똑같이 0으로 보여요"
    ],
    [
     "④ 새 것만",
     "11줄",
     "매일 전부 다시 받고, 같은 기록이 쌓여요"
    ],
    [
     "⑤ 원본 보관",
     "2줄",
     "왜 실패했는지 볼 수 없어요"
    ]
   ],
   "notes": [
    "급하면 ①만 이해해도 돼요. ②~⑤는 그 사고가 걱정될 때 붙이는 것들이라, 한 번 쓰고 버릴 수집이라면 없어도 괜찮아요."
   ]
  }
 },
 "flow": [
  [
   1,
   "핵심",
   "받기, 확인, 저장",
   "출처 하나"
  ],
  [
   2,
   "실패해도 계속",
   "try / except",
   "출처 여럿"
  ],
  [
   3,
   "기록",
   "success, empty, failed",
   "0과 모름"
  ],
  [
   4,
   "새 것만",
   "어디까지 받았나",
   "매일"
  ],
  [
   5,
   "원본",
   "해석 전에 저장",
   "실패 원인"
  ]
 ],
 "env": "Python 3.13.16 (표준 라이브러리만)"
};
