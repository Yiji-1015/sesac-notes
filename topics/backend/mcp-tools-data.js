window.PAGE = {
 "code": [
  {
   "t": "import asyncio",
   "s": 1
  },
  {
   "t": "import json",
   "s": 4
  },
  {
   "t": "import sys",
   "s": 1
  },
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "from mcp import Client, StdioServerParameters",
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
   "t": "# ① 서버에 붙어 도구 목록 받기",
   "s": 1
  },
  {
   "t": "rooms = StdioServerParameters(command=sys.executable, args=[str(HERE / \"server.py\")])  # 서버를 켜는 명령",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "async def list_tools(server):",
   "s": 1
  },
  {
   "t": "    async with Client(server) as client:  # 들어갈 때 서버를 켜고, 나올 때 꺼요",
   "s": 1
  },
  {
   "t": "        return (await client.list_tools()).tools",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "tools = asyncio.run(list_tools(rooms))",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 이름과 인수로 도구 부르기",
   "s": 2
  },
  {
   "t": "async def call(server, name, arguments):",
   "s": 2
  },
  {
   "t": "    async with Client(server) as client:",
   "s": 2
  },
  {
   "t": "        return await client.call_tool(name, arguments)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "result = asyncio.run(call(rooms, \"free_hours\", {\"room\": \"A\", \"day\": \"2026-12-31\"}))",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 틀린 인수를 보내면",
   "s": 3
  },
  {
   "t": "wrong = asyncio.run(call(rooms, \"free_hours\", {\"room\": \"C\", \"day\": \"2026-12-31\"}))",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 모델에게 목록을 주고, 고른 도구를 대신 부르기",
   "s": 4
  },
  {
   "t": "PLANS = {\"12월 31일에 스터디룸 A는 언제 비어?\": (\"free_hours\", {\"room\": \"A\", \"day\": \"2026-12-31\"}),",
   "s": 4
  },
  {
   "t": "         \"코스모스는 어디 있어?\": (\"find_book\", {\"title\": \"코스모스\"})}  # 진짜 모델은 도구 설명을 읽고 스스로 골라요",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "def fake_model(messages, specs):",
   "s": 4
  },
  {
   "t": "    if messages[-1][\"role\"] == \"tool\":  # 도구 결과를 받았으면 그걸로 답해요",
   "s": 4
  },
  {
   "t": "        return {\"role\": \"assistant\", \"content\": f\"찾은 결과예요: {messages[-1]['content']}\"}",
   "s": 4
  },
  {
   "t": "    name, arguments = PLANS[messages[-1][\"content\"]]",
   "s": 4
  },
  {
   "t": "    assert name in [s[\"function\"][\"name\"] for s in specs]  # 받은 목록에 있는 도구만 고를 수 있어요",
   "s": 4
  },
  {
   "t": "    return {\"role\": \"assistant\", \"tool_calls\": [{\"id\": \"call_1\", \"type\": \"function\",",
   "s": 4
  },
  {
   "t": "            \"function\": {\"name\": name, \"arguments\": json.dumps(arguments, ensure_ascii=False)}}]}",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "async def ask(server, question):",
   "s": 4
  },
  {
   "t": "    async with Client(server) as client:",
   "s": 4
  },
  {
   "t": "        specs = [{\"type\": \"function\", \"function\": {\"name\": t.name, \"description\": t.description, \"parameters\": t.input_schema}}",
   "s": 4
  },
  {
   "t": "                 for t in (await client.list_tools()).tools]  # MCP 목록 → 모델 API가 받는 모양",
   "s": 4
  },
  {
   "t": "        messages = [{\"role\": \"user\", \"content\": question}]",
   "s": 4
  },
  {
   "t": "        while \"tool_calls\" in (reply := fake_model(messages, specs)):",
   "s": 4
  },
  {
   "t": "            messages.append(reply)",
   "s": 4
  },
  {
   "t": "            for request in reply[\"tool_calls\"]:",
   "s": 4
  },
  {
   "t": "                wanted = request[\"function\"]",
   "s": 4
  },
  {
   "t": "                got = await client.call_tool(wanted[\"name\"], json.loads(wanted[\"arguments\"]))",
   "s": 4
  },
  {
   "t": "                text = \", \".join(block.text for block in got.content)",
   "s": 4
  },
  {
   "t": "                messages.append({\"role\": \"tool\", \"tool_call_id\": request[\"id\"], \"content\": text})",
   "s": 4
  },
  {
   "t": "        return messages + [reply]",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "room_chat = asyncio.run(ask(rooms, \"12월 31일에 스터디룸 A는 언제 비어?\"))",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 다른 서버로 바꿔 끼우기",
   "s": 5
  },
  {
   "t": "books = StdioServerParameters(command=sys.executable, args=[str(HERE / \"server_books.py\")])",
   "s": 5
  },
  {
   "t": "book_chat = asyncio.run(ask(books, \"코스모스는 어디 있어?\"))",
   "s": 5
  }
 ],
 "names": {
  "1": "서버에 붙어 도구 목록 받기",
  "2": "이름과 인수로 도구 부르기",
  "3": "틀린 인수를 보내면",
  "4": "모델에게 목록을 주고, 고른 도구를 대신 부르기",
  "5": "다른 서버로 바꿔 끼우기"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "wire": {
   "title": "도구를 부를 때 실제로 오간 글 (덧붙는 정보는 뺐어요)",
   "lines": [
    [
     "보냄 → {\"jsonrpc\": \"2.0\", \"id\": 3, \"method\": \"tools/call\", \"params\": {\"name\": \"free_hours\", \"arguments\": {\"room\": \"A\", \"day\": \"2026-12-31\"}}}",
     1
    ],
    [
     "받음 ← {\"jsonrpc\": \"2.0\", \"id\": 3, \"result\": {\"content\": [{\"text\": \"12\", \"type\": \"text\"}, {\"text\": \"13\", \"type\": \"text\"}, {\"text\": \"15\", \"type\": \"text\"}, {\"text\": \"16\", \"type\": \"text\"}], \"isError\": false, \"structuredContent\": {\"result\": [12, 13, 15, 16]}}}",
     2
    ]
   ],
   "notes": [
    "<code>method</code>는 할 일, <code>params</code>는 도구 이름과 인수예요. 번호 <code>id</code>로 어느 요청의 답인지 짝을 맞춰요.",
    "이런 약속을 JSON-RPC라고 해요. 직접 쓸 일은 없고 <code>mcp</code> 패키지가 만들어 줘요."
   ]
  },
  "server": {
   "title": "server.py: 도구를 가진 쪽 전체 코드",
   "lines": [
    "from datetime import date",
    "from typing import Literal",
    "from mcp.server import MCPServer",
    "",
    "mcp = MCPServer(\"스터디룸\")",
    "BOOKED = {(\"A\", date(2026, 12, 31)): [10, 11, 14], (\"B\", date(2026, 12, 31)): [13]}   # 예약된 시각 (연습용 데이터)",
    "",
    "@mcp.tool()",
    "def free_hours(room: Literal[\"A\", \"B\"], day: date) -> list[int]:",
    "    \"\"\"스터디룸이 비어 있는 시각을 알려 줘요. 운영 시간은 10시부터 17시까지예요.\"\"\"",
    "    booked = BOOKED.get((room, day), [])",
    "    return [hour for hour in range(10, 17) if hour not in booked]",
    "",
    "if __name__ == \"__main__\":",
    "    mcp.run()  # 표준 입력으로 요청을 받고 표준 출력으로 답해요"
   ],
   "notes": [
    "<code>@mcp.tool()</code>을 붙인 함수가 도구예요. 함수 이름, 설명, 인수의 타입이 그대로 도구 안내문이 돼요.",
    "이 파일은 직접 켜지 않아요. 쓰는 쪽이 켜고 꺼요."
   ]
  },
  "books": {
   "title": "server_books.py: 다른 도구를 가진 다른 서버",
   "lines": [
    "from mcp.server import MCPServer",
    "from mcp.server.mcpserver.exceptions import ToolError",
    "",
    "mcp = MCPServer(\"책 찾기\")",
    "SHELF = {\"어린 왕자\": \"2층 문학 860\", \"코스모스\": \"3층 과학 440\"}   # 연습용 데이터",
    "",
    "@mcp.tool()",
    "def find_book(title: str) -> str:",
    "    \"\"\"책 제목으로 책이 꽂힌 자리를 찾아요.\"\"\"",
    "    if title not in SHELF:",
    "        raise ToolError(f\"'{title}'은(는) 없어요. 제목을 다시 확인하세요.\")   # 모델이 읽고 고칠 수 있는 말로",
    "    return SHELF[title]",
    "",
    "if __name__ == \"__main__\":",
    "    mcp.run()"
   ],
   "notes": [
    "<code>ToolError</code>에 적은 말은 쓰는 쪽(모델)에게 그대로 전해져요. 다른 오류는 내부 사정이 새지 않게 \"실패했다\"고만 전해요."
   ]
  },
  "s1": {
   "title": "① 받은 도구 목록",
   "lines": [
    "len(tools) → 1",
    "tools[0].name → free_hours",
    "tools[0].description → 스터디룸이 비어 있는 시각을 알려 줘요. 운영 시간은 10시부터 17시까지예요.",
    [
     "tools[0].input_schema → {\"type\": \"object\", \"properties\": {\"room\": {\"enum\": [\"A\", \"B\"], \"type\": \"string\"}, \"day\": {\"format\": \"date\", \"type\": \"string\"}}, \"required\": [\"room\", \"day\"]}",
     1
    ]
   ],
   "notes": [
    "server.py에 적은 <code>Literal[\"A\", \"B\"]</code>는 \"둘 중 하나\"로, <code>date</code>는 날짜 모양의 문자열로 바뀌어 왔어요. 쓰는 쪽은 server.py를 읽거나 import하지 않았는데 쓰는 법을 알게 됐어요."
   ]
  },
  "s2": {
   "title": "② 부른 결과",
   "lines": [
    [
     "result.structured_content → {\"result\": [12, 13, 15, 16]}",
     1
    ],
    [
     "[b.text for b in result.content] → ['12', '13', '15', '16']",
     2
    ],
    "result.is_error → False"
   ],
   "notes": [
    "코드가 쓰기 좋은 값이에요. 숫자는 숫자로 와요.",
    "같은 답을 글자로 담은 거예요. 모델은 글을 읽으니 이쪽을 넘겨요."
   ]
  },
  "s3": {
   "title": "③ 없는 방 C를 물으면",
   "lines": [
    [
     "wrong.is_error → True",
     1,
     "bad"
    ],
    "Error executing tool free_hours: 1 validation error for free_hoursArguments",
    "room",
    "  Input should be 'A' or 'B' [type=literal_error]"
   ],
   "notes": [
    "파이썬 오류로 멈추지 않고 <b>실패했다는 결과</b>가 와요. 그래서 <code>is_error</code>를 꼭 봐야 해요.",
    "\"room은 A나 B여야 해요\"라는 뜻이에요. 모델이 이 글을 읽고 인수를 고쳐 다시 부를 수 있어요. 함수 안에는 검사 코드를 한 줄도 쓰지 않았어요."
   ]
  },
  "s4": {
   "title": "④ room_chat",
   "cols": [
    "누가",
    "내용"
   ],
   "rows": [
    [
     "사용자",
     "12월 31일에 스터디룸 A는 언제 비어?"
    ],
    [
     "모델",
     "<code>free_hours</code> 불러 줘: <code>{&quot;room&quot;: &quot;A&quot;, &quot;day&quot;: &quot;2026-12-31&quot;}</code>"
    ],
    [
     "도구 결과",
     "12, 13, 15, 16"
    ],
    [
     "모델",
     "찾은 결과예요: 12, 13, 15, 16"
    ]
   ],
   "notes": [
    "둘째 줄에서 모델은 <b>부탁만</b> 했어요. 실제로 서버를 부른 건 우리 코드이고, 셋째 줄이 서버의 답이에요."
   ]
  },
  "s5": {
   "title": "⑤ book_chat",
   "cols": [
    "누가",
    "내용"
   ],
   "rows": [
    [
     "사용자",
     "코스모스는 어디 있어?"
    ],
    [
     "모델",
     "<code>find_book</code> 불러 줘: <code>{&quot;title&quot;: &quot;코스모스&quot;}</code>"
    ],
    [
     "도구 결과",
     "3층 과학 440"
    ],
    [
     "모델",
     "찾은 결과예요: 3층 과학 440"
    ]
   ],
   "notes": [
    "<code>ask</code>는 한 글자도 고치지 않았어요. 서버를 켜는 명령만 바꾸니 도구 이름, 설명, 인수가 새로 따라왔어요."
   ]
  }
 },
 "flow": [
  [
   1,
   "목록 받기",
   "무슨 도구가 있나",
   "이름, 설명, 인수"
  ],
  [
   2,
   "부르기",
   "이름 + 인수",
   "[12, 13, 15, 16]"
  ],
  [
   3,
   "틀린 인수",
   "없는 방 C",
   "is_error"
  ],
  [
   4,
   "모델과 잇기",
   "모델이 고르고",
   "코드가 부르고"
  ],
  [
   5,
   "바꿔 끼우기",
   "다른 서버",
   "코드는 그대로"
  ]
 ],
 "env": "Python 3.13.16, mcp 2.4.1 (MCP 규약 2026-07-28), 모델 호출 없음 (가짜 모델)"
};
