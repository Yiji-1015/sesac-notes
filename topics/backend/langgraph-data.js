window.PAGE = {
 "code": [
  {
   "t": "from operator import add",
   "s": 2
  },
  {
   "t": "from typing import Annotated",
   "s": 2
  },
  {
   "t": "from typing import TypedDict",
   "s": 1
  },
  {
   "t": "from langgraph.checkpoint.memory import InMemorySaver",
   "s": 5
  },
  {
   "t": "from langgraph.graph import END, START, StateGraph",
   "s": 1
  },
  {
   "t": "from langgraph.types import Command, interrupt",
   "s": 5
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "ORDERS = {\"A-1\": 30_000, \"A-2\": 180_000, \"A-3\": 50_000, \"A-4\": 20_000}  # 주문 번호: 금액",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 함수 두 개를 이어서 실행하기",
   "s": 1
  },
  {
   "t": "class Simple(TypedDict):  # 함수들이 함께 보는 표",
   "s": 1
  },
  {
   "t": "    order: str",
   "s": 1
  },
  {
   "t": "    amount: int",
   "s": 1
  },
  {
   "t": "    log: list[str]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def check(state):  # 주문 금액 찾기",
   "s": 1
  },
  {
   "t": "    amount = ORDERS[state[\"order\"]]",
   "s": 1
  },
  {
   "t": "    return {\"amount\": amount, \"log\": [f\"금액 확인 {amount:,}원\"]}  # 바꿀 칸만 돌려줘요",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def pay(state):  # 돈 돌려주기 (여기서는 적기만 해요)",
   "s": 1
  },
  {
   "t": "    return {\"log\": [f\"{state['amount']:,}원 환불\"]}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "g = StateGraph(Simple)",
   "s": 1
  },
  {
   "t": "g.add_node(\"check\", check)",
   "s": 1
  },
  {
   "t": "g.add_node(\"pay\", pay)",
   "s": 1
  },
  {
   "t": "g.add_edge(START, \"check\")",
   "s": 1
  },
  {
   "t": "g.add_edge(\"check\", \"pay\")",
   "s": 1
  },
  {
   "t": "g.add_edge(\"pay\", END)",
   "s": 1
  },
  {
   "t": "simple = g.compile()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "lost = simple.invoke({\"order\": \"A-1\"})",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 앞의 기록에 이어 붙이기",
   "s": 2
  },
  {
   "t": "class State(TypedDict):",
   "s": 2
  },
  {
   "t": "    order: str",
   "s": 2
  },
  {
   "t": "    amount: int",
   "s": 2
  },
  {
   "t": "    log: Annotated[list[str], add]  # 새 값을 앞의 목록 뒤에 붙여요",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "g = StateGraph(State)  # 표만 바꾸고 나머지는 ①과 같아요",
   "s": 2
  },
  {
   "t": "g.add_node(\"check\", check)",
   "s": 2
  },
  {
   "t": "g.add_node(\"pay\", pay)",
   "s": 2
  },
  {
   "t": "g.add_edge(START, \"check\")",
   "s": 2
  },
  {
   "t": "g.add_edge(\"check\", \"pay\")",
   "s": 2
  },
  {
   "t": "g.add_edge(\"pay\", END)",
   "s": 2
  },
  {
   "t": "logged = g.compile()",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "kept = logged.invoke({\"order\": \"A-1\"})",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 금액에 따라 다른 길로 보내기",
   "s": 3
  },
  {
   "t": "def by_amount(state):  # 다음에 갈 노드의 이름을 돌려줘요",
   "s": 3
  },
  {
   "t": "    return \"pay\" if state[\"amount\"] < 100_000 else \"hold\"",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "def hold(state):",
   "s": 3
  },
  {
   "t": "    return {\"log\": [\"담당자에게 넘김\"]}",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "g = StateGraph(State)",
   "s": 3
  },
  {
   "t": "g.add_node(\"check\", check)",
   "s": 3
  },
  {
   "t": "g.add_node(\"pay\", pay)",
   "s": 3
  },
  {
   "t": "g.add_node(\"hold\", hold)",
   "s": 3
  },
  {
   "t": "g.add_edge(START, \"check\")",
   "s": 3
  },
  {
   "t": "g.add_conditional_edges(\"check\", by_amount, [\"pay\", \"hold\"])  # 갈 수 있는 곳은 이 둘뿐",
   "s": 3
  },
  {
   "t": "g.add_edge(\"pay\", END)",
   "s": 3
  },
  {
   "t": "g.add_edge(\"hold\", END)",
   "s": 3
  },
  {
   "t": "branched = g.compile()",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "small = branched.invoke({\"order\": \"A-1\"})",
   "s": 3
  },
  {
   "t": "large = branched.invoke({\"order\": \"A-2\"})",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 연결에 실패하면 한 번만 되돌아가기",
   "s": 4
  },
  {
   "t": "BANK_DOWN = {\"A-3\": 1, \"A-4\": 9}  # 처음 몇 번은 은행에 연결이 안 되는 주문",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "class PayState(State):  # ②의 표에 두 칸을 더해요",
   "s": 4
  },
  {
   "t": "    tries: int",
   "s": 4
  },
  {
   "t": "    paid: bool",
   "s": 4
  },
  {
   "t": "    approved: bool  # 담당자가 허락했나",
   "s": 5
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "def try_pay(state):",
   "s": 4
  },
  {
   "t": "    n = state.get(\"tries\", 0) + 1",
   "s": 4
  },
  {
   "t": "    paid = n > BANK_DOWN.get(state[\"order\"], 0)",
   "s": 4
  },
  {
   "t": "    return {\"tries\": n, \"paid\": paid, \"log\": [f\"{n}번째 시도: \" + (\"환불 완료\" if paid else \"연결 실패\")]}",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "def again_or_end(state):",
   "s": 4
  },
  {
   "t": "    return \"try_pay\" if not state[\"paid\"] and state[\"tries\"] < 2 else END",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "g = StateGraph(PayState)",
   "s": 4
  },
  {
   "t": "g.add_node(\"check\", check)",
   "s": 4
  },
  {
   "t": "g.add_node(\"try_pay\", try_pay)",
   "s": 4
  },
  {
   "t": "g.add_edge(START, \"check\")",
   "s": 4
  },
  {
   "t": "g.add_edge(\"check\", \"try_pay\")",
   "s": 4
  },
  {
   "t": "g.add_conditional_edges(\"try_pay\", again_or_end, [\"try_pay\", END])  # 자기 자신으로 돌아가는 길",
   "s": 4
  },
  {
   "t": "retrying = g.compile()",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "recovered = retrying.invoke({\"order\": \"A-3\"})",
   "s": 4
  },
  {
   "t": "gave_up = retrying.invoke({\"order\": \"A-4\"})",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 사람이 승인할 때까지 멈췄다가 이어 가기",
   "s": 5
  },
  {
   "t": "def ask_or_pay(state):",
   "s": 5
  },
  {
   "t": "    return \"try_pay\" if state[\"amount\"] < 100_000 else \"approve\"",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "def approve(state):",
   "s": 5
  },
  {
   "t": "    answer = interrupt(f\"{state['order']} 주문 {state['amount']:,}원을 환불할까요?\")  # 여기서 멈춰요",
   "s": 5
  },
  {
   "t": "    return {\"approved\": answer == \"네\", \"log\": [f\"담당자 답: {answer}\"]}",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "def yes_or_end(state):",
   "s": 5
  },
  {
   "t": "    return \"try_pay\" if state[\"approved\"] else END",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "g = StateGraph(PayState)",
   "s": 5
  },
  {
   "t": "g.add_node(\"check\", check)",
   "s": 5
  },
  {
   "t": "g.add_node(\"approve\", approve)",
   "s": 5
  },
  {
   "t": "g.add_node(\"try_pay\", try_pay)",
   "s": 5
  },
  {
   "t": "g.add_edge(START, \"check\")",
   "s": 5
  },
  {
   "t": "g.add_conditional_edges(\"check\", ask_or_pay, [\"try_pay\", \"approve\"])",
   "s": 5
  },
  {
   "t": "g.add_conditional_edges(\"approve\", yes_or_end, [\"try_pay\", END])",
   "s": 5
  },
  {
   "t": "g.add_conditional_edges(\"try_pay\", again_or_end, [\"try_pay\", END])",
   "s": 5
  },
  {
   "t": "refund = g.compile(checkpointer=InMemorySaver())  # 멈춘 자리를 저장할 곳",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "ticket = {\"configurable\": {\"thread_id\": \"refund-A-2\"}}  # 어느 건인지 가리키는 이름",
   "s": 5
  },
  {
   "t": "waiting = refund.invoke({\"order\": \"A-2\"}, ticket)  # 승인 앞에서 멈춘 채 돌아와요",
   "s": 5
  },
  {
   "t": "stopped_before = refund.get_state(ticket).next",
   "s": 5
  },
  {
   "t": "approved = refund.invoke(Command(resume=\"네\"), ticket)  # 같은 이름으로 답을 넣으면 이어 가요",
   "s": 5
  }
 ],
 "names": {
  "1": "함수 두 개를 이어서 실행하기",
  "2": "앞의 기록에 이어 붙이기",
  "3": "금액에 따라 다른 길로 보내기",
  "4": "연결에 실패하면 한 번만 되돌아가기",
  "5": "사람이 승인할 때까지 멈췄다가 이어 가기"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "s1": {
   "title": "① simple.invoke({\"order\": \"A-1\"})",
   "lines": [
    "order  → A-1",
    [
     "amount → 30000",
     1
    ],
    [
     "log    → ['30,000원 환불']",
     2,
     "bad"
    ]
   ],
   "notes": [
    "<code>order</code>만 넣었는데 <code>check</code>가 찾은 금액이 표에 들어가 있어요. <code>pay</code>는 그 칸을 읽었어요.",
    "그런데 <code>check</code>가 적은 \"금액 확인\"이 없어요. <code>pay</code>가 같은 칸에 새 목록을 돌려줘서 <b>덮어썼어요.</b>"
   ]
  },
  "s2": {
   "title": "② logged.invoke({\"order\": \"A-1\"})",
   "lines": [
    [
     "log → ['금액 확인 30,000원', '30,000원 환불']",
     1
    ]
   ],
   "notes": [
    "함수는 ①과 똑같아요. 표의 <code>log</code> 칸에 합치는 방법을 적은 것만 달라요."
   ]
  },
  "twice": {
   "title": "앞 목록까지 붙여서 돌려주면",
   "lines": [
    [
     "log → ['금액 확인 30,000원', '금액 확인 30,000원', '환불']",
     1,
     "bad"
    ]
   ],
   "notes": [
    "앞 목록에 (앞 목록 + 새 줄)을 또 붙인 셈이에요. <b>새로 생긴 것만</b> 돌려줘요."
   ]
  },
  "s3": {
   "title": "③ 같은 그래프에 다른 주문",
   "cols": [
    "주문",
    "log"
   ],
   "rows": [
    [
     "A-1 (3만 원)",
     "금액 확인 30,000원<br>30,000원 환불"
    ],
    [
     "A-2 (18만 원)",
     "금액 확인 180,000원<br>담당자에게 넘김"
    ]
   ],
   "notes": [
    "A-2의 기록에는 환불이 없어요. <code>pay</code>는 실행되지 않았어요."
   ]
  },
  "s4": {
   "title": "④ 은행 연결이 안 되던 두 주문",
   "cols": [
    "주문",
    "log",
    "tries",
    "paid"
   ],
   "rows": [
    [
     "A-3",
     "금액 확인 50,000원<br>1번째 시도: 연결 실패<br>2번째 시도: 환불 완료",
     2,
     "True"
    ],
    [
     "A-4",
     "금액 확인 20,000원<br>1번째 시도: 연결 실패<br>2번째 시도: 연결 실패",
     2,
     "<span class=\"bad\">False</span>"
    ]
   ],
   "notes": [
    "둘 다 두 번 시도하고 끝났어요. 끝났다고 성공은 아니니 <code>paid</code>를 봐야 해요."
   ]
  },
  "limit": {
   "title": "멈추는 조건 없이 돌리면 (recursion_limit=20)",
   "lines": [
    [
     "GraphRecursionError: Recursion limit of 20 reached without hitting a stop condition",
     1,
     "bad"
    ]
   ],
   "notes": [
    "오류로 끝나서 표도 돌려받지 못해요."
   ]
  },
  "agent": {
   "title": "create_agent가 만든 그래프의 길",
   "lines": [
    "START → model",
    "model → END (조건)",
    "model → tools (조건)",
    "tools → model (조건)"
   ],
   "notes": [
    "모델이 도구를 부탁하면 <code>tools</code>로 갔다가 <code>model</code>로 되돌아와요. 부탁이 없으면 끝나요."
   ]
  },
  "s5a": {
   "title": "⑤ 첫 번째 invoke가 돌려준 것",
   "lines": [
    "log → ['금액 확인 180,000원']",
    [
     "__interrupt__[0].value → A-2 주문 180,000원을 환불할까요?",
     1
    ],
    [
     "refund.get_state(ticket).next → ('approve',)",
     2
    ]
   ],
   "notes": [
    "담당자에게 보여 줄 질문이에요.",
    "다음에 할 일은 <code>approve</code>예요. 환불은 아직 한 번도 시도하지 않았어요."
   ]
  },
  "s5b": {
   "title": "⑤ 답을 넣은 뒤",
   "cols": [
    "경우",
    "log"
   ],
   "rows": [
    [
     "\"네\"",
     "금액 확인 180,000원<br>담당자 답: 네<br>1번째 시도: 환불 완료"
    ],
    [
     "\"아니요\"",
     "금액 확인 180,000원<br>담당자 답: 아니요"
    ],
    [
     "A-1 (3만 원)",
     "금액 확인 30,000원<br>1번째 시도: 환불 완료"
    ]
   ],
   "notes": [
    "금액 확인은 한 번만 적혔어요. 처음부터 다시 한 게 아니라 <b>멈춘 자리부터</b> 이어 갔어요.",
    "3만 원짜리는 묻지 않고 끝까지 갔어요."
   ]
  },
  "map": {
   "title": "완성된 refund의 길",
   "lines": [
    "START → check",
    "check → approve (조건)",
    "check → try_pay (조건)",
    "approve → END (조건)",
    "approve → try_pay (조건)",
    "try_pay → END (조건)",
    "try_pay → try_pay (조건)"
   ],
   "notes": [
    "(조건)이 붙은 길은 함수가 표를 보고 골라요. 실제로는 그중 하나로만 가요."
   ]
  }
 },
 "flow": [
  [
   1,
   "잇기",
   "check → pay",
   "표를 함께 봐요"
  ],
  [
   2,
   "이어 붙이기",
   "log에 add",
   "기록이 남아요"
  ],
  [
   3,
   "갈라지기",
   "10만 원 기준",
   "한 길로만"
  ],
  [
   4,
   "되돌아가기",
   "연결 실패면",
   "두 번까지"
  ],
  [
   5,
   "멈췄다 잇기",
   "담당자 승인",
   "멈춘 자리부터"
  ]
 ],
 "env": "Python 3.13.16, langgraph 1.2.24, langchain 1.5.2, 모델 호출 없음"
};
