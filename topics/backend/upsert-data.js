window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import psycopg",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "DATA = Path(__file__).resolve().parent / \"data\"",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 첫날: 파일을 통째로 넣기",
   "s": 1
  },
  {
   "t": "conn = psycopg.connect()  # 접속 정보는 환경 변수에서",
   "s": 1
  },
  {
   "t": "conn.execute(\"\"\"",
   "s": 1
  },
  {
   "t": "    CREATE TABLE quakes (",
   "s": 1
  },
  {
   "t": "        id        text PRIMARY KEY,",
   "s": 1
  },
  {
   "t": "        time      timestamptz NOT NULL,",
   "s": 1
  },
  {
   "t": "        mag       numeric NOT NULL,",
   "s": 1
  },
  {
   "t": "        place     text NOT NULL,",
   "s": 1
  },
  {
   "t": "        depth_km  numeric NOT NULL,",
   "s": 1
  },
  {
   "t": "        loaded_at timestamptz NOT NULL DEFAULT now()  -- 이 행을 마지막으로 쓴 시각",
   "s": 1
  },
  {
   "t": "    )\"\"\")",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def copy_csv(table, path):",
   "s": 1
  },
  {
   "t": "    with conn.cursor() as cur:",
   "s": 1
  },
  {
   "t": "        with cur.copy(f\"COPY {table} (id, time, mag, place, depth_km) FROM STDIN (FORMAT csv, HEADER match)\") as copy:",
   "s": 1
  },
  {
   "t": "            copy.write(path.read_bytes())",
   "s": 1
  },
  {
   "t": "        return cur.rowcount",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "first = copy_csv(\"quakes\", DATA / \"yesterday.csv\")",
   "s": 1
  },
  {
   "t": "conn.commit()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 다음 날: 임시 표에 먼저 받기",
   "s": 2
  },
  {
   "t": "conn.execute(\"CREATE TEMP TABLE staging (LIKE quakes INCLUDING ALL)\")  # 같은 열, 같은 규칙의 빈 표",
   "s": 2
  },
  {
   "t": "staged = copy_csv(\"staging\", DATA / \"today.csv\")",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 신규, 변경, 그대로 나누기",
   "s": 3
  },
  {
   "t": "plan = dict(conn.execute(\"\"\"",
   "s": 3
  },
  {
   "t": "    SELECT CASE WHEN q.id IS NULL THEN '신규'",
   "s": 3
  },
  {
   "t": "                WHEN (s.time, s.mag, s.place, s.depth_km)",
   "s": 3
  },
  {
   "t": "                     IS DISTINCT FROM (q.time, q.mag, q.place, q.depth_km) THEN '변경'",
   "s": 3
  },
  {
   "t": "                ELSE '그대로' END AS kind, count(*)",
   "s": 3
  },
  {
   "t": "    FROM staging s LEFT JOIN quakes q ON q.id = s.id",
   "s": 3
  },
  {
   "t": "    GROUP BY kind\"\"\").fetchall())",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ Upsert: 없으면 넣고, 달라졌으면 고치기",
   "s": 4
  },
  {
   "t": "UPSERT = \"\"\"",
   "s": 4
  },
  {
   "t": "    INSERT INTO quakes AS q (id, time, mag, place, depth_km)",
   "s": 4
  },
  {
   "t": "    SELECT id, time, mag, place, depth_km FROM staging",
   "s": 4
  },
  {
   "t": "    ON CONFLICT (id) DO UPDATE",
   "s": 4
  },
  {
   "t": "    SET time = EXCLUDED.time, mag = EXCLUDED.mag, place = EXCLUDED.place,",
   "s": 4
  },
  {
   "t": "        depth_km = EXCLUDED.depth_km, loaded_at = now()",
   "s": 4
  },
  {
   "t": "    WHERE (q.time, q.mag, q.place, q.depth_km)",
   "s": 4
  },
  {
   "t": "          IS DISTINCT FROM (EXCLUDED.time, EXCLUDED.mag, EXCLUDED.place, EXCLUDED.depth_km)\"\"\"",
   "s": 4
  },
  {
   "t": "written = conn.execute(UPSERT).rowcount",
   "s": 4
  },
  {
   "t": "again = conn.execute(UPSERT).rowcount  # 같은 파일을 한 번 더",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 값까지 대조하고 확정하기",
   "s": 5
  },
  {
   "t": "gone = conn.execute(\"\"\"",
   "s": 5
  },
  {
   "t": "    DELETE FROM quakes q",
   "s": 5
  },
  {
   "t": "    WHERE NOT EXISTS (SELECT 1 FROM staging s WHERE s.id = q.id)",
   "s": 5
  },
  {
   "t": "    RETURNING id, mag, place\"\"\").fetchall()  # 오늘 파일에서 사라진 행",
   "s": 5
  },
  {
   "t": "COLS = \"id, time, mag, place, depth_km\"",
   "s": 5
  },
  {
   "t": "diff = conn.execute(f\"\"\"",
   "s": 5
  },
  {
   "t": "    (SELECT {COLS} FROM staging EXCEPT SELECT {COLS} FROM quakes)",
   "s": 5
  },
  {
   "t": "    UNION ALL",
   "s": 5
  },
  {
   "t": "    (SELECT {COLS} FROM quakes EXCEPT SELECT {COLS} FROM staging)\"\"\").fetchall()",
   "s": 5
  },
  {
   "t": "if diff:",
   "s": 5
  },
  {
   "t": "    raise RuntimeError(f\"파일과 DB가 다른 행 {len(diff)}개\")  # commit 전이라 ②부터 모두 취소",
   "s": 5
  },
  {
   "t": "conn.commit()",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "print(first, staged, plan, written, again, gone, len(diff))",
   "s": 5
  }
 ],
 "names": {
  "1": "첫날: 파일을 통째로 넣기",
  "2": "다음 날: 임시 표에 먼저 받기",
  "3": "신규, 변경, 그대로 나누기",
  "4": "Upsert: 없으면 넣고, 달라졌으면 고치기",
  "5": "값까지 대조하고 확정하기"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "s1": {
   "title": "① 파일의 앞부분과 넣은 행 수",
   "lines": [
    "id,time,mag,place,depth_km",
    "us6000m0w6,2024-01-01T00:37:09Z,4.7,\"272 km N of Saipan, Northern Mariana Islands\",384.9",
    "us6000m0wc,2024-01-01T01:43:14Z,4.6,south of the Fiji Islands,513.3",
    "…",
    [
     "first → 157",
     1
    ]
   ],
   "notes": [
    "COPY가 넣은 행 수예요. 파일의 제목 줄은 빼고 셌어요."
   ]
  },
  "speed": {
   "title": "같은 20,000행을 넣는 데 걸린 시간 (다섯 번의 중앙값)",
   "cols": [
    "방법",
    "보내는 방식",
    "시간"
   ],
   "rows": [
    [
     "<code>execute</code>를 반복",
     "한 행 보내고 답을 받은 뒤 다음 행",
     "<span class=\"bad\">1.51초</span>"
    ],
    [
     "<code>executemany</code>",
     "답을 기다리지 않고 INSERT를 이어서 보냄",
     "0.47초"
    ],
    [
     "<code>COPY</code>",
     "INSERT 문 없이 값만 한 줄기로 보냄",
     "<span class=\"newf\">0.06초</span>"
    ]
   ],
   "notes": [
    "COPY가 한 줄씩보다 26배쯤 빨랐어요. 세 방법 모두 마지막에 한 번만 확정(commit)했어요.",
    "DB가 같은 PC에 있을 때의 값이에요. DB가 다른 서버에 있으면 답을 기다리는 시간이 길어서 한 줄씩 넣기가 더 불리해요."
   ]
  },
  "why": {
   "title": "어제 넣은 표에 오늘 파일을 또 넣으면",
   "cols": [
    "방법",
    "결과",
    "문제"
   ],
   "rows": [
    [
     "그대로 <code>COPY</code>",
     "<span class=\"bad\">UniqueViolation</span>",
     "이미 있는 지진이 하나라도 있으면 전부 취소돼요"
    ],
    [
     "<code>ON CONFLICT DO NOTHING</code>",
     "새 지진 22건이 들어감",
     "<span class=\"bad\">고친 값이 반영되지 않아요.</span> 오늘 파일의 규모는 6.2인데 DB는 6.0 그대로예요"
    ],
    [
     "표를 비우고 다시 넣기",
     "178건 모두 최신",
     "무엇이 바뀌었는지 모르고, 표가 클수록 오래 걸려요. 다른 표가 이 표를 가리키면 비울 수 없어요"
    ]
   ],
   "notes": []
  },
  "s2": {
   "title": "② 두 표의 행 수",
   "lines": [
    [
     "staging → 178",
     1
    ],
    [
     "quakes  → 157",
     2
    ]
   ],
   "notes": [
    "오늘 파일이 모두 들어왔어요.",
    "본 표는 아직 어제 그대로예요. 여기서 멈춰도 잃는 게 없어요."
   ]
  },
  "try_bad": {
   "title": "잘못된 파일 세 가지를 staging에 넣으면",
   "cols": [
    "파일",
    "오류",
    "DB의 메시지"
   ],
   "rows": [
    [
     "규모가 빈 행이 하나 있다",
     "<b>NotNullViolation</b>",
     "null value in column &quot;mag&quot; of relation &quot;staging&quot; violates not-null constraint"
    ],
    [
     "같은 지진이 두 번 있다",
     "<b>UniqueViolation</b>",
     "duplicate key value violates unique constraint &quot;staging_pkey&quot;"
    ],
    [
     "제목 줄의 순서가 바뀌었다",
     "<b>BadCopyFileFormat</b>",
     "column name mismatch in header line field 3: got &quot;depth_km&quot;, expected &quot;mag&quot;"
    ]
   ],
   "notes": [
    "세 번 모두 임시 표에서 멈췄고, 본 표는 157행 그대로예요. <code>INCLUDING ALL</code>로 본 표의 규칙까지 복사했기 때문이에요."
   ]
  },
  "s3": {
   "title": "③ plan",
   "lines": [
    [
     "신규 22, 변경 4, 그대로 152",
     1
    ]
   ],
   "notes": [
    "모두 더하면 오늘 파일의 178행이에요. 손댈 행은 26개뿐이에요."
   ]
  },
  "s3b": {
   "title": "③ 변경으로 나온 네 건 (DB의 값 → 오늘 파일의 값)",
   "cols": [
    "id",
    "규모",
    "위치",
    "깊이(km)"
   ],
   "rows": [
    [
     "us6000m0xm",
     "<span class=\"bad\">6.0</span> → <span class=\"newf\">6.2</span>",
     "8 km SW of Anamizu, Japan",
     "10"
    ],
    [
     "us6000m0ya",
     "5.6",
     "54 km NE of Anamizu, Japan",
     "<span class=\"bad\">35.0</span> → <span class=\"newf\">10</span>"
    ],
    [
     "us6000m1ld",
     "<span class=\"bad\">5.9</span> → <span class=\"newf\">5.7</span>",
     "125 km W of Houma, Tonga",
     "197"
    ],
    [
     "us6000m26y",
     "5.6",
     "<span class=\"bad\">Indian Ocean</span> → <span class=\"newf\">Carlsberg Ridge</span>",
     "10"
    ]
   ],
   "notes": []
  },
  "s4": {
   "title": "④ Upsert가 쓴 행 수",
   "lines": [
    [
     "written → 26",
     1
    ],
    [
     "again   → 0",
     2
    ],
    [
     "us6000m0xm의 규모 → 6.2",
     3
    ]
   ],
   "notes": [
    "신규 22 + 변경 4이에요. ③에서 센 수와 같아요.",
    "같은 파일을 또 반영하면 쓸 게 없어요. 도중에 끊겨서 다시 실행해도 결과가 같아요(<b>멱등성</b>).",
    "6.0에서 고쳐졌어요."
   ]
  },
  "try_where": {
   "title": "마지막 WHERE를 빼면",
   "lines": [
    [
     "written → 178",
     1,
     "bad"
    ],
    [
     "again   → 178",
     1,
     "bad"
    ]
   ],
   "notes": [
    "저장된 값은 똑같이 맞지만, 그대로인 152건까지 다시 써요. <code>loaded_at</code>도 모두 지금 시각이 되어서, 언제 바뀐 행인지 알 수 없게 돼요."
   ]
  },
  "s5": {
   "title": "⑤ 대조 결과",
   "lines": [
    [
     "gone → demo0001, 규모 4.6, Hokkaido, Japan region",
     1
    ],
    [
     "diff → 0행",
     2
    ],
    [
     "quakes의 행 수 → 178",
     3
    ]
   ],
   "notes": [
    "어제는 있었는데 오늘 파일에는 없는 지진이에요. Upsert는 넣고 고치기만 해서, 지우는 일은 따로 해야 해요.",
    "양쪽 표의 값이 완전히 같아요.",
    "오늘 파일의 178건과 같아요. 이 중 <code>loaded_at</code>이 오늘인 행은 26개예요."
   ]
  },
  "try_count": {
   "title": "규모 하나를 일부러 옛 값 6.0으로 되돌린 뒤",
   "lines": [
    "행 수: staging 178, quakes 178  (같음)",
    [
     "diff: us6000m0xm, 규모 6.2",
     1,
     "bad"
    ],
    [
     "diff: us6000m0xm, 규모 6.0",
     2,
     "bad"
    ]
   ],
   "notes": [
    "오늘 파일에만 있는 값이에요.",
    "DB에만 있는 값이에요. 행 수는 같아서, 세기만 했다면 몰랐을 차이예요."
   ]
  },
  "final": {
   "title": "하루치를 반영한 결과",
   "cols": [
    "오늘 파일의 행",
    "건수",
    "DB에 한 일"
   ],
   "rows": [
    [
     "새로 생김",
     22,
     "넣기"
    ],
    [
     "값이 바뀜",
     4,
     "고치기"
    ],
    [
     "그대로",
     152,
     "건드리지 않음"
    ],
    [
     "(파일에서 사라짐)",
     1,
     "지우기"
    ]
   ],
   "notes": []
  }
 },
 "flow": [
  [
   1,
   "첫 적재",
   "COPY",
   "157행"
  ],
  [
   2,
   "임시 표에 받기",
   "staging",
   "178행"
  ],
  [
   3,
   "비교",
   "신규, 변경, 그대로",
   "22, 4, 152"
  ],
  [
   4,
   "Upsert",
   "없으면 넣고 다르면 고침",
   "26행"
  ],
  [
   5,
   "대조와 확정",
   "값까지 비교",
   "차이 0"
  ]
 ],
 "env": "Python 3.13.16, PostgreSQL 18.6, psycopg 3.3.8"
};
