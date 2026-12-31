"""백엔드 > Agent > Agent 도구 실행 제어 (Day32 2026-12-01).
①에서 도구를 쓰는 Agent를 끝까지 돌리고, ②~⑤는 "모델이 이렇게 하면 나는 사고"를 하나씩 막는다.
실행: python tools/pages/agent_control.py
"""
from html import escape
from importlib.metadata import version
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
EX = K.ROOT / "examples" / "agent_control"
FILE = "agent.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
runs = {k: S.run(code, k, S.workdir(EX), filename=FILE) for k in range(1, 6)}
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
outs = {}


def talk(messages):
    """메시지 목록을 '누가, 무엇을' 표의 행으로"""
    rows = []
    for m in messages:
        kind = type(m).__name__
        if kind == "HumanMessage":
            rows.append(["사용자", escape(m.content)])
        elif kind == "ToolMessage":
            bad = m.status == "error"
            text = escape(str(m.content)).replace("\n", "<br>")
            rows.append(["앱 (도구 결과)", f"<span class=\"bad\">{text}</span>" if bad else c(m.content)])
        elif m.tool_calls:
            for call in m.tool_calls:
                args = ", ".join(f"{k}={v!r}" for k, v in call["args"].items())
                rows.append(["모델 (요청)", c(f"{call['name']}({args})")])
        else:
            rows.append(["모델 (답)", escape(m.content)])
    return rows


def results(messages):
    return [m for m in messages if type(m).__name__ == "ToolMessage"]


HEAD = ["누가", "무엇을"]

# ---------- ① ----------
ns = runs[1]
outs["reports"] = S.table("예제의 보고서 3개", ["번호", "제목", "본문"], [[n, *r] for n, r in ns["REPORTS"].items()])
normal = ns["normal"]
S.claim([m.name for m in results(normal)] == ["search_reports", "read_report"] and results(normal)[0].content == "[1, 2]" and
        all(m.status == "success" for m in results(normal)), "① 찾기, 읽기, 답의 순서로 끝난다")
outs["s1"] = S.table("① 메시지가 오간 순서", HEAD, talk(normal),
                     ["찾은 번호 <code>[1, 2]</code>를 보고, 모델이 그중 첫 번째인 1번을 읽어 달라고 했어요.", "도구가 두 번 실행됐지만 우리가 짠 반복문은 없어요. <code>create_agent</code>가 돌려 줬어요."])

# ---------- ② ----------
retried = runs[2]["retried"]
first = results(retried)[0]
S.claim(first.status == "error" and "valid integer" in first.content and [m.status for m in results(retried)] == ["error", "success", "success"], "② 틀린 입력은 오류로 돌아가고 다음 시도는 성공한다")
outs["s2"] = S.table("② 번호 자리에 글자를 넣으면", HEAD, talk(retried),
                     ["첫 요청은 <code>read_report</code> 함수까지 가지 않았어요. 입력 모양에서 걸렸어요.", "오류 글에 무엇이 틀렸는지(정수여야 함) 적혀 있어서, 모델이 번호부터 찾는 길로 바꿀 수 있어요."])

# ---------- ③ ----------
ns = runs[3]
stopped = ns["stopped"]
S.claim(ns["after_accident"] == [2, 3] and ns["after_guard"] == [1, 2, 3], "③ 막지 않으면 1번이 지워지고, 막으면 남는다")
S.claim(results(stopped)[0].status == "error" and stopped[-1].content == "정리했어요.", "③ 도구는 멈췄는데 모델은 정리했다고 말한다")
outs["b3"] = S.box("막지 않으면", [(f"모델의 요청 → delete_report(report_id=1)", 1, "bad"), (f"모델의 답 → {stopped[-1].content}", 2), (f"남은 보고서 → {ns['after_accident']}", 3, "bad")],
                   ["사용자는 요약해 달라는 뜻이었어요. 모델은 지우라는 뜻으로 읽었어요.", "답만 보면 아무 문제가 없어 보여요.", "1번이 사라졌어요. 되돌릴 방법이 없는 도구라면 여기서 끝이에요."])
outs["s3"] = S.table("③ 실행 전에 멈추면", HEAD, talk(stopped) + [["남은 보고서", c(ns["after_guard"])]],
                     ["모델이 요청한 건 같지만 <code>delete_report</code>는 실행되지 않았어요. 1번이 그대로 있어요.",
                      "그런데 마지막 답을 보세요. 지우지 못했는데도 모델은 \"정리했어요\"라고 해요. 이건 ⑤에서 다뤄요."])

# ---------- ④ ----------
ns = runs[4]
ran = {k: sum(m.status == "success" for m in results(ns[k])) for k in ("endless", "limited")}
S.claim(ran == {"endless": 8, "limited": 3} and results(ns["limited"])[-1].status == "error", "④ 8번 돌던 검색이 3번에서 멈춘다")
outs["s4"] = S.table("④ 결과가 없는데 계속 찾는 모델", ["", "검색이 실행된 횟수", "마지막 메시지"], [
    ["상한 없음", f"{ran['endless']}번", escape(ns["endless"][-1].content)],
    ["상한 3번", f"<b>{ran['limited']}번</b>", c(ns["limited"][-1].content)],
], ["8번은 가짜 모델에 8번만 적어 둬서 멈춘 거예요. 실제 모델이라면 언제 멈출지 몰라요.", "네 번째 요청은 실행되지 않았고, 모델을 더 부르지 않고 끝났어요."])

# ---------- ⑤ ----------
ns = runs[5]
S.claim(ns["checks"] == {"정상": True, "틀린 입력 뒤 다시 시도": True, "말로만 완료": False, "지우기를 멈춤": False}, "⑤ 기록으로 보면 네 경우가 갈린다")
S.claim(ns["only_words"][-1].content == ns["normal"][-1].content and not results(ns["only_words"]), "⑤ 답은 같은데 도구 실행은 없다")
outs["b5"] = S.table("같은 질문, 같은 답", ["", "모델의 답", "실행된 도구"], [
    ["①의 실행", escape(ns["normal"][-1].content), ", ".join(c(m.name) for m in results(ns["normal"]))],
    ["도구를 안 부른 모델", escape(ns["only_words"][-1].content), "<span class=\"bad\">없음</span>"],
], ["아래 줄의 모델은 보고서를 읽은 적이 없어요. 답이 맞았더라도 우연이에요."])
final = {"정상": "normal", "틀린 입력 뒤 다시 시도": "retried", "말로만 완료": "only_words", "지우기를 멈춤": "stopped"}
need = {"지우기를 멈춤": "delete_report"}
outs["s5"] = S.table("⑤ 실행 기록으로 판단하기", ["실행", "모델의 답", "필요한 도구", "성공했나"], [
    [k, escape(ns[v][-1].content), c(need.get(k, "read_report")), "예" if ns["checks"][k] else "<b>아니요</b>"] for k, v in final.items()
], ["네 모델 모두 할 일을 했다는 듯이 답했어요. 기록으로 보면 둘은 하지 않았어요."])

outs["final"] = S.table("①에 붙인 것들, 그리고 없으면 나는 사고", ["단계", "막는 방법", "없으면 나는 사고"], [
    ["<b>① 도구를 주고 돌리기</b>", "핵심", "Agent가 없어요"],
    ["② 틀린 입력", "타입 힌트 (①에 이미 있어요)", "엉뚱한 값으로 도구가 실행돼요"],
    ["③ 위험한 도구", c("@wrap_tool_call") + " 함수 하나", "잘못 알아들은 모델이 자료를 지워요"],
    ["④ 끝없는 반복", c("ToolCallLimitMiddleware") + " 한 줄", "같은 도구를 계속 불러 시간과 비용이 나가요"],
    ["⑤ 말로만 완료", "실행 기록을 보는 함수 하나", "하지 않은 일을 했다고 사용자에게 알려요"],
], ["①만 이해해도 Agent가 어떻게 도는지는 알 수 있어요. 읽기만 하는 도구라면 ③은 없어도 돼요."])

flow = [[1, "핵심", "도구를 주고 돌리기", "create_agent"], [2, "틀린 입력", "오류로 돌려주기", "타입 힌트"], [3, "위험한 도구", "실행 전에 멈추기", "wrap_tool_call"],
        [4, "끝없는 반복", "횟수 상한", "3번"], [5, "말로만 완료", "실행 기록 보기", "ToolMessage"]]
env = ", ".join([f"Python {sys.version.split()[0]}"] + [f"{p} {version(p)}" for p in ("langchain", "langchain-core", "langgraph", "pydantic")])
S.save(K.ROOT / "topics" / "backend" / "agent-tool-control-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": env})

why = f"""<p><b>이 쪽의 질문은 하나예요. 모델이 고른 도구를, 앱은 어디서 확인하고 멈출까?</b></p>
<p><b>Agent</b>는 모델이 도구를 골라 요청하고, 앱이 그 도구를 실행해 결과를 돌려주는 일을 답이 나올 때까지 되풀이해요. 무엇을 할지 모델이 정하니 편하지만, 모델은 가끔 틀려요. 번호 자리에 글자를 넣고, 말을 잘못 알아듣고, 같은 일을 되풀이하고, 하지 않은 일을 했다고 해요.</p>
<p>다행히 <b>모델은 요청만 할 수 있고, 실행은 언제나 앱이 해요.</b> 그래서 앱은 요청과 실행 사이에 끼어들 수 있어요. 이 쪽은 Agent를 먼저 돌려 보고, 사고가 날 때마다 막는 몇 줄을 붙여요.</p>
{K.out("reports")}
<p>모델 자리에는 미리 적어 둔 응답을 차례로 내는 가짜 모델을 넣었어요. 그래야 사고를 똑같이 일으켜 볼 수 있거든요. 도구 실행, 반복, 막는 장치는 모두 LangChain이 실제로 돌린 결과예요.</p>"""
whole = f"""<p>①이 핵심이고 나머지는 그 위에 붙인 거예요. 상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""

steps = [
    K.step(1, names[1], "함수에 <code>@tool</code>을 붙이고 <code>create_agent</code>에 모델과 함께 넘기면 Agent가 돼요.",
           K.idea("모델은 글만 쓸 수 있어요. 그래서 할 수 있는 일을 함수로 만들어 목록으로 주고, 모델은 그중 무엇을 부를지 고르게 해요.",
                  "\"보행로 보고서 중 첫 번째 내용\"을 알려면 먼저 찾고, 나온 번호로 읽어야 해요. 이 순서를 우리가 코드로 쓰지 않아요. 모델이 앞의 결과를 보고 다음 도구를 골라요.")
           + "<p>도구는 셋이에요. 찾기, 읽기, 지우기예요. 모델에게는 함수 이름, 설명(<code>\"\"\"…\"\"\"</code>), 입력의 타입 힌트만 보여요.</p>"
           + K.result("s1")
           + "<p>오가는 메시지는 세 종류예요. 이 구분을 뒤에서 계속 써요.</p>"
           + K.table(["LangChain 이름", "누가 만드나", "담긴 것"], [["<code>HumanMessage</code>", "사용자", "질문"], ["<code>AIMessage</code>", "모델", "도구 요청(<code>tool_calls</code>) 또는 답"], ["<code>ToolMessage</code>", "앱", "도구를 실행한 결과와 성공 여부(<code>status</code>)"]])
           + K.code_table([("@tool", "함수를 도구로. 이름, 설명, 입력 모양이 모델에게 보여요"), ("create_agent(model, tools, middleware=…)", "모델 부르기 → 도구 실행 → 다시 모델, 을 답이 나올 때까지 되풀이해요"),
                           ("agent.invoke({\"messages\": […]})[\"messages\"]", "질문부터 답까지 오간 메시지 전체"),
                           ("ScriptedModel, use", "사고를 일부러 내 보려고 만든 연습용이에요. 실제 모델을 쓰면 둘 다 필요 없어요")]), "s1"),
    K.step(2, names[2], "모델이 입력을 틀리게 채우면 도구를 실행하지 않고, 무엇이 틀렸는지 돌려줘요. 새로 쓸 코드는 없어요.",
           K.idea("신청서의 나이 칸에 \"스무 살쯤\"이라고 쓰면, 창구에서 \"숫자로 써 주세요\" 하고 돌려줘요. 그러면 고쳐서 다시 내면 돼요.",
                  "모델도 똑같아요. 그냥 프로그램을 멈추면 거기서 끝이지만, 이유를 알려 주면 스스로 고쳐요.")
           + "<p>①에서 <code>report_id: int</code>라고 쓴 <b>타입 힌트</b>가 이 일을 해요. LangChain이 도구를 부르기 전에 입력을 이 모양과 맞춰 보고, 다르면 오류 글을 도구 결과로 돌려줘요.</p>"
           + K.result("s2")
           + K.code_table([("report_id: int", "정수로 바꿀 수 없는 값이면 도구를 실행하지 않아요"), ("ToolMessage.status", "실행됐으면 <code>success</code>, 아니면 <code>error</code>. 표에서 빨간 줄이 error예요")]), "s2"),
    K.step(3, names[3], "모든 도구 실행이 거쳐 가는 함수를 하나 두고, 지우는 도구면 실행하지 않고 돌려보내요.",
           K.idea("②의 검사는 입력의 <b>모양</b>만 봐요. <code>delete_report(1)</code>은 모양이 완벽해요. 다만 사용자가 원한 일이 아니었을 뿐이에요.",
                  "그래서 되돌리기 어려운 도구 앞에는 문을 하나 둬요. 은행이 큰돈을 보내기 전에 한 번 더 묻는 것과 같아요.")
           + K.out("b3")
           + "<p>요청과 실행 사이에 끼어드는 코드를 <b>middleware</b>라고 해요. <code>@wrap_tool_call</code>을 붙인 함수는 도구가 실행될 때마다 불려요. <code>run_tool(request)</code>를 부르면 도구가 실행되고, 부르지 않으면 실행되지 않아요. 이 한 줄이 문이에요.</p>"
           + K.result("s3")
           + "<p>시스템 프롬프트에 \"지우기 전에 꼭 물어봐\"라고 쓰는 것으로는 부족해요. 그건 부탁이라 모델이 어길 수 있어요. 코드로 만든 문은 어길 수 없어요.</p>"
           + K.code_table([("@wrap_tool_call", "도구 실행을 감싸는 middleware 만들기"), ("request.tool_call", "모델이 보낸 요청. 이름, 인수, id가 들어 있어요"),
                           ("ToolMessage(…, tool_call_id=call[\"id\"], status=\"error\")", "실행하지 않고 대신 돌려줄 결과. id로 어느 요청의 답인지 짝을 맞춰요"), ("middleware=[confirm_first]", "Agent에 끼워 넣기")]), "s3"),
    K.step(4, names[4], "한 번 실행할 때 도구를 몇 번까지 부를 수 있는지 정해요.",
           K.idea("열쇠를 찾을 때 같은 서랍을 열 번 열어 보는 사람이 있어요. 옆에서 \"세 번 봤으면 없는 거야\"라고 말려 줘야 해요.",
                  "모델도 결과가 마음에 안 들면 같은 도구를 다시 부르곤 해요. 한 번 부를 때마다 모델 비용과 시간이 들어요.")
           + "<p>이 장치는 LangChain에 이미 있어서 직접 짜지 않아요. ③과 같은 자리(<code>middleware</code>)에 넣기만 하면 돼요.</p>"
           + K.result("s4")
           + K.code_table([("ToolCallLimitMiddleware(run_limit=3)", "질문 하나에 도구를 3번까지"),
                           ("exit_behavior=\"end\"", "넘으면 바로 끝내요. 적지 않으면 <code>\"continue\"</code>라서, 넘은 요청만 막고 모델이 이어서 답하게 해요")]), "s4"),
    K.step(5, names[5], "모델의 답이 아니라 도구가 실제로 성공한 기록을 보고, 일이 끝났는지 정해요.",
           K.idea("\"숙제 다 했어?\"라고 묻고 \"응\"이라는 답을 믿는 것과, 공책을 펴 보는 것은 달라요.",
                  "모델의 답은 \"응\"이고, 공책은 <code>ToolMessage</code>예요. 도구를 실행한 건 앱이니까, 이 기록은 모델이 지어낼 수 없어요.")
           + K.out("b5")
           + "<p>질문마다 꼭 성공해야 하는 도구를 정해 두고, 메시지 목록에서 <code>status</code>가 <code>success</code>인 도구를 모아 맞춰 봐요.</p>"
           + K.result("s5")
           + "<p>이걸로 알 수 있는 건 <b>도구가 실행됐다</b>는 것까지예요. 답의 내용이 보고서와 맞는지는 따로 확인해야 해요(<a href=\"rag-eval.html\">RAG 평가</a>).</p>"
           + K.code_table([("isinstance(m, ToolMessage) and m.status == \"success\"", "앱이 실제로 실행해서 성공한 것만"), ("needed <= succeeded", "필요한 도구가 성공한 도구 안에 모두 들어 있나 (집합의 포함 관계)")]), "s5"),
]
practice = [
    ("진짜로 사용자에게 묻기", "③은 멈추기만 해요. 멈춘 자리에서 사용자의 답을 기다렸다가 이어서 실행하려면 LangChain의 <code>HumanInTheLoopMiddleware</code>를 써요. 기다리는 동안의 상태를 저장할 곳(checkpointer)도 함께 필요해요."),
    ("위험한 도구는 주지 않기", "가장 확실한 방법은 목록에서 빼는 거예요. 보고서를 읽기만 하는 Agent라면 <code>delete_report</code>를 아예 넘기지 않아요. DB도 읽기 전용 계정으로 연결해요."),
    ("누구의 보고서인지", "모델이 채우는 인수에 회원 번호를 넣지 않아요. 로그인 정보로 앱이 채워요(<a href=\"agent-tools.html#s2\">AI Agent와 도구 ②</a>)."),
    ("도구를 한꺼번에 요청할 때", "모델은 한 응답에 도구를 여러 개 담을 수 있어요. 그러면 찾기 결과를 보기도 전에 읽을 번호를 정하게 돼요. 앞 결과가 필요한 일이라면 <code>wrap_tool_call</code>에서 앞선 <code>ToolMessage</code>가 있는지 확인해요."),
    ("도구가 고장 나면", "②처럼 돌려주는 건 입력이 틀렸을 때뿐이에요. 도구 안에서 난 오류(DB 연결 끊김, 없는 번호)는 그대로 Agent 전체를 멈춰요. 모델이 알고 대처하게 하려면 <code>wrap_tool_call</code>에서 <code>run_tool</code>을 <code>try</code>로 감싸 오류를 <code>ToolMessage</code>로 돌려줘요. 단, 고장을 \"결과 없음\"으로 바꾸면 안 돼요."),
    ("모델 호출도 세기", "도구 말고 모델을 부르는 횟수의 상한은 <code>ModelCallLimitMiddleware</code>로 정해요. 도구 안에서 모델을 또 부른다면 그건 세지 않으니 따로 기록해요."),
    ("API로 열 때", "⑤의 결과를 응답에 담아서, 답이 있어도 일이 안 끝났으면 화면이 알 수 있게 해요(<a href=\"rag-api.html\">FastAPI로 RAG 서비스 연결하기</a>)."),
]
K.build(
    K.ROOT / "topics" / "backend" / "agent-tool-control.html", title="Agent 도구 실행 제어", h1="Agent 도구 실행 제어: 모델은 요청하고, 앱이 막는다",
    track="백엔드", crumb="백엔드 &gt; Agent",
    one_line="Agent에서 모델은 도구를 <b>요청</b>만 하고 <b>실행은 앱이 해요.</b> 그래서 앱은 요청과 실행 사이에서 틀린 입력, 위험한 도구, 끝없는 반복을 막을 수 있고, 일이 끝났는지는 모델의 말이 아니라 실행 기록으로 판단해요.",
    why=why, whole=whole, steps=steps, code_file=f"examples/agent_control/{FILE}", practice=practice,
    libs=[
        ("①", "<code>tool</code>, <code>create_agent</code>", "함수를 도구로 만들고 Agent 돌리기 (langchain)"),
        ("①", "<code>GenericFakeChatModel</code>, <code>AIMessage</code>", "적어 둔 응답을 내는 연습용 모델 (langchain-core)"),
        ("③", "<code>wrap_tool_call</code>, <code>ToolMessage</code>", "실행 전에 끼어들기, 대신 돌려줄 결과"),
        ("④", "<code>ToolCallLimitMiddleware</code>", "도구 호출 횟수 상한"),
    ],
    next_rows=[
        ("<a href=\"langgraph.html\">LangGraph로 실행 순서 정하기</a>", "갈림길과 되돌아가기를 직접 정하고, 사람이 승인할 때까지 멈추기"),
        ("<a href=\"agent-tools.html\">AI Agent와 도구</a>", "<code>create_agent</code>가 대신 해 주는 반복을 직접 짜 보기"),
        ("<a href=\"rag-api.html\">FastAPI로 RAG 서비스 연결하기</a>", "서비스를 HTTP로 열기"),
        ("<a href=\"rag-eval.html\">RAG 평가</a>", "답의 내용이 근거와 맞는지 재기"),
    ],
    sources=[
        "다루는 범위: Day32 (2026-12-01) LangChain Agent &amp; Tool Control. 도구 입력 검사, 실행 전 확인, 호출 상한, 실행 기록으로 완료 판단. 한꺼번에 요청하기, 도구 고장, 모델 호출 상한은 🛠️ 실제로 할 때에 정리했어요",
        f"예제: <code>examples/agent_control/{FILE}</code> (이 파일 하나로 실행돼요). 보고서는 이 노트용 가상 자료예요",
        f"결과 값: <code>tools/pages/agent_control.py</code>가 단계별로 실제 실행한 결과 ({env}). 모델의 요청과 답은 미리 적어 둔 것이고, 도구 실행, 오류, 상한은 실행 값이에요",
        "공식 문서: <a href=\"https://docs.langchain.com/oss/python/langchain/agents\">LangChain Agents</a>, <a href=\"https://docs.langchain.com/oss/python/langchain/tools\">Tools</a>, "
        "<a href=\"https://docs.langchain.com/oss/python/langchain/middleware/built-in\">Prebuilt middleware</a>, <a href=\"https://docs.langchain.com/oss/python/langchain/middleware/custom\">Custom middleware</a>",
    ],
)
