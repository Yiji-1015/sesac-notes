# LangGraph로 환불 처리 순서를 정하는 전체 코드. 노트의 단계 번호가 이 파일의 번호 주석과 1:1로 맞아요.
# 주문과 은행은 연습용 가짜예요. 모델도 키도 필요 없어요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from operator import add                                         #@2
from typing import Annotated                                     #@2
from typing import TypedDict                                     #@1
from langgraph.checkpoint.memory import InMemorySaver            #@5
from langgraph.graph import END, START, StateGraph               #@1
from langgraph.types import Command, interrupt                   #@5

ORDERS = {"A-1": 30_000, "A-2": 180_000, "A-3": 50_000, "A-4": 20_000}   # 주문 번호: 금액  #@1

# ① 함수 두 개를 이어서 실행하기
class Simple(TypedDict):                                         # 함수들이 함께 보는 표
    order: str
    amount: int
    log: list[str]

def check(state):                                                # 주문 금액 찾기
    amount = ORDERS[state["order"]]
    return {"amount": amount, "log": [f"금액 확인 {amount:,}원"]}   # 바꿀 칸만 돌려줘요

def pay(state):                                                  # 돈 돌려주기 (여기서는 적기만 해요)
    return {"log": [f"{state['amount']:,}원 환불"]}

g = StateGraph(Simple)
g.add_node("check", check)
g.add_node("pay", pay)
g.add_edge(START, "check")
g.add_edge("check", "pay")
g.add_edge("pay", END)
simple = g.compile()

lost = simple.invoke({"order": "A-1"})

# ② 앞의 기록에 이어 붙이기
class State(TypedDict):
    order: str
    amount: int
    log: Annotated[list[str], add]                               # 새 값을 앞의 목록 뒤에 붙여요

g = StateGraph(State)                                            # 표만 바꾸고 나머지는 ①과 같아요
g.add_node("check", check)
g.add_node("pay", pay)
g.add_edge(START, "check")
g.add_edge("check", "pay")
g.add_edge("pay", END)
logged = g.compile()

kept = logged.invoke({"order": "A-1"})

# ③ 금액에 따라 다른 길로 보내기
def by_amount(state):                                            # 다음에 갈 노드의 이름을 돌려줘요
    return "pay" if state["amount"] < 100_000 else "hold"

def hold(state):
    return {"log": ["담당자에게 넘김"]}

g = StateGraph(State)
g.add_node("check", check)
g.add_node("pay", pay)
g.add_node("hold", hold)
g.add_edge(START, "check")
g.add_conditional_edges("check", by_amount, ["pay", "hold"])     # 갈 수 있는 곳은 이 둘뿐
g.add_edge("pay", END)
g.add_edge("hold", END)
branched = g.compile()

small = branched.invoke({"order": "A-1"})
large = branched.invoke({"order": "A-2"})

# ④ 연결에 실패하면 한 번만 되돌아가기
BANK_DOWN = {"A-3": 1, "A-4": 9}                                 # 처음 몇 번은 은행에 연결이 안 되는 주문

class PayState(State):                                           # ②의 표에 두 칸을 더해요
    tries: int
    paid: bool
    approved: bool                                               # 담당자가 허락했나  #@5

def try_pay(state):
    n = state.get("tries", 0) + 1
    paid = n > BANK_DOWN.get(state["order"], 0)
    return {"tries": n, "paid": paid, "log": [f"{n}번째 시도: " + ("환불 완료" if paid else "연결 실패")]}

def again_or_end(state):
    return "try_pay" if not state["paid"] and state["tries"] < 2 else END

g = StateGraph(PayState)
g.add_node("check", check)
g.add_node("try_pay", try_pay)
g.add_edge(START, "check")
g.add_edge("check", "try_pay")
g.add_conditional_edges("try_pay", again_or_end, ["try_pay", END])   # 자기 자신으로 돌아가는 길
retrying = g.compile()

recovered = retrying.invoke({"order": "A-3"})
gave_up = retrying.invoke({"order": "A-4"})

# ⑤ 사람이 승인할 때까지 멈췄다가 이어 가기
def ask_or_pay(state):
    return "try_pay" if state["amount"] < 100_000 else "approve"

def approve(state):
    answer = interrupt(f"{state['order']} 주문 {state['amount']:,}원을 환불할까요?")   # 여기서 멈춰요
    return {"approved": answer == "네", "log": [f"담당자 답: {answer}"]}

def yes_or_end(state):
    return "try_pay" if state["approved"] else END

g = StateGraph(PayState)
g.add_node("check", check)
g.add_node("approve", approve)
g.add_node("try_pay", try_pay)
g.add_edge(START, "check")
g.add_conditional_edges("check", ask_or_pay, ["try_pay", "approve"])
g.add_conditional_edges("approve", yes_or_end, ["try_pay", END])
g.add_conditional_edges("try_pay", again_or_end, ["try_pay", END])
refund = g.compile(checkpointer=InMemorySaver())                 # 멈춘 자리를 저장할 곳

ticket = {"configurable": {"thread_id": "refund-A-2"}}           # 어느 건인지 가리키는 이름
waiting = refund.invoke({"order": "A-2"}, ticket)                # 승인 앞에서 멈춘 채 돌아와요
stopped_before = refund.get_state(ticket).next
approved = refund.invoke(Command(resume="네"), ticket)           # 같은 이름으로 답을 넣으면 이어 가요
