# MCP 서버의 도구를 쓰는 쪽(클라이언트) 전체 코드. 노트의 단계 번호가 이 파일의 번호 주석과 1:1로 맞아요.
# 같은 폴더의 server.py(스터디룸), server_books.py(책 찾기)를 이 코드가 알아서 켜고 꺼요.
# 모델 자리는 미리 정한 도구를 부르는 가짜 함수(fake_model)예요. 키도 비용도 없어요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

import asyncio                                                   #@1
import json                                                      #@4
import sys                                                       #@1
from pathlib import Path                                         #@1
from mcp import Client, StdioServerParameters                    #@1

HERE = Path(__file__).resolve().parent                           #@1

# ① 서버에 붙어 도구 목록 받기
rooms = StdioServerParameters(command=sys.executable, args=[str(HERE / "server.py")])   # 서버를 켜는 명령

async def list_tools(server):
    async with Client(server) as client:                         # 들어갈 때 서버를 켜고, 나올 때 꺼요
        return (await client.list_tools()).tools

tools = asyncio.run(list_tools(rooms))

# ② 이름과 인수로 도구 부르기
async def call(server, name, arguments):
    async with Client(server) as client:
        return await client.call_tool(name, arguments)

result = asyncio.run(call(rooms, "free_hours", {"room": "A", "day": "2026-12-31"}))

# ③ 틀린 인수를 보내면
wrong = asyncio.run(call(rooms, "free_hours", {"room": "C", "day": "2026-12-31"}))

# ④ 모델에게 목록을 주고, 고른 도구를 대신 부르기
PLANS = {"12월 31일에 스터디룸 A는 언제 비어?": ("free_hours", {"room": "A", "day": "2026-12-31"}),
         "코스모스는 어디 있어?": ("find_book", {"title": "코스모스"})}   # 진짜 모델은 도구 설명을 읽고 스스로 골라요

def fake_model(messages, specs):
    if messages[-1]["role"] == "tool":                           # 도구 결과를 받았으면 그걸로 답해요
        return {"role": "assistant", "content": f"찾은 결과예요: {messages[-1]['content']}"}
    name, arguments = PLANS[messages[-1]["content"]]
    assert name in [s["function"]["name"] for s in specs]        # 받은 목록에 있는 도구만 고를 수 있어요
    return {"role": "assistant", "tool_calls": [{"id": "call_1", "type": "function",
            "function": {"name": name, "arguments": json.dumps(arguments, ensure_ascii=False)}}]}

async def ask(server, question):
    async with Client(server) as client:
        specs = [{"type": "function", "function": {"name": t.name, "description": t.description, "parameters": t.input_schema}}
                 for t in (await client.list_tools()).tools]     # MCP 목록 → 모델 API가 받는 모양
        messages = [{"role": "user", "content": question}]
        while "tool_calls" in (reply := fake_model(messages, specs)):
            messages.append(reply)
            for request in reply["tool_calls"]:
                wanted = request["function"]
                got = await client.call_tool(wanted["name"], json.loads(wanted["arguments"]))
                text = ", ".join(block.text for block in got.content)
                messages.append({"role": "tool", "tool_call_id": request["id"], "content": text})
        return messages + [reply]

room_chat = asyncio.run(ask(rooms, "12월 31일에 스터디룸 A는 언제 비어?"))

# ⑤ 다른 서버로 바꿔 끼우기
books = StdioServerParameters(command=sys.executable, args=[str(HERE / "server_books.py")])
book_chat = asyncio.run(ask(books, "코스모스는 어디 있어?"))
