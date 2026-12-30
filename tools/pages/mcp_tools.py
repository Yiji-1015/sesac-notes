"""백엔드 > Agent > MCP로 도구 연결하기 (2부 Day08 2026-12-30).
실행: practice_assignment/.venv/Scripts/python.exe tools/pages/mcp_tools.py   (20초쯤, mcp 2.x 필요)
핵심 질문: 다른 프로그램에 있는 도구를, 그 도구의 코드를 가져오지 않고 어떻게 쓸까?
"""
from html import escape
from importlib.metadata import version
from pathlib import Path
import asyncio
import json
import shutil
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "mcp"
FILE = "use_tools.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
work = S.workdir(EX)
ns = S.run(code, 5, work, filename=FILE)
outs = {}
show = lambda v: json.dumps(v, ensure_ascii=False)  # noqa: E731

# 오가는 글을 옆에서 적어 두는 중계 프로그램 (노트에만 쓰고 실습 파일에는 없음)
(work / "tee.py").write_text('''import subprocess, sys, threading
p = subprocess.Popen([sys.executable, sys.argv[1]], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
log = open(sys.argv[2], "ab", buffering=0)
def up():
    for line in sys.stdin.buffer:
        log.write(b"> " + line); p.stdin.write(line); p.stdin.flush()
    p.stdin.close()
threading.Thread(target=up, daemon=True).start()
for line in p.stdout:
    log.write(b"< " + line); sys.stdout.buffer.write(line); sys.stdout.buffer.flush()
''', encoding="utf-8")
log = work / "wire.log"
spy = ns["StdioServerParameters"](command=sys.executable, args=[str(work / "tee.py"), str(work / "server.py"), str(log)])
version_used = {}


async def record():
    async with ns["Client"](spy) as client:
        version_used["v"] = client.protocol_version
        await client.list_tools()
        await client.call_tool("free_hours", {"room": "A", "day": "2026-12-31"})


asyncio.run(record())
wire = [(ln[0], json.loads(ln[2:])) for ln in log.read_text(encoding="utf-8").splitlines()]
S.claim([m["method"] for d, m in wire if d == ">"] == ["server/discover", "tools/list", "tools/call"], "오간 요청은 discover, list, call 셋")
send, back = [(m) for d, m in wire if m.get("id") == 3]
send["params"].pop("_meta"); back["result"] = {k: back["result"][k] for k in ("content", "isError", "structuredContent")}  # noqa: E702
outs["wire"] = S.box("도구를 부를 때 실제로 오간 글 (덧붙는 정보는 뺐어요)", [("보냄 → " + show(send), 1), ("받음 ← " + show(back), 2)],
                     ["<code>method</code>는 할 일, <code>params</code>는 도구 이름과 인수예요. 번호 <code>id</code>로 어느 요청의 답인지 짝을 맞춰요.", "이런 약속을 JSON-RPC라고 해요. 직접 쓸 일은 없고 <code>mcp</code> 패키지가 만들어 줘요."])

outs["server"] = S.box("server.py: 도구를 가진 쪽 전체 코드", (EX / "server.py").read_text(encoding="utf-8").splitlines()[1:],
                       ["<code>@mcp.tool()</code>을 붙인 함수가 도구예요. 함수 이름, 설명, 인수의 타입이 그대로 도구 안내문이 돼요.", "이 파일은 직접 켜지 않아요. 쓰는 쪽이 켜고 꺼요."])
outs["books"] = S.box("server_books.py: 다른 도구를 가진 다른 서버", (EX / "server_books.py").read_text(encoding="utf-8").splitlines()[1:],
                      ["<code>ToolError</code>에 적은 말은 쓰는 쪽(모델)에게 그대로 전해져요. 다른 오류는 내부 사정이 새지 않게 \"실패했다\"고만 전해요."])

t = ns["tools"][0]
S.claim(len(ns["tools"]) == 1 and t.input_schema["properties"]["room"]["enum"] == ["A", "B"], "목록에 도구 하나, room은 A나 B")
outs["s1"] = S.box("① 받은 도구 목록", [f"len(tools) → {len(ns['tools'])}", f"tools[0].name → {t.name}", f"tools[0].description → {t.description}", ("tools[0].input_schema → " + show(t.input_schema), 1)],
                   ["server.py에 적은 <code>Literal[\"A\", \"B\"]</code>는 \"둘 중 하나\"로, <code>date</code>는 날짜 모양의 문자열로 바뀌어 왔어요. 쓰는 쪽은 server.py를 읽거나 import하지 않았는데 쓰는 법을 알게 됐어요."])
r = ns["result"]
S.claim(r.structured_content == {"result": [12, 13, 15, 16]} and not r.is_error, "A방은 12, 13, 15, 16시가 빈다")
outs["s2"] = S.box("② 부른 결과", [("result.structured_content → " + show(r.structured_content), 1), (f"[b.text for b in result.content] → {[b.text for b in r.content]}", 2), f"result.is_error → {r.is_error}"],
                   ["코드가 쓰기 좋은 값이에요. 숫자는 숫자로 와요.", "같은 답을 글자로 담은 거예요. 모델은 글을 읽으니 이쪽을 넘겨요."])
w = ns["wrong"]
S.claim(w.is_error and w.structured_content is None and "'A' or 'B'" in w.content[0].text, "C방은 함수에 닿기 전에 막힌다")
outs["s3"] = S.box("③ 없는 방 C를 물으면", [(f"wrong.is_error → {w.is_error}", 1, "bad"), *[ln for ln in w.content[0].text.splitlines()[:3]]],
                   ["파이썬 오류로 멈추지 않고 <b>실패했다는 결과</b>가 와요. 그래서 <code>is_error</code>를 꼭 봐야 해요.",
                    "\"room은 A나 B여야 해요\"라는 뜻이에요. 모델이 이 글을 읽고 인수를 고쳐 다시 부를 수 있어요. 함수 안에는 검사 코드를 한 줄도 쓰지 않았어요."])
ROLE = {"user": "사용자", "assistant": "모델", "tool": "도구 결과"}


def chat(ms):
    rows = []
    for m in ms:
        f = m.get("tool_calls", [{}])[0].get("function")
        rows.append([ROLE[m["role"]], f"<code>{escape(f['name'])}</code> 불러 줘: <code>{escape(f['arguments'])}</code>" if f else escape(m["content"])])
    return rows


rc, bc = ns["room_chat"], ns["book_chat"]
S.claim(len(rc) == len(bc) == 4 and "15" in rc[-1]["content"] and "440" in bc[-1]["content"], "두 대화 모두 네 줄로 끝난다")
outs["s4"] = S.table("④ room_chat", ["누가", "내용"], chat(rc), ["둘째 줄에서 모델은 <b>부탁만</b> 했어요. 실제로 서버를 부른 건 우리 코드이고, 셋째 줄이 서버의 답이에요."])
outs["s5"] = S.table("⑤ book_chat", ["누가", "내용"], chat(bc), ["<code>ask</code>는 한 글자도 고치지 않았어요. 서버를 켜는 명령만 바꾸니 도구 이름, 설명, 인수가 새로 따라왔어요."])

flow = [[1, "목록 받기", "무슨 도구가 있나", "이름, 설명, 인수"], [2, "부르기", "이름 + 인수", "[12, 13, 15, 16]"], [3, "틀린 인수", "없는 방 C", "is_error"], [4, "모델과 잇기", "모델이 고르고", "코드가 부르고"], [5, "바꿔 끼우기", "다른 서버", "코드는 그대로"]]
S.save(ROOT / "topics" / "backend" / "mcp-tools-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow,
                                                          "env": f"Python {sys.version.split()[0]}, mcp {version('mcp')} (MCP 규약 {version_used['v']}), 모델 호출 없음 (가짜 모델)"})
why = f"""<p><a href="agent-tools.html">AI Agent와 도구</a>에서는 도구 함수와 모델을 부르는 코드가 한 파일에 있었어요. 그런데 도구를 다른 팀이 만들었다면요? 같은 도구를 내 Agent에서도, Claude 같은 앱에서도, 편집기에서도 쓰고 싶다면요?</p>
<p>쓰는 프로그램마다 도구 코드를 복사하고 안내문을 다시 써야 해요. 도구가 바뀌면 전부 고쳐야 하고요.</p>
<p><b>MCP</b>(Model Context Protocol)는 이걸 푸는 공통 약속이에요. 도구를 가진 쪽(<b>서버</b>)이 \"무슨 도구가 있는지 알려 줘\"와 \"이 도구를 불러 줘\"에 정해진 모양으로 답해요. 쓰는 쪽(<b>클라이언트</b>)은 그 약속만 알면 어느 서버의 도구든 쓸 수 있어요. 충전기마다 단자가 다르던 것을 USB-C 하나로 맞춘 것과 비슷해요.</p>
<p>여기서는 스터디룸의 빈 시간을 알려 주는 서버를 써요.</p>{K.out("server")}"""
whole = """<p>목록을 받고 → 부르고 → 실패를 확인하고 → 모델과 잇고 → 서버를 바꿔 끼워요. 앞의 셋이 MCP의 전부이고, 뒤의 둘은 그걸로 얻는 것이에요. 상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>
<p>아래에서 키워 가는 코드는 <b>쓰는 쪽</b>인 <code>use_tools.py</code>예요. 위의 <code>server.py</code>는 고치지 않아요.</p>"""
steps = [
    K.step(1, names[1], "서버를 켜는 명령만 알면, 어떤 도구가 있고 인수가 무엇인지는 <b>서버가 알려 줘요.</b>",
           K.idea("처음 간 식당에서 주방에 들어가 볼 필요는 없어요. 메뉴판을 달라고 하면 돼요. <code>list_tools</code>가 메뉴판을 받는 일이에요.",
                  "서버는 별도의 프로그램이에요. 우리 코드가 <code>python server.py</code>를 뒤에서 켜고, 그 프로그램의 <b>표준 입력</b>으로 요청을 써 넣고 <b>표준 출력</b>에서 답을 읽어요. 이 방식을 stdio라고 해요. 인터넷도 포트 번호도 필요 없어요.")
           + K.result("s1")
           + K.code_table([("StdioServerParameters(command=, args=)", "서버를 켜는 명령. <code>sys.executable</code>은 지금 쓰는 파이썬이에요"), ("async with Client(server) as client:", "들어갈 때 서버를 켜서 붙고, 나올 때 끊고 꺼요"), ("await client.list_tools()", "답이 올 때까지 기다리기. <code>mcp</code>의 함수는 모두 <code>await</code>로 불러요"),
                         ("asyncio.run(...)", "<code>async</code> 함수를 보통 코드에서 실행하기")]), "s1"),
    K.step(2, names[2], "메뉴판에서 본 이름과 인수를 보내면, 서버 안에서 함수가 실행되고 결과만 돌아와요.",
           K.idea("계산은 서버 쪽에서 일어나요. 예약 기록(<code>BOOKED</code>)도 서버 안에만 있어서, 쓰는 쪽은 결과만 볼 수 있어요.")
           + K.result("s2") + "<p>그 사이에 두 프로그램이 주고받은 글은 이래요.</p>" + K.out("wire")
           + K.code_table([("client.call_tool(\"free_hours\", {...})", "도구 이름과 인수 dict. 날짜는 <code>\"2026-12-31\"</code>처럼 글자로 보내면 서버가 <code>date</code>로 바꿔요")]), "s2"),
    K.step(3, names[3], "약속에 어긋난 인수는 <b>함수가 실행되기 전에</b> 서버가 막고, 실패했다는 결과를 돌려줘요.",
           K.idea("모델은 없는 방 번호나 \"내일\" 같은 날짜를 보내기도 해요. ①에서 본 인수 안내문은 설명일 뿐 아니라 검사 기준이기도 해요.")
           + K.result("s3")
           + "<p>타입은 맞지만 일이 안 되는 때도 있어요. 책 제목이 틀린 경우처럼요. 그럴 때는 서버가 <code>ToolError</code>로 이유를 말해 줘요. ⑤의 서버에 예가 있어요.</p>"
           + K.code_table([("wrong.is_error", "실패면 <code>True</code>. 이때 <code>structured_content</code>는 <code>None</code>이라, 확인 없이 꺼내 쓰면 엉뚱한 곳에서 오류가 나요")]), "s3"),
    K.step(4, names[4], "MCP는 모델을 부르지 않아요. <b>목록을 모델에게 건네고, 모델이 고른 도구를 대신 부르는 건</b> 우리 코드예요.",
           K.idea("모델은 \"free_hours를 A방, 12월 31일로 불러 줘\"라는 글만 써요. 우리 코드가 그 글을 읽어 서버에 전하고, 결과를 다시 모델에게 보여 줘요.",
                  "①의 목록과 모델 API가 받는 도구 목록은 거의 같은 모양이라, 이름만 옮겨 담으면 돼요.")
           + K.result("s4")
           + K.code_table([("\"parameters\": t.input_schema", "서버가 준 인수 안내문을 그대로 모델에게"), ("while \"tool_calls\" in (reply := ...)", "모델이 도구를 부탁하는 동안 반복. 부탁이 없으면 그게 마지막 답이에요"), ("json.loads(wanted[\"arguments\"])", "모델은 인수를 JSON 글자로 써요. dict로 바꿔 보내요"), ("fake_model", "진짜 모델 자리. 키 없이 돌려 보려고 답을 정해 둔 함수예요")])
           + "<p>반복 횟수를 막거나 위험한 도구 앞에서 사람에게 묻는 일은 MCP가 해 주지 않아요. <a href=\"agent-tool-control.html\">Agent 도구 실행 제어</a>의 방법을 이 반복문에 똑같이 써요.</p>", "s4"),
    K.step(5, names[5], "서버를 켜는 명령만 바꾸면 <b>같은 코드로</b> 전혀 다른 도구를 써요. 이게 MCP를 쓰는 이유예요.",
           K.idea("이번에는 책 자리를 찾는 서버예요. 도구 이름도 인수도 달라요.") + K.out("books") + K.result("s5")
           + "<p>반대 방향도 같아요. <code>server.py</code>를 고치지 않고 Claude Desktop, Cursor 같은 앱에 붙일 수 있어요. 앱의 설정 파일에 같은 켜는 명령을 적어요.</p>"
           + "<pre><code>{\n  \"mcpServers\": {\n    \"rooms\": {\n      \"command\": \"C:/경로/python.exe\",\n      \"args\": [\"C:/경로/server.py\"]\n    }\n  }\n}</code></pre>", "s5"),
]
practice = [
    ("도구를 쓰는 곳이 내 코드 하나뿐이다", "MCP가 없어도 돼요. 함수에 <code>@tool</code>을 붙이는 쪽이 더 짧아요. 여러 프로그램이 같이 쓰거나 남이 만든 도구를 쓸 때 MCP가 값을 해요."),
    ("서버를 다른 컴퓨터에 둔다", "서버는 <code>mcp.run(transport=\"streamable-http\")</code>로 켜 두고, 쓰는 쪽은 <code>Client(\"http://주소:8000/mcp\")</code>로 바꿔요. 나머지 코드는 같아요. 밖에 열면 로그인(권한 확인)이 꼭 있어야 해요."),
    ("서버에서 print로 확인하고 싶다", "stdio 서버의 표준 출력은 답을 보내는 길이에요. 거기에 다른 글을 섞지 말고 <code>print(..., file=sys.stderr)</code>나 <code>logging</code>을 써요."),
    ("남이 만든 서버를 붙인다", "내 컴퓨터에서 내 권한으로 도는 프로그램이에요. 믿을 수 있는 곳 것만 쓰고, 도구 설명과 결과에 적힌 지시도 그대로 믿지 않아요."),
    ("서버에 API 키가 필요하다", "내 환경 변수는 서버로 넘어가지 않아요. <code>StdioServerParameters(..., env={\"MY_KEY\": ...})</code>로 필요한 것만 넘겨요."),
    ("③을 실행하니 INFO 줄이 뜬다", "서버가 \"인수를 거절했다\"고 남긴 기록이에요. 오류가 아니에요."),
    ("인터넷 예제가 안 돌아간다", "<code>mcp</code> 1.x 예제는 <code>FastMCP</code>와 <code>ClientSession</code>을 써요. 2.x에서는 <code>MCPServer</code>와 <code>Client</code>예요. 예전 규약은 <code>initialize</code>로 인사부터 했는데, 지금 규약(" + version_used["v"] + ")은 <code>server/discover</code>로 물어봐요. 어느 쪽이든 패키지가 알아서 해요."),
]
libs = [("서버", "<code>MCPServer</code>, <code>@mcp.tool()</code>, <code>mcp.run()</code>, <code>ToolError</code>", "함수를 도구로 내놓기 (mcp)"), ("①", "<code>Client</code>, <code>StdioServerParameters</code>, <code>list_tools</code>", "서버를 켜서 붙고 목록 받기 (mcp)"),
        ("②③", "<code>call_tool</code>, <code>structured_content</code>, <code>is_error</code>", "부르고 결과 읽기 (mcp)"), ("①~⑤", "<code>asyncio.run</code>", "<code>async</code> 함수 실행 (표준 라이브러리)")]
K.build(ROOT / "topics" / "backend" / "mcp-tools.html", title="MCP로 도구 연결하기", h1="MCP로 도구 연결하기", track="백엔드", crumb="백엔드 &gt; Agent",
        one_line="MCP는 <b>도구를 가진 프로그램</b>과 <b>도구를 쓰는 프로그램</b> 사이의 공통 약속이에요. 쓰는 쪽은 도구 코드를 몰라도 <b>목록을 받고, 이름과 인수로 불러요.</b> 그래서 서버만 바꿔 끼우면 다른 도구를 써요.",
        why=why, whole=whole, steps=steps, code_file=f"examples/mcp/{FILE}", practice=practice, libs=libs,
        libs_note="<code>list_tools</code>(바깥 함수), <code>call</code>, <code>fake_model</code>, <code>ask</code>는 이 파일 안에서 정의했어요.",
        next_rows=[("<a href=\"agent-tools.html\">AI Agent와 도구</a>", "한 파일 안에서 도구를 만들고 모델과 잇기"), ("<a href=\"agent-tool-control.html\">Agent 도구 실행 제어</a>", "위험한 도구, 끝없는 반복 막기")],
        sources=["다루는 범위: 2부 Day08 (2026-12-30) AI Core Agent 중 MCP로 도구 공개하기. 규약을 손으로 구현하는 대신 공식 패키지로 썼어요", "데이터: 연습용 예약과 책 자리 (직접 만든 값)", "결과 값: <code>tools/pages/mcp_tools.py</code>가 서버를 실제로 켜서 얻은 결과",
                 "공식 문서: <a href=\"https://py.sdk.modelcontextprotocol.io/\" target=\"_blank\">MCP Python SDK</a>, <a href=\"https://py.sdk.modelcontextprotocol.io/client/\" target=\"_blank\">Client</a>, <a href=\"https://py.sdk.modelcontextprotocol.io/servers/handling-errors/\" target=\"_blank\">오류 다루기</a>, <a href=\"https://modelcontextprotocol.io/\" target=\"_blank\">Model Context Protocol</a>"])
shutil.rmtree(work, ignore_errors=True)
for k in outs:
    print(k, outs[k].get("lines") or outs[k].get("rows"))
