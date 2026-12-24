window.PAGE = {
 "code": [
  {
   "t": "# ① 바탕 이미지 고르기",
   "s": 1
  },
  {
   "t": "FROM python:3.13-slim",
   "s": 1
  },
  {
   "t": "WORKDIR /app",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 라이브러리 설치하기",
   "s": 2
  },
  {
   "t": "COPY requirements.txt .",
   "s": 2
  },
  {
   "t": "RUN pip install --no-cache-dir -r requirements.txt",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 앱 코드 넣기",
   "s": 3
  },
  {
   "t": "COPY main.py .",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 시작 명령 정하기",
   "s": 4
  },
  {
   "t": "CMD [\"uvicorn\", \"main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]",
   "s": 4
  }
 ],
 "names": {
  "1": "바탕 이미지 고르기",
  "2": "라이브러리 설치하기",
  "3": "앱 코드 넣기",
  "4": "시작 명령 정하기"
 },
 "range": [
  1,
  4
 ],
 "outs": {
  "s1": {
   "title": "① 바탕 이미지로 만든 컨테이너 안",
   "cols": [
    "확인한 것",
    "명령",
    "결과"
   ],
   "rows": [
    [
     "운영체제",
     "<code>docker run --rm memo sh -c \"cat /etc/os-release\"</code>",
     "Debian GNU/Linux 13 (trixie)"
    ],
    [
     "Python",
     "<code>docker run --rm memo python --version</code>",
     "Python 3.13.18 (내 PC는 3.13.16)"
    ],
    [
     "설치된 라이브러리",
     "<code>docker run --rm memo pip list</code>",
     "pip 하나뿐"
    ]
   ],
   "notes": [
    "Windows에서 명령을 쳤는데 답한 건 Linux예요.",
    "내 PC에 깔린 Python과 버전이 달라요. 컨테이너는 내 PC의 Python을 쓰지 않아요.",
    "FastAPI가 없으니 아직 앱을 켤 수 없어요."
   ]
  },
  "s2": {
   "title": "② 다시 빌드한 뒤",
   "cols": [
    "확인한 것",
    "명령",
    "결과"
   ],
   "rows": [
    [
     "FastAPI",
     "<code>docker run --rm memo pip show fastapi</code>",
     "0.168.4 설치됨"
    ],
    [
     "전체 라이브러리",
     "<code>docker run --rm memo pip list</code>",
     "15개"
    ],
    [
     "파일",
     "<code>docker run --rm memo ls</code>",
     "<code>requirements.txt</code>"
    ]
   ],
   "notes": [
    "내 PC가 아니라 이미지 안에 설치됐어요. 이 이미지로 만드는 컨테이너는 모두 FastAPI를 가지고 시작해요.",
    "내 폴더에는 <code>main.py</code>도 있지만 이미지에는 없어요. <code>COPY</code>에 적은 것만 들어가요."
   ]
  },
  "s3": {
   "title": "③ 이미지 안의 파일",
   "lines": [
    "> docker build -t memo .",
    "> docker run --rm memo ls",
    [
     "main.py",
     1
    ],
    "requirements.txt"
   ],
   "notes": [
    "방금 들어간 앱 코드예요."
   ]
  },
  "cache": {
   "title": "main.py만 한 줄 고치고 다시 빌드하면",
   "cols": [
    "",
    "지금 순서 (②, ③을 나눔)",
    "<code>COPY . .</code> 다음에 설치"
   ],
   "rows": [
    [
     "<code>pip install</code>",
     "저장해 둔 것을 씀 (CACHED)",
     "<span class=\"bad\">2.8초 걸려 새로 실행</span>"
    ],
    [
     "빌드 전체",
     "2.2초",
     "5.5초"
    ]
   ],
   "notes": [
    "라이브러리가 두 개뿐인데도 차이가 나요. PyTorch처럼 큰 라이브러리면 고칠 때마다 몇 GB를 다시 받아요."
   ]
  },
  "s4": {
   "title": "④ 빌드하고 켜서 요청하기",
   "lines": [
    "> docker build -t memo .",
    [
     "> docker run -d --name memo -p 8000:8000 memo",
     1
    ],
    "> curl.exe http://localhost:8000/",
    [
     "{\"os\":\"Linux\",\"python\":\"3.13.18\",\"memos\":[]}",
     2
    ],
    "> curl.exe -X POST \"http://localhost:8000/memos?text=milk\"",
    [
     "{\"os\":\"Linux\",\"python\":\"3.13.18\",\"memos\":[\"milk\"]}",
     3
    ]
   ],
   "notes": [
    "컨테이너가 켜지고, 시작 명령이 저절로 실행돼요.",
    "내 PC의 브라우저나 <code>curl</code>에서 요청했는데, 답한 앱은 Linux 안에 있어요.",
    "메모가 컨테이너 안의 <code>memos.txt</code>에 적혔어요."
   ]
  },
  "edit": {
   "title": "main.py가 count도 답하게 고친 뒤",
   "cols": [
    "한 일",
    "답에 count가 있나"
   ],
   "rows": [
    [
     "파일만 저장",
     "없음"
    ],
    [
     "<code>docker restart memo</code>",
     "없음"
    ],
    [
     "<code>docker build</code>까지",
     "없음"
    ],
    [
     "<code>docker rm -f memo</code> 뒤 <code>docker run</code>",
     "<b class=\"newf\">있음</b>"
    ]
   ],
   "notes": [
    "이미지에 들어간 <code>main.py</code>는 빌드할 때 복사한 것이에요. 켜 둔 컨테이너는 만들 때의 이미지를 계속 써요."
   ]
  },
  "port": {
   "title": "하나씩 빼 보면",
   "cols": [
    "뺀 것",
    "컨테이너 안에서 요청",
    "내 PC에서 요청"
   ],
   "rows": [
    [
     "<code>-p 8000:8000</code>",
     "200",
     "<span class=\"bad\">연결 안 됨</span>"
    ],
    [
     "<code>--host 0.0.0.0</code>",
     "200",
     "<span class=\"bad\">연결 안 됨</span>"
    ],
    [
     "아무것도 안 뺌",
     "200",
     "200"
    ]
   ],
   "notes": [
    "세 경우 모두 앱은 멀쩡히 켜져 있어요. 로그에도 오류가 없어서, 길이 막힌 걸 놓치기 쉬워요."
   ]
  },
  "life": {
   "title": "milk를 적어 둔 컨테이너를",
   "cols": [
    "한 일",
    "메모"
   ],
   "rows": [
    [
     "껐다 켬: <code>docker stop memo</code>, <code>docker start memo</code>",
     "<code>[\"milk\"]</code>"
    ],
    [
     "지우고 새로 만듦: <code>docker rm -f memo</code>, <code>docker run …</code>",
     "<span class=\"bad\"><code>[]</code></span>"
    ]
   ],
   "notes": [
    "새 컨테이너는 이미지에서 다시 시작해요. 이미지에는 <code>memos.txt</code>가 없어요."
   ]
  },
  "save": {
   "title": "이미지를 지운 뒤 파일에서 되살리기",
   "lines": [
    "> docker save -o memo.tar memo",
    [
     "> docker load -i memo.tar",
     1
    ],
    "Loaded image: memo:latest",
    "> docker run -d --name memo -p 8000:8000 memo"
   ],
   "notes": [
    "<code>memo.tar</code> 52MB 하나에 Linux 파일, Python, 라이브러리, 앱이 다 들어 있어요. 빌드도 <code>pip install</code>도 다시 하지 않고 켜졌어요."
   ]
  },
  "final": {
   "title": "Dockerfile 네 덩어리",
   "cols": [
    "단계",
    "이미지에 들어가는 것",
    "없으면"
   ],
   "rows": [
    [
     "<b>① 바탕 이미지</b>",
     "Linux와 Python",
     "시작할 수 없어요"
    ],
    [
     "<b>② 라이브러리</b>",
     "FastAPI, uvicorn",
     "<code>import fastapi</code>에서 멈춰요"
    ],
    [
     "<b>③ 앱 코드</b>",
     "<code>main.py</code>",
     "켤 앱이 없어요"
    ],
    [
     "<b>④ 시작 명령</b>",
     "켜는 방법",
     "켤 때마다 명령을 손으로 적어야 해요"
    ]
   ],
   "notes": [
    "다 쓴 다음 <code>docker build</code>로 이미지를 만들고, <code>docker run</code>으로 켜요."
   ]
  }
 },
 "flow": [
  [
   1,
   "바탕",
   "Linux + Python",
   "FROM"
  ],
  [
   2,
   "라이브러리",
   "pip install",
   "RUN"
  ],
  [
   3,
   "앱",
   "main.py",
   "COPY"
  ],
  [
   4,
   "켜기",
   "build, run",
   "CMD"
  ]
 ],
 "env": "Docker Engine 29.9.3 (Docker Desktop, Windows 11), python:3.13-slim (Python 3.13.18), FastAPI 0.168.4"
};
