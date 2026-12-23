window.PAGE = {
 "code": [
  {
   "t": "from contextlib import asynccontextmanager",
   "s": 3
  },
  {
   "t": "from fastapi import FastAPI",
   "s": 1
  },
  {
   "t": "from fastapi import Request",
   "s": 3
  },
  {
   "t": "from fastapi.responses import JSONResponse",
   "s": 4
  },
  {
   "t": "from fastapi.testclient import TestClient",
   "s": 1
  },
  {
   "t": "from pydantic import BaseModel, Field",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 답하는 함수를 주소에 연결하기",
   "s": 1
  },
  {
   "t": "NOTES = {\"신청 마감\": \"온라인 신청은 오후 6시에 마감해요.\",",
   "s": 1
  },
  {
   "t": "         \"문의 접수\": \"문의는 안내 데스크에서 접수해요.\",",
   "s": 1
  },
  {
   "t": "         \"행사 일정\": \"이번 달 행사는 넷째 주 토요일에 열려요.\"}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class Rag:  # 실제로는 검색과 모델이 들어갈 자리",
   "s": 1
  },
  {
   "t": "    made = 0  # 지금까지 몇 번 준비했나",
   "s": 1
  },
  {
   "t": "    broken = False  # True면 모델이 답하지 않는 상황",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "    def __init__(self):",
   "s": 1
  },
  {
   "t": "        Rag.made += 1  # 실제로는 모델과 색인을 불러오느라 몇 초씩 걸려요",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "    def ask(self, question):",
   "s": 1
  },
  {
   "t": "        if Rag.broken:",
   "s": 1
  },
  {
   "t": "            raise TimeoutError(\"모델이 시간 안에 답하지 않았어요.\")",
   "s": 1
  },
  {
   "t": "        found = [title for title in NOTES if title in question]",
   "s": 1
  },
  {
   "t": "        return {\"answer\": NOTES[found[0]] if found else \"자료에 없어요.\", \"sources\": found}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class Question(BaseModel):  # 받을 모양",
   "s": 1
  },
  {
   "t": "    question: str = Field(min_length=5, max_length=300)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class Reply(BaseModel):  # 돌려줄 모양",
   "s": 1
  },
  {
   "t": "    answer: str",
   "s": 1
  },
  {
   "t": "    sources: list[str]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "app = FastAPI()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "@app.post(\"/ask\")",
   "s": 1
  },
  {
   "t": "def ask(body: Question) -> Reply:",
   "s": 1
  },
  {
   "t": "    return Rag().ask(body.question)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "client = TestClient(app)  # 서버를 띄우지 않고 요청을 보내 보는 도구",
   "s": 1
  },
  {
   "t": "first = client.post(\"/ask\", json={\"question\": \"신청 마감 시간은 언제인가요?\"})",
   "s": 1
  },
  {
   "t": "no_answer = client.post(\"/ask\", json={\"question\": \"주차 요금은 얼마인가요?\"})",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 이상한 요청은 들어오기 전에 돌려보내기",
   "s": 2
  },
  {
   "t": "bad = {\"질문이 빈 글자\": client.post(\"/ask\", json={\"question\": \"\"}),",
   "s": 2
  },
  {
   "t": "       \"질문 칸이 없음\": client.post(\"/ask\", json={\"q\": \"신청 마감 시간은 언제인가요?\"})}",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ RAG는 한 번만 준비하기",
   "s": 3
  },
  {
   "t": "Rag.made = 0",
   "s": 3
  },
  {
   "t": "for _ in range(3):",
   "s": 3
  },
  {
   "t": "    client.post(\"/ask\", json={\"question\": \"신청 마감 시간은 언제인가요?\"})",
   "s": 3
  },
  {
   "t": "made_each_time = Rag.made  # ①의 앱: 요청마다 준비",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "@asynccontextmanager",
   "s": 3
  },
  {
   "t": "async def lifespan(app):",
   "s": 3
  },
  {
   "t": "    app.state.rag = Rag()  # 서버가 켜질 때 한 번",
   "s": 3
  },
  {
   "t": "    yield  # 여기서 요청을 받아요. 아래에 쓰면 서버가 꺼질 때 실행돼요",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "app = FastAPI(lifespan=lifespan)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "@app.exception_handler(TimeoutError)",
   "s": 4
  },
  {
   "t": "def too_slow(request: Request, exc: TimeoutError):",
   "s": 4
  },
  {
   "t": "    return JSONResponse({\"detail\": \"지금은 답할 수 없어요. 잠시 뒤 다시 시도해 주세요.\"}, status_code=503)",
   "s": 4
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "@app.post(\"/ask\")",
   "s": 3
  },
  {
   "t": "def ask_shared(body: Question, request: Request) -> Reply:",
   "s": 3
  },
  {
   "t": "    return request.app.state.rag.ask(body.question)  # 준비해 둔 것을 꺼내 쓰기",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "Rag.made = 0",
   "s": 3
  },
  {
   "t": "with TestClient(app) as client:  # with로 열어야 lifespan이 실행돼요",
   "s": 3
  },
  {
   "t": "    for _ in range(3):",
   "s": 3
  },
  {
   "t": "        client.post(\"/ask\", json={\"question\": \"신청 마감 시간은 언제인가요?\"})",
   "s": 3
  },
  {
   "t": "made_once = Rag.made",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 고장은 고장이라고 알리기",
   "s": 4
  },
  {
   "t": "Rag.broken = True",
   "s": 4
  },
  {
   "t": "with TestClient(app, raise_server_exceptions=False) as client:  # 서버에서 난 오류를 파이썬 예외 대신 HTTP 응답으로 받기",
   "s": 4
  },
  {
   "t": "    down = client.post(\"/ask\", json={\"question\": \"신청 마감 시간은 언제인가요?\"})",
   "s": 4
  },
  {
   "t": "Rag.broken = False",
   "s": 4
  }
 ],
 "names": {
  "1": "답하는 함수를 주소에 연결하기",
  "2": "이상한 요청은 들어오기 전에 돌려보내기",
  "3": "RAG는 한 번만 준비하기",
  "4": "고장은 고장이라고 알리기"
 },
 "range": [
  1,
  4
 ],
 "outs": {
  "s1": {
   "title": "① POST /ask",
   "cols": [
    "보낸 JSON",
    "HTTP",
    "받은 JSON"
   ],
   "rows": [
    [
     "<code>{&quot;question&quot;: &quot;신청 마감 시간은 언제인가요?&quot;}</code>",
     200,
     "<code>{&quot;answer&quot;: &quot;온라인 신청은 오후 6시에 마감해요.&quot;, &quot;sources&quot;: [&quot;신청 마감&quot;]}</code>"
    ],
    [
     "<code>{&quot;question&quot;: &quot;주차 요금은 얼마인가요?&quot;}</code>",
     200,
     "<code>{&quot;answer&quot;: &quot;자료에 없어요.&quot;, &quot;sources&quot;: []}</code>"
    ]
   ],
   "notes": [
    "파이썬 dict가 JSON이 되어 나갔어요. 이제 웹 화면이든 휴대폰 앱이든 이 주소로 물어볼 수 있어요.",
    "자료에 답이 없어도 200이에요. 서버는 할 일을 제대로 했고, \"없다\"가 그 결과니까요."
   ]
  },
  "b2": {
   "title": "길이를 정하지 않고 question: str만 쓰면",
   "cols": [
    "보낸 질문",
    "HTTP",
    "RAG를 불렀나"
   ],
   "rows": [
    [
     "빈 글자",
     200,
     "<span class=\"bad\">예</span>"
    ],
    [
     "100,000자",
     200,
     "<span class=\"bad\">예</span>"
    ]
   ],
   "notes": [
    "둘 다 RAG까지 갔어요. 진짜 모델이었다면 빈 질문에도, 책 한 권 길이의 질문에도 돈을 냈을 거예요."
   ]
  },
  "s2": {
   "title": "② 길이를 정해 두면",
   "cols": [
    "요청",
    "HTTP",
    "어디가",
    "왜"
   ],
   "rows": [
    [
     "질문이 빈 글자",
     422,
     "<code>body.question</code>",
     "<code>string_too_short</code> (5글자보다 짧아요)"
    ],
    [
     "질문 칸이 없음",
     422,
     "<code>body.question</code>",
     "<code>missing</code> (꼭 있어야 할 칸이 없어요)"
    ],
    [
     "질문이 100,000자",
     422,
     "<code>body.question</code>",
     "<code>string_too_long</code> (300글자보다 길어요)"
    ]
   ],
   "notes": [
    "우리 함수는 실행되지 않았어요. FastAPI가 먼저 검사하고, 어느 칸이 왜 틀렸는지까지 적어서 돌려줬어요."
   ]
  },
  "s3": {
   "title": "③ 질문을 세 번 보냈을 때 RAG를 준비한 횟수",
   "cols": [
    "",
    "준비한 횟수",
    "준비에 5초가 걸린다면"
   ],
   "rows": [
    [
     "①의 앱 (요청마다 <code>Rag()</code>)",
     "3번",
     "질문마다 5초씩, 모두 15초"
    ],
    [
     "lifespan을 쓴 앱",
     "<b>1번</b>",
     "켤 때 5초, 그 뒤로는 0초"
    ]
   ],
   "notes": [
    "준비한 횟수는 실제로 센 값이고, 5초는 이해를 돕는 가정이에요."
   ]
  },
  "b4": {
   "title": "모델이 답하지 않으면, ③까지의 앱은",
   "lines": [
    [
     "HTTP → 500",
     1,
     "bad"
    ],
    [
     "본문 → Internal Server Error",
     2,
     "bad"
    ]
   ],
   "notes": [
    "서버에 버그가 있을 때와 똑같은 번호예요.",
    "무슨 일인지, 다시 해 봐도 되는지 알 수 없어요."
   ]
  },
  "s4": {
   "title": "④ 네 가지 결과를 받는 쪽에서 보면",
   "cols": [
    "상황",
    "HTTP",
    "받은 것",
    "받는 쪽이 할 일"
   ],
   "rows": [
    [
     "답을 찾음",
     200,
     "온라인 신청은 오후 6시에 마감해요.",
     "답을 보여 줘요"
    ],
    [
     "자료에 답이 없음",
     200,
     "자료에 없어요.",
     "없다고 보여 줘요"
    ],
    [
     "요청이 이상함",
     422,
     "어느 칸이 왜 틀렸는지",
     "질문을 고쳐 보내요"
    ],
    [
     "<b>모델이 고장</b>",
     "<b>503</b>",
     "지금은 답할 수 없어요. 잠시 뒤 다시 시도해 주세요.",
     "잠시 뒤 다시 보내요"
    ]
   ],
   "notes": [
    "\"자료에 없어요\"와 \"지금은 답할 수 없어요\"가 다른 번호로 나가요. 고장까지 200으로 보내면, 모델이 하루 종일 멈춰 있어도 아무도 몰라요."
   ]
  },
  "final": {
   "title": "핵심과, 붙인 것",
   "cols": [
    "단계",
    "하는 일",
    "없으면"
   ],
   "rows": [
    [
     "<b>① 주소에 연결</b>",
     "함수에 <code>@app.post</code>",
     "다른 프로그램이 못 불러요"
    ],
    [
     "② 이상한 요청",
     "<code>Field</code>로 길이 정하기",
     "빈 질문에도 모델 비용을 내요"
    ],
    [
     "③ 한 번만 준비",
     "<code>lifespan</code>",
     "질문마다 몇 초씩 기다려요"
    ],
    [
     "④ 고장 알리기",
     "<code>exception_handler</code>",
     "고장인지 버그인지 알 수 없어요"
    ]
   ],
   "notes": [
    "①만 있어도 API예요. ②~④는 여러 사람이 실제로 쓰기 시작하면 필요해져요."
   ]
  }
 },
 "flow": [
  [
   1,
   "핵심",
   "함수를 주소에 연결",
   "POST /ask"
  ],
  [
   2,
   "이상한 요청",
   "먼저 돌려보내기",
   "422"
  ],
  [
   3,
   "한 번만 준비",
   "lifespan",
   "3번 → 1번"
  ],
  [
   4,
   "고장",
   "다른 번호로 알리기",
   "503"
  ]
 ],
 "env": "Python 3.13.16, fastapi 0.141.1, pydantic 2.13.4, httpx 0.28.1"
};
