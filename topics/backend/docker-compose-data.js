window.PAGE = {
 "code": [
  {
   "t": "# ① DB 띄우기",
   "s": 1
  },
  {
   "t": "services:",
   "s": 1
  },
  {
   "t": "  db:",
   "s": 1
  },
  {
   "t": "    image: postgres:18-alpine",
   "s": 1
  },
  {
   "t": "    environment:",
   "s": 1
  },
  {
   "t": "      POSTGRES_PASSWORD: memo-pass",
   "s": 1
  },
  {
   "t": "    healthcheck:",
   "s": 3
  },
  {
   "t": "      test: [\"CMD\", \"pg_isready\", \"-U\", \"postgres\", \"-h\", \"127.0.0.1\"]",
   "s": 3
  },
  {
   "t": "      interval: 1s",
   "s": 3
  },
  {
   "t": "      retries: 30",
   "s": 3
  },
  {
   "t": "    volumes:",
   "s": 4
  },
  {
   "t": "      - memo-data:/var/lib/postgresql",
   "s": 4
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 앱 연결하기",
   "s": 2
  },
  {
   "t": "  app:",
   "s": 2
  },
  {
   "t": "    build: .",
   "s": 2
  },
  {
   "t": "    ports:",
   "s": 2
  },
  {
   "t": "      - \"8000:8000\"",
   "s": 2
  },
  {
   "t": "    environment:",
   "s": 2
  },
  {
   "t": "      DATABASE_URL: postgresql://postgres:memo-pass@db:5432/postgres",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ DB가 준비되면 앱 시작하기",
   "s": 3
  },
  {
   "t": "    depends_on:",
   "s": 3
  },
  {
   "t": "      db:",
   "s": 3
  },
  {
   "t": "        condition: service_healthy",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 데이터를 볼륨에 남기기",
   "s": 4
  },
  {
   "t": "volumes:",
   "s": 4
  },
  {
   "t": "  memo-data:",
   "s": 4
  }
 ],
 "names": {
  "1": "DB 띄우기",
  "2": "앱 연결하기",
  "3": "DB가 준비되면 앱 시작하기",
  "4": "데이터를 볼륨에 남기기"
 },
 "range": [
  1,
  4
 ],
 "outs": {
  "s1": {
   "title": "① DB 하나 켜기",
   "lines": [
    [
     "> docker compose up -d",
     1
    ],
    "> docker compose exec db psql -U postgres -c \"SHOW server_version\"",
    [
     "server_version: 18.7",
     2
    ]
   ],
   "notes": [
    "<code>compose.yaml</code>이 있는 폴더에서 실행해요. 처음에는 이미지를 내려받느라 시간이 걸려요.",
    "컨테이너 안의 <code>psql</code>로 물어본 답이에요. 내 PC에는 PostgreSQL을 설치하지 않아도 돼요."
   ]
  },
  "s2": {
   "title": "② 앱을 더해서 다시 켜기",
   "lines": [
    [
     "> docker compose up -d",
     1
    ],
    "> curl.exe -X POST \"http://localhost:8000/memos?text=milk\"",
    [
     "[\"milk\"]",
     2
    ]
   ],
   "notes": [
    "DB는 이미 켜져 있으니 그대로 두고, 앱만 빌드해서 켜요.",
    "앱이 DB에 저장하고 다시 읽어 온 메모예요."
   ]
  },
  "local": {
   "title": "DB 주소를 localhost로 적으면",
   "lines": [
    [
     "app 컨테이너: 꺼짐",
     0,
     "bad"
    ],
    [
     "connection to server at \"127.0.0.1\", port 5432 failed: Connection refused",
     0,
     "bad"
    ]
   ],
   "notes": [
    "DB는 멀쩡히 켜져 있어요. 앱이 엉뚱한 곳을 두드렸어요."
   ]
  },
  "cold": {
   "title": "모두 지우고 처음부터 함께 켜면",
   "cols": [
    "컨테이너",
    "상태"
   ],
   "rows": [
    [
     "db",
     "켜짐"
    ],
    [
     "app",
     "<span class=\"bad\">꺼짐</span>: <code>port 5432 failed: Connection refused</code>"
    ]
   ],
   "notes": [
    "②에서는 DB가 먼저 켜져 있어서 됐어요. 파일은 한 글자도 바뀌지 않았는데 결과가 달라졌어요."
   ]
  },
  "s3": {
   "title": "③ 기다리게 한 뒤, 다시 처음부터 함께 켜면",
   "cols": [
    "컨테이너",
    "상태"
   ],
   "rows": [
    [
     "db",
     "켜짐, 준비됨(healthy)"
    ],
    [
     "app",
     "<b class=\"newf\">켜짐</b>"
    ]
   ],
   "notes": [
    "앱은 DB가 준비됐다는 답을 받은 뒤에 켜졌어요. 모두 켜지는 데 3.8초 걸렸어요."
   ]
  },
  "s4": {
   "title": "④ milk를 저장한 뒤",
   "cols": [
    "compose.yaml",
    "한 일",
    "메모"
   ],
   "rows": [
    [
     "③까지",
     "<code>down</code> 뒤 <code>up -d</code>",
     "<span class=\"bad\"><code>[]</code></span>"
    ],
    [
     "④까지",
     "<code>down</code> 뒤 <code>up -d</code>",
     "<b class=\"newf\"><code>[\"milk\"]</code></b>"
    ],
    [
     "④까지",
     "<code>down -v</code> 뒤 <code>up -d</code>",
     "<span class=\"bad\"><code>[]</code></span>"
    ]
   ],
   "notes": [
    "컨테이너가 지워지면서 메모가 안 보여요.",
    "컨테이너는 새것인데 메모는 그대로예요.",
    "<code>-v</code>는 볼륨까지 지우라는 뜻이에요. 되돌릴 수 없어요."
   ]
  },
  "final": {
   "title": "compose.yaml 네 덩어리",
   "cols": [
    "단계",
    "하는 일",
    "없으면"
   ],
   "rows": [
    [
     "<b>① DB</b>",
     "공식 이미지로 PostgreSQL 켜기",
     "저장할 곳이 없어요"
    ],
    [
     "<b>② 앱</b>",
     "이름 <code>db</code>로 DB에 연결",
     "둘이 따로 놀아요"
    ],
    [
     "③ 기다리기",
     "DB가 준비된 뒤 앱 켜기",
     "처음 켤 때 앱이 꺼져요"
    ],
    [
     "<b>④ 볼륨</b>",
     "데이터를 컨테이너 밖에 두기",
     "컨테이너를 지우면 메모가 사라져요"
    ]
   ],
   "notes": [
    "다 쓰면 <code>docker compose up -d</code> 한 줄로 모두 켜져요."
   ]
  }
 },
 "flow": [
  [
   1,
   "DB",
   "postgres",
   "image"
  ],
  [
   2,
   "앱",
   "main.py",
   "build"
  ],
  [
   3,
   "순서",
   "준비되면 시작",
   "healthcheck"
  ],
  [
   4,
   "데이터",
   "memo-data",
   "volumes"
  ]
 ],
 "env": "Docker Engine 29.9.3, Docker Compose 5.7.0 (Docker Desktop, Windows 11), PostgreSQL 18.7 (postgres:18-alpine)"
};
