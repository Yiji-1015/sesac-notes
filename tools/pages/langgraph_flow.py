"""백엔드 > Agent > LangGraph로 실행 순서 정하기 (2부 Day09 2026-12-31).
실행: practice_assignment/.venv/Scripts/python.exe tools/pages/langgraph_flow.py   (10초쯤)
핵심 질문: 여러 함수를 어떤 순서로 실행하고, 언제 갈라지고 되돌아가고 멈출지를 어떻게 정할까?
"""
from importlib.metadata import version
from pathlib import Path
import shutil
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "refund"
FILE = "refund.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
work = S.workdir(EX)
ns = S.run(code, 5, work, filename=FILE)
START, END, StateGraph, Command = (ns[k] for k in ("START", "END", "StateGraph", "Command"))
outs = {}

lost, kept = ns["lost"], ns["kept"]
S.claim(lost["amount"] == 30000 and lost["log"] == ["30,000원 환불"], "①은 앞 기록이 사라진다")
outs["s1"] = S.box("① simple.invoke({\"order\": \"A-1\"})", [f"order  → {lost['order']}", (f"amount → {lost['amount']}", 1), (f"log    → {lost['log']}", 2, "bad")],
                   ["<code>order</code>만 넣었는데 <code>check</code>가 찾은 금액이 표에 들어가 있어요. <code>pay</code>는 그 칸을 읽었어요.",
                    "그런데 <code>check</code>가 적은 \"금액 확인\"이 없어요. <code>pay</code>가 같은 칸에 새 목록을 돌려줘서 <b>덮어썼어요.</b>"])
S.claim(kept["log"] == ["금액 확인 30,000원", "30,000원 환불"], "②는 두 줄이 모두 남는다")
outs["s2"] = S.box("② logged.invoke({\"order\": \"A-1\"})", [(f"log → {kept['log']}", 1)], ["함수는 ①과 똑같아요. 표의 <code>log</code> 칸에 합치는 방법을 적은 것만 달라요."])


# 목록 전체를 돌려주면 두 번 쌓인다 (노트에만 있는 실험)
def pay_all(state):
    return {"log": state["log"] + ["환불"]}


g = StateGraph(ns["State"])
g.add_node("check", ns["check"]); g.add_node("pay", pay_all)  # noqa: E702
g.add_edge(START, "check"); g.add_edge("check", "pay")  # noqa: E702
twice = g.compile().invoke({"order": "A-1"})["log"]
S.claim(twice == ["금액 확인 30,000원", "금액 확인 30,000원", "환불"], "앞 목록까지 돌려주면 두 번 쌓인다")
outs["twice"] = S.box("앞 목록까지 붙여서 돌려주면", [(f"log → {twice}", 1, "bad")], ["앞 목록에 (앞 목록 + 새 줄)을 또 붙인 셈이에요. <b>새로 생긴 것만</b> 돌려줘요."])

small, large = ns["small"], ns["large"]
S.claim(small["log"][-1] == "30,000원 환불" and large["log"] == ["금액 확인 180,000원", "담당자에게 넘김"], "큰 금액은 pay를 지나지 않는다")
outs["s3"] = S.table("③ 같은 그래프에 다른 주문", ["주문", "log"], [["A-1 (3만 원)", "<br>".join(small["log"])], ["A-2 (18만 원)", "<br>".join(large["log"])]],
                     ["A-2의 기록에는 환불이 없어요. <code>pay</code>는 실행되지 않았어요."])

rec, gave = ns["recovered"], ns["gave_up"]
S.claim((rec["tries"], rec["paid"]) == (2, True) and (gave["tries"], gave["paid"]) == (2, False), "둘 다 두 번 시도, 하나만 성공")
outs["s4"] = S.table("④ 은행 연결이 안 되던 두 주문", ["주문", "log", "tries", "paid"],
                     [[k, "<br>".join(r["log"]), r["tries"], str(r["paid"]) if r["paid"] else f'<span class="bad">{r["paid"]}</span>'] for k, r in (("A-3", rec), ("A-4", gave))],
                     ["둘 다 두 번 시도하고 끝났어요. 끝났다고 성공은 아니니 <code>paid</code>를 봐야 해요."])
# 멈추는 조건이 없는 그래프
g = StateGraph(ns["PayState"])
g.add_node("try_pay", ns["try_pay"])
g.add_edge(START, "try_pay"); g.add_edge("try_pay", "try_pay")  # noqa: E702
try:
    g.compile().invoke({"order": "A-4"}, {"recursion_limit": 20})
    err = None
except Exception as e:  # noqa: BLE001
    err = e
S.claim(type(err).__name__ == "GraphRecursionError" and "of 20 reached" in str(err), "멈추는 조건이 없으면 한도에서 오류")
outs["limit"] = S.box("멈추는 조건 없이 돌리면 (recursion_limit=20)", [("GraphRecursionError: " + str(err).split(". ")[0], 1, "bad")], ["오류로 끝나서 표도 돌려받지 못해요."])
from langchain.agents import create_agent  # noqa: E402
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel  # noqa: E402
from langchain_core.tools import tool  # noqa: E402


class Fake(GenericFakeChatModel):
    def bind_tools(self, tools, **kw):
        return self


@tool
def look(order: str) -> str:
    """주문 찾기"""
    return order


name = {"__start__": "START", "__end__": "END"}


def arrows(app):
    return [f"{name.get(e.source, e.source)} → {name.get(e.target, e.target)}" + (" (조건)" if e.conditional else "") for e in app.get_graph().edges]


agent = create_agent(Fake(messages=iter([])), [look])
ag = arrows(agent)
S.claim(type(agent) is type(ns["refund"]) and "tools → model (조건)" in ag and "model → tools (조건)" in ag, "create_agent도 같은 그래프")
outs["agent"] = S.box("create_agent가 만든 그래프의 길", ag, ["모델이 도구를 부탁하면 <code>tools</code>로 갔다가 <code>model</code>로 되돌아와요. 부탁이 없으면 끝나요."])

wait, app = ns["waiting"], ns["refund"]
q = wait["__interrupt__"][0].value
S.claim(ns["stopped_before"] == ("approve",) and "tries" not in wait and ns["approved"]["paid"], "승인 전에는 환불을 시도하지 않는다")
outs["s5a"] = S.box("⑤ 첫 번째 invoke가 돌려준 것", [f"log → {wait['log']}", (f"__interrupt__[0].value → {q}", 1), (f"refund.get_state(ticket).next → {ns['stopped_before']}", 2)],
                    ["담당자에게 보여 줄 질문이에요.", "다음에 할 일은 <code>approve</code>예요. 환불은 아직 한 번도 시도하지 않았어요."])
no = {"configurable": {"thread_id": "no"}}
app.invoke({"order": "A-2"}, no)
denied = app.invoke(Command(resume="아니요"), no)
S.claim("tries" not in denied and denied["log"][-1] == "담당자 답: 아니요", "거절하면 환불을 시도하지 않는다")
direct = app.invoke({"order": "A-1"}, {"configurable": {"thread_id": "a1"}})
S.claim("__interrupt__" not in direct and direct["paid"], "작은 금액은 멈추지 않는다")
outs["s5b"] = S.table("⑤ 답을 넣은 뒤", ["경우", "log"], [["\"네\"", "<br>".join(ns["approved"]["log"])], ["\"아니요\"", "<br>".join(denied["log"])], ["A-1 (3만 원)", "<br>".join(direct["log"])]],
                      ["금액 확인은 한 번만 적혔어요. 처음부터 다시 한 게 아니라 <b>멈춘 자리부터</b> 이어 갔어요.", "3만 원짜리는 묻지 않고 끝까지 갔어요."])
ORDER = ["START", "check", "approve", "try_pay"]
outs["map"] = S.box("완성된 refund의 길", sorted(arrows(app), key=lambda a: ORDER.index(a.split(" → ")[0])), ["(조건)이 붙은 길은 함수가 표를 보고 골라요. 실제로는 그중 하나로만 가요."])
# interrupt 앞의 코드는 두 번 실행된다
seen = []


def noisy(state):
    seen.append("문자 보냄")
    ns["interrupt"]("?")
    return {"log": []}


g = StateGraph(ns["State"])
g.add_node("noisy", noisy); g.add_edge(START, "noisy")  # noqa: E702
a2, c2 = g.compile(checkpointer=ns["InMemorySaver"]()), {"configurable": {"thread_id": "1"}}
a2.invoke({"order": "A-1"}, c2); a2.invoke(Command(resume="네"), c2)  # noqa: E702
S.claim(len(seen) == 2, "interrupt 앞의 코드는 두 번 실행된다")
# 같은 이름으로 새 주문을 넣으면 앞 기록이 남아 있다
mixed = app.invoke({"order": "A-1"}, ns["ticket"])
S.claim(mixed["log"][0] == "금액 확인 180,000원" and mixed["tries"] == 2, "같은 thread_id를 다시 쓰면 앞 건과 섞인다")
# 다시 시도만 필요할 때: RetryPolicy
from langgraph.types import RetryPolicy  # noqa: E402
hits = []


def flaky(state):
    hits.append(1)
    if len(hits) < 2:
        raise ConnectionError("연결 실패")
    return {"log": ["환불 완료"]}


g = StateGraph(ns["State"])
g.add_node("flaky", flaky, retry_policy=RetryPolicy(max_attempts=2)); g.add_edge(START, "flaky")  # noqa: E702
S.claim(g.compile().invoke({"order": "A-1"})["log"] == ["환불 완료"] and len(hits) == 2, "RetryPolicy도 다시 시도한다")
S.claim([k for u in ns["retrying"].stream({"order": "A-3"}, stream_mode="updates") for k in u] == ["check", "try_pay", "try_pay"], "stream은 지나간 노드를 차례로 준다")

flow = [[1, "잇기", "check → pay", "표를 함께 봐요"], [2, "이어 붙이기", "log에 add", "기록이 남아요"], [3, "갈라지기", "10만 원 기준", "한 길로만"], [4, "되돌아가기", "연결 실패면", "두 번까지"], [5, "멈췄다 잇기", "담당자 승인", "멈춘 자리부터"]]
env = f"Python {sys.version.split()[0]}, langgraph {version('langgraph')}, langchain {version('langchain')}, 모델 호출 없음"
S.save(ROOT / "topics" / "backend" / "langgraph-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": env})

why = """<p>환불 요청을 처리한다고 해 볼게요. 금액을 확인하고, 작은 금액이면 바로 돌려주고, 큰 금액이면 담당자에게 물어요. 은행 연결이 잠깐 안 되면 한 번 더 해 보고요.</p>
<p>순서가 정해져 있으니 <code>if</code>와 <code>while</code>로도 쓸 수 있어요. 그런데 <b>담당자가 내일 답한다면</b> 어떨까요? 함수 한가운데서 하루를 기다릴 수는 없어요. 어디까지 했는지 저장하고 끝냈다가, 답이 오면 그 자리부터 이어 가는 코드를 직접 짜야 해요.</p>
<p><b>LangGraph</b>는 일을 작은 함수로 나누고, <b>함수 사이의 길</b>을 따로 적게 해요. 지금 어느 함수까지 했는지를 LangGraph가 알고 있으니, 갈라지고 되돌아가는 것은 물론 멈췄다 이어 가는 것도 맡길 수 있어요.</p>
<table><tr><th>이름</th><th>뜻</th><th>환불에서는</th></tr>
<tr><td>State (상태)</td><td>함수들이 함께 읽고 쓰는 표</td><td>주문 번호, 금액, 기록</td></tr>
<tr><td>Node (노드)</td><td>일 하나를 하는 함수</td><td>금액 확인, 환불</td></tr>
<tr><td>Edge (간선)</td><td>다음에 어디로 갈지</td><td>확인 → 환불</td></tr></table>"""
whole = """<p>두 함수를 잇고 → 기록을 쌓고 → 갈라지고 → 되돌아가고 → 사람을 기다려요. ①이 LangGraph의 기본이고, 나머지는 길을 하나씩 더하는 거예요. 상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>""" + K.out("map")
steps = [
    K.step(1, names[1], "함수는 <b>표를 받아 바꿀 칸만 돌려주고,</b> 다음에 누가 실행될지는 바깥에 길로 적어요.",
           K.idea("여러 사람이 접수증 한 장을 돌려 가며 일하는 것과 같아요. 앞사람이 금액 칸을 채우면 다음 사람이 그 칸을 보고 일해요. 이 접수증이 State예요.",
                  "<code>check</code> 안에는 <code>pay</code>를 부르는 코드가 없어요. 그래서 나중에 순서를 바꿀 때 함수는 그대로 두고 길만 고치면 돼요.")
           + K.result("s1")
           + K.code_table([("class Simple(TypedDict)", "표에 어떤 칸이 있는지. 값을 검사하지는 않아요"), ("g.add_node(\"check\", check)", "함수를 이름으로 등록"), ("g.add_edge(START, \"check\")", "시작하면 check로. <code>START</code>와 <code>END</code>는 함수가 아니라 입구와 출구예요"),
                           ("g.compile()", "적은 길을 확인하고 실행할 수 있는 그래프로 만들기. 아직 아무 함수도 실행하지 않아요"), ("simple.invoke({\"order\": \"A-1\"})", "처음 표를 넣고 끝까지 실행한 뒤, 마지막 표를 받기")]), "s1"),
    K.step(2, names[2], "칸마다 <b>새 값을 어떻게 합칠지</b> 정할 수 있어요. 정하지 않으면 덮어써요.",
           K.idea("금액은 새 값으로 바꾸는 게 맞아요. 하지만 기록은 지우지 말고 아래에 한 줄씩 더해야 해요. 이렇게 옛 값과 새 값을 합치는 함수를 <b>Reducer</b>라고 해요.")
           + K.result("s2") + "<p>자주 하는 실수가 하나 있어요. 함수에서 앞 목록까지 붙여 돌려주는 거예요.</p>" + K.out("twice")
           + K.code_table([("Annotated[list[str], add]", "타입은 글자 목록, 합치는 방법은 <code>add</code>. LangGraph가 <code>add(옛 목록, 새 목록)</code>을 대신 불러요"), ("from operator import add", "<code>+</code>와 같은 함수예요. 목록끼리 더하면 이어 붙어요")]), "s2"),
    K.step(3, names[3], "<b>표를 보고 다음 노드의 이름을 돌려주는 함수</b>를 길에 붙이면, 요청마다 한 길로만 가요.",
           K.idea("갈림길에 서 있는 안내원이에요. 안내원은 접수증을 읽기만 하고, 손으로 가리키기만 해요. 표를 고치거나 환불을 하지는 않아요.")
           + K.result("s3")
           + K.code_table([("by_amount(state)", "<code>\"pay\"</code>나 <code>\"hold\"</code>를 돌려줘요. 노드로 등록하지 않아요"), ("g.add_conditional_edges(\"check\", by_amount, [\"pay\", \"hold\"])", "check가 끝나면 by_amount에게 물어보기. 마지막 목록은 갈 수 있는 곳이에요")])
           + "<p>여기서는 금액으로 갈랐지만, 이 자리에서 모델에게 \"환불 문의인지 배송 문의인지\"를 물어 가를 수도 있어요. 모델이 무엇을 답하든 목록에 있는 곳으로만 가게 할 수 있어요.</p>", "s3"),
    K.step(4, names[4], "길이 <b>자기 자신으로 돌아가면</b> 반복이 돼요. 그래서 멈추는 조건을 꼭 같이 적어요.",
           K.idea("은행에 연결이 안 되면 잠시 뒤에는 될 수도 있어요. 하지만 계속 안 되면 어느 순간 포기해야 해요. 몇 번 했는지를 표의 <code>tries</code> 칸에 적어 두고, 갈림길에서 그 칸을 봐요.")
           + K.result("s4")
           + K.code_table([("class PayState(State)", "②의 표에 칸을 더한 표"), ("state.get(\"tries\", 0)", "처음에는 아직 칸이 비어 있어서 0으로 봐요"), ("again_or_end(state)", "실패했고 두 번이 안 됐으면 다시, 아니면 <code>END</code>")])
           + "<p>조건을 빠뜨려도 끝없이 돌지는 않아요. 그래프가 정해진 걸음 수(<code>recursion_limit</code>)를 넘으면 오류를 내요. 하지만 사고를 막는 마지막 장치일 뿐이니, 몇 번 시도할지는 직접 정해요.</p>" + K.out("limit")
           + "<p>이 모양을 이미 본 적이 있을 거예요. <a href=\"agent-tool-control.html\">Agent 도구 실행 제어</a>의 <code>create_agent</code>도 되돌아가는 길이 있는 LangGraph 그래프예요.</p>" + K.out("agent"), "s4"),
    K.step(5, names[5], "<code>interrupt</code>를 만나면 <b>표와 멈춘 자리를 저장하고 끝나요.</b> 답을 넣어 다시 부르면 거기서 이어 가요.",
           K.idea("기다리는 동안 프로그램이 붙잡혀 있지 않아요. 첫 번째 <code>invoke</code>는 질문을 돌려주고 바로 끝나요. 그 질문을 화면이나 메신저로 보내고, 답이 오면 두 번째 <code>invoke</code>를 불러요.",
                  "그 사이에 다른 환불 건도 처리할 수 있어야 하니, 어느 건의 답인지 가리킬 이름이 필요해요. 그게 <code>thread_id</code>예요.")
           + K.result("s5a") + "<p>담당자의 답을 넣으면 이렇게 끝나요.</p>" + K.out("s5b")
           + K.code_table([("interrupt(\"...환불할까요?\")", "질문을 내보내고 멈추기. 이어 갈 때는 담당자의 답이 이 함수의 결과가 돼요"), ("compile(checkpointer=InMemorySaver())", "노드가 끝날 때마다 표를 저장할 곳. 저장한 것 하나하나를 체크포인트라고 해요"),
                           ("{\"configurable\": {\"thread_id\": ...}}", "저장한 것을 찾는 이름. 멈출 때와 이을 때 같아야 해요"), ("Command(resume=\"네\")", "새 요청이 아니라 멈춘 곳에 넣을 답")])
           + "<p>이어 갈 때 <code>approve</code>는 <b>함수의 첫 줄부터 다시</b> 실행돼요. <code>interrupt</code> 앞에서 문자를 보냈다면 두 번 보내요. 그런 일은 <code>interrupt</code> 뒤나 다른 노드에 둬요.</p>", "s5"),
]
practice = [
    ("순서가 한 줄이고 금방 끝난다", "LangGraph 없이 함수를 차례로 부르고 <code>if</code>를 써요. 길이 여럿이고, 중간에 멈추거나 어디까지 했는지 남겨야 할 때 그래프가 값을 해요."),
    ("무엇을 할지 모델이 고르게 하고 싶다", "<code>create_agent</code>가 더 짧아요. 순서를 내가 정해야 하면 <code>StateGraph</code>를 써요. 그래프의 노드 하나에서 <code>create_agent</code>로 만든 Agent를 부를 수도 있어요."),
    ("그냥 다시 시도하기만 하면 된다", "<code>g.add_node(\"pay\", pay, retry_policy=RetryPolicy(max_attempts=2))</code>처럼 노드에 맡길 수 있어요. 이때 함수는 <code>ConnectionError</code> 같은 오류를 그대로 내야 해요. ④처럼 길로 만들면 시도한 횟수와 결과가 표에 남아요."),
    ("돈을 보냈는데 응답만 끊겼다", "연결 실패로 보여도 환불은 됐을 수 있어요. 다시 시도하면 두 번 나가요. 은행에 주문 번호 같은 <b>같은 요청 번호</b>를 함께 보내서, 은행이 두 번째 요청을 알아보게 해야 해요. 그래프가 막아 주지 않아요."),
    ("프로그램을 껐다 켜도 이어 가야 한다", "<code>InMemorySaver</code>는 메모리에만 있어서 끄면 사라져요. SQLite나 PostgreSQL에 저장하는 체크포인터로 바꿔요. 나머지 코드는 같아요."),
    ("새 주문인데 앞 주문의 기록이 섞여 나온다", "<code>thread_id</code>를 다시 쓴 거예요. 저장된 표에 이어서 실행되니 <code>log</code>와 <code>tries</code>가 앞 건에서 계속돼요. 건마다 새 이름을 써요."),
    ("어느 노드를 지났는지 보고 싶다", "<code>for step in retrying.stream({\"order\": \"A-3\"}, stream_mode=\"updates\"): print(step)</code>. 노드가 끝날 때마다 이름과 바꾼 칸이 나와요. 길 전체 그림은 <code>print(refund.get_graph().draw_mermaid())</code>로 얻어요."),
]
libs = [("①", "<code>StateGraph</code>, <code>START</code>, <code>END</code>, <code>add_node</code>, <code>add_edge</code>, <code>compile</code>, <code>invoke</code>", "노드와 길을 적고 실행하기 (langgraph)"), ("②", "<code>Annotated</code>, <code>operator.add</code>", "칸을 합치는 방법 붙이기 (표준 라이브러리)"),
        ("③④", "<code>add_conditional_edges</code>", "표를 보고 다음 노드 고르기 (langgraph)"), ("⑤", "<code>interrupt</code>, <code>Command</code>, <code>InMemorySaver</code>, <code>get_state</code>", "멈추고, 저장하고, 이어 가기 (langgraph)")]
D = "https://docs.langchain.com/oss/python/langgraph/"
K.build(ROOT / "topics" / "backend" / "langgraph.html", title="LangGraph로 실행 순서 정하기", h1="LangGraph로 실행 순서 정하기", track="백엔드", crumb="백엔드 &gt; Agent",
        one_line="LangGraph에서는 <b>일은 함수에, 순서는 길에</b> 따로 적어요. 함수들은 표 하나를 함께 보고, 길은 그 표를 보고 <b>갈라지거나, 되돌아가거나, 사람을 기다렸다가</b> 이어져요.",
        why=why, whole=whole, steps=steps, code_file=f"examples/refund/{FILE}", practice=practice, libs=libs,
        libs_note="<code>check</code>, <code>pay</code>, <code>hold</code>, <code>try_pay</code>, <code>approve</code>와 길을 고르는 함수들은 이 파일 안에서 정의했어요.",
        next_rows=[("<a href=\"agent-tools.html\">AI Agent와 도구</a>", "모델이 다음 할 일을 고르는 반복"), ("<a href=\"agent-tool-control.html\">Agent 도구 실행 제어</a>", "<code>create_agent</code>에 확인과 상한 붙이기"), ("<a href=\"mcp-tools.html\">MCP로 도구 연결하기</a>", "노드에서 쓸 도구를 다른 프로그램에서 가져오기")],
        sources=["다루는 범위: 2부 Day09 (2026-12-31) Agent Engineering 중 LangGraph. State, Node, Edge, Reducer, 조건 분기, 재시도와 종료. 승인에서 멈췄다 이어 가기는 공식 문서를 보고 더했어요",
                 "데이터: 연습용 주문 네 건과 가짜 은행 (직접 만든 값)", f"결과 값: <code>tools/pages/langgraph_flow.py</code>가 실제로 실행한 결과 ({env})",
                 f"공식 문서: <a href=\"{D}graph-api\" target=\"_blank\">Graph API</a>, <a href=\"{D}interrupts\" target=\"_blank\">Interrupts</a>, <a href=\"{D}persistence\" target=\"_blank\">Persistence</a>, <a href=\"{D}workflows-agents\" target=\"_blank\">Workflows and agents</a>"])
shutil.rmtree(work, ignore_errors=True)
for k in outs:
    print(k, outs[k].get("lines") or outs[k].get("rows"))
