window.PAGE = {
 "code": [
  {
   "t": "from itertools import count",
   "s": 1
  },
  {
   "t": "from langchain.agents import create_agent",
   "s": 1
  },
  {
   "t": "from langchain.agents.middleware import wrap_tool_call",
   "s": 3
  },
  {
   "t": "from langchain.agents.middleware import ToolCallLimitMiddleware",
   "s": 4
  },
  {
   "t": "from langchain.tools import tool",
   "s": 1
  },
  {
   "t": "from langchain_core.language_models.fake_chat_models import GenericFakeChatModel",
   "s": 1
  },
  {
   "t": "from langchain_core.messages import AIMessage",
   "s": 1
  },
  {
   "t": "from langchain_core.messages import ToolMessage",
   "s": 3
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 도구를 주고 Agent 돌리기",
   "s": 1
  },
  {
   "t": "REPORTS = {1: (\"보행로 점검\", \"야간 조명을 교체했어요.\"),",
   "s": 1
  },
  {
   "t": "           2: (\"보행로 보수\", \"파손된 포장을 보수해요.\"),",
   "s": 1
  },
  {
   "t": "           3: (\"센터 시설 점검\", \"출입문을 점검해요.\")}  # 번호: (제목, 본문)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "@tool",
   "s": 1
  },
  {
   "t": "def search_reports(keyword: str) -> list[int]:",
   "s": 1
  },
  {
   "t": "    \"\"\"제목에 낱말이 들어간 보고서의 번호를 찾아요.\"\"\"",
   "s": 1
  },
  {
   "t": "    return [n for n, (title, _) in sorted(REPORTS.items()) if keyword in title]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "@tool",
   "s": 1
  },
  {
   "t": "def read_report(report_id: int) -> str:",
   "s": 1
  },
  {
   "t": "    \"\"\"보고서 번호로 본문을 읽어요.\"\"\"",
   "s": 1
  },
  {
   "t": "    return REPORTS[report_id][1]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "@tool",
   "s": 1
  },
  {
   "t": "def delete_report(report_id: int) -> str:",
   "s": 1
  },
  {
   "t": "    \"\"\"보고서 번호로 보고서를 지워요.\"\"\"",
   "s": 1
  },
  {
   "t": "    title, _ = REPORTS.pop(report_id)",
   "s": 1
  },
  {
   "t": "    return f\"{title} 보고서를 지웠어요.\"",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "class ScriptedModel(GenericFakeChatModel):  # 적어 둔 응답을 차례로 내는 가짜 모델",
   "s": 1
  },
  {
   "t": "    def bind_tools(self, tools, **kwargs):",
   "s": 1
  },
  {
   "t": "        return self",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "numbers = count(1)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def use(name, **args):  # 모델이 \"이 도구를 불러 줘\"라고 보내는 응답",
   "s": 1
  },
  {
   "t": "    return AIMessage(content=\"\", tool_calls=[{\"name\": name, \"args\": args, \"id\": f\"call_{next(numbers)}\"}])",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def ask(question, *replies, middleware=()):  # replies: 가짜 모델이 차례로 낼 응답",
   "s": 1
  },
  {
   "t": "    model = ScriptedModel(messages=iter(replies))  # 실제로는 ChatOpenAI(model=...) 같은 Chat Model 자리",
   "s": 1
  },
  {
   "t": "    agent = create_agent(model, [search_reports, read_report, delete_report], middleware=middleware)",
   "s": 1
  },
  {
   "t": "    return agent.invoke({\"messages\": [(\"user\", question)]})[\"messages\"]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "Q = \"보행로 보고서 중 첫 번째 내용을 알려줘.\"",
   "s": 1
  },
  {
   "t": "DONE = AIMessage(\"야간 조명을 교체했다는 내용이에요.\")",
   "s": 1
  },
  {
   "t": "normal = ask(Q, use(\"search_reports\", keyword=\"보행로\"), use(\"read_report\", report_id=1), DONE)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 틀린 입력은 오류로 돌려주기",
   "s": 2
  },
  {
   "t": "retried = ask(Q, use(\"read_report\", report_id=\"첫 번째\"),  # 번호 자리에 글자를 넣은 요청",
   "s": 2
  },
  {
   "t": "              use(\"search_reports\", keyword=\"보행로\"), use(\"read_report\", report_id=1), DONE)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 위험한 도구는 실행 전에 멈추기",
   "s": 3
  },
  {
   "t": "backup = dict(REPORTS)",
   "s": 3
  },
  {
   "t": "Q_TIDY = \"1번 보고서를 정리해줘.\"  # 요약해 달라는 뜻이었는데",
   "s": 3
  },
  {
   "t": "wrong = (use(\"delete_report\", report_id=1), AIMessage(\"정리했어요.\"))  # 모델은 지우라는 뜻으로 읽었어요",
   "s": 3
  },
  {
   "t": "ask(Q_TIDY, *wrong)",
   "s": 3
  },
  {
   "t": "after_accident = sorted(REPORTS)",
   "s": 3
  },
  {
   "t": "REPORTS.update(backup)  # 사고 전으로 되돌리기",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "@wrap_tool_call",
   "s": 3
  },
  {
   "t": "def confirm_first(request, run_tool):  # 도구를 실행할 때마다 이 함수를 거쳐요",
   "s": 3
  },
  {
   "t": "    call = request.tool_call",
   "s": 3
  },
  {
   "t": "    if call[\"name\"] == \"delete_report\":",
   "s": 3
  },
  {
   "t": "        return ToolMessage(\"사용자 확인이 필요해요.\", name=call[\"name\"], tool_call_id=call[\"id\"], status=\"error\")",
   "s": 3
  },
  {
   "t": "    return run_tool(request)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "stopped = ask(Q_TIDY, *wrong, middleware=[confirm_first])",
   "s": 3
  },
  {
   "t": "after_guard = sorted(REPORTS)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 끝없이 반복하지 않게 상한 두기",
   "s": 4
  },
  {
   "t": "def stubborn():  # 결과가 없는데 같은 검색만 8번 요청하는 모델",
   "s": 4
  },
  {
   "t": "    return [use(\"search_reports\", keyword=\"순환버스\") for _ in range(8)] + [AIMessage(\"찾지 못했어요.\")]",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "Q_BUS = \"순환버스 보고서를 찾아줘.\"",
   "s": 4
  },
  {
   "t": "endless = ask(Q_BUS, *stubborn())",
   "s": 4
  },
  {
   "t": "limited = ask(Q_BUS, *stubborn(), middleware=[ToolCallLimitMiddleware(run_limit=3, exit_behavior=\"end\")])",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 끝났다는 말 대신 실행 기록 보기",
   "s": 5
  },
  {
   "t": "only_words = ask(Q, DONE)  # 도구를 하나도 안 부르고 답부터 한 모델",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "def finished(messages, needed):  # 필요한 도구가 모두 성공했나",
   "s": 5
  },
  {
   "t": "    succeeded = {m.name for m in messages if isinstance(m, ToolMessage) and m.status == \"success\"}",
   "s": 5
  },
  {
   "t": "    return needed <= succeeded",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "checks = {\"정상\": finished(normal, {\"read_report\"}),",
   "s": 5
  },
  {
   "t": "          \"틀린 입력 뒤 다시 시도\": finished(retried, {\"read_report\"}),",
   "s": 5
  },
  {
   "t": "          \"말로만 완료\": finished(only_words, {\"read_report\"}),",
   "s": 5
  },
  {
   "t": "          \"지우기를 멈춤\": finished(stopped, {\"delete_report\"})}",
   "s": 5
  }
 ],
 "names": {
  "1": "도구를 주고 Agent 돌리기",
  "2": "틀린 입력은 오류로 돌려주기",
  "3": "위험한 도구는 실행 전에 멈추기",
  "4": "끝없이 반복하지 않게 상한 두기",
  "5": "끝났다는 말 대신 실행 기록 보기"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "reports": {
   "title": "예제의 보고서 3개",
   "cols": [
    "번호",
    "제목",
    "본문"
   ],
   "rows": [
    [
     1,
     "보행로 점검",
     "야간 조명을 교체했어요."
    ],
    [
     2,
     "보행로 보수",
     "파손된 포장을 보수해요."
    ],
    [
     3,
     "센터 시설 점검",
     "출입문을 점검해요."
    ]
   ],
   "notes": []
  },
  "s1": {
   "title": "① 메시지가 오간 순서",
   "cols": [
    "누가",
    "무엇을"
   ],
   "rows": [
    [
     "사용자",
     "보행로 보고서 중 첫 번째 내용을 알려줘."
    ],
    [
     "모델 (요청)",
     "<code>search_reports(keyword=&#x27;보행로&#x27;)</code>"
    ],
    [
     "앱 (도구 결과)",
     "<code>[1, 2]</code>"
    ],
    [
     "모델 (요청)",
     "<code>read_report(report_id=1)</code>"
    ],
    [
     "앱 (도구 결과)",
     "<code>야간 조명을 교체했어요.</code>"
    ],
    [
     "모델 (답)",
     "야간 조명을 교체했다는 내용이에요."
    ]
   ],
   "notes": [
    "찾은 번호 <code>[1, 2]</code>를 보고, 모델이 그중 첫 번째인 1번을 읽어 달라고 했어요.",
    "도구가 두 번 실행됐지만 우리가 짠 반복문은 없어요. <code>create_agent</code>가 돌려 줬어요."
   ]
  },
  "s2": {
   "title": "② 번호 자리에 글자를 넣으면",
   "cols": [
    "누가",
    "무엇을"
   ],
   "rows": [
    [
     "사용자",
     "보행로 보고서 중 첫 번째 내용을 알려줘."
    ],
    [
     "모델 (요청)",
     "<code>read_report(report_id=&#x27;첫 번째&#x27;)</code>"
    ],
    [
     "앱 (도구 결과)",
     "<span class=\"bad\">Error invoking tool &#x27;read_report&#x27; with kwargs {&#x27;report_id&#x27;: &#x27;첫 번째&#x27;} with error:<br> report_id: Input should be a valid integer, unable to parse string as an integer<br> Please fix the error and try again.</span>"
    ],
    [
     "모델 (요청)",
     "<code>search_reports(keyword=&#x27;보행로&#x27;)</code>"
    ],
    [
     "앱 (도구 결과)",
     "<code>[1, 2]</code>"
    ],
    [
     "모델 (요청)",
     "<code>read_report(report_id=1)</code>"
    ],
    [
     "앱 (도구 결과)",
     "<code>야간 조명을 교체했어요.</code>"
    ],
    [
     "모델 (답)",
     "야간 조명을 교체했다는 내용이에요."
    ]
   ],
   "notes": [
    "첫 요청은 <code>read_report</code> 함수까지 가지 않았어요. 입력 모양에서 걸렸어요.",
    "오류 글에 무엇이 틀렸는지(정수여야 함) 적혀 있어서, 모델이 번호부터 찾는 길로 바꿀 수 있어요."
   ]
  },
  "b3": {
   "title": "막지 않으면",
   "lines": [
    [
     "모델의 요청 → delete_report(report_id=1)",
     1,
     "bad"
    ],
    [
     "모델의 답 → 정리했어요.",
     2
    ],
    [
     "남은 보고서 → [2, 3]",
     3,
     "bad"
    ]
   ],
   "notes": [
    "사용자는 요약해 달라는 뜻이었어요. 모델은 지우라는 뜻으로 읽었어요.",
    "답만 보면 아무 문제가 없어 보여요.",
    "1번이 사라졌어요. 되돌릴 방법이 없는 도구라면 여기서 끝이에요."
   ]
  },
  "s3": {
   "title": "③ 실행 전에 멈추면",
   "cols": [
    "누가",
    "무엇을"
   ],
   "rows": [
    [
     "사용자",
     "1번 보고서를 정리해줘."
    ],
    [
     "모델 (요청)",
     "<code>delete_report(report_id=1)</code>"
    ],
    [
     "앱 (도구 결과)",
     "<span class=\"bad\">사용자 확인이 필요해요.</span>"
    ],
    [
     "모델 (답)",
     "정리했어요."
    ],
    [
     "남은 보고서",
     "<code>[1, 2, 3]</code>"
    ]
   ],
   "notes": [
    "모델이 요청한 건 같지만 <code>delete_report</code>는 실행되지 않았어요. 1번이 그대로 있어요.",
    "그런데 마지막 답을 보세요. 지우지 못했는데도 모델은 \"정리했어요\"라고 해요. 이건 ⑤에서 다뤄요."
   ]
  },
  "s4": {
   "title": "④ 결과가 없는데 계속 찾는 모델",
   "cols": [
    "",
    "검색이 실행된 횟수",
    "마지막 메시지"
   ],
   "rows": [
    [
     "상한 없음",
     "8번",
     "찾지 못했어요."
    ],
    [
     "상한 3번",
     "<b>3번</b>",
     "<code>Tool call limit reached: run limit exceeded (4/3 calls).</code>"
    ]
   ],
   "notes": [
    "8번은 가짜 모델에 8번만 적어 둬서 멈춘 거예요. 실제 모델이라면 언제 멈출지 몰라요.",
    "네 번째 요청은 실행되지 않았고, 모델을 더 부르지 않고 끝났어요."
   ]
  },
  "b5": {
   "title": "같은 질문, 같은 답",
   "cols": [
    "",
    "모델의 답",
    "실행된 도구"
   ],
   "rows": [
    [
     "①의 실행",
     "야간 조명을 교체했다는 내용이에요.",
     "<code>search_reports</code>, <code>read_report</code>"
    ],
    [
     "도구를 안 부른 모델",
     "야간 조명을 교체했다는 내용이에요.",
     "<span class=\"bad\">없음</span>"
    ]
   ],
   "notes": [
    "아래 줄의 모델은 보고서를 읽은 적이 없어요. 답이 맞았더라도 우연이에요."
   ]
  },
  "s5": {
   "title": "⑤ 실행 기록으로 판단하기",
   "cols": [
    "실행",
    "모델의 답",
    "필요한 도구",
    "성공했나"
   ],
   "rows": [
    [
     "정상",
     "야간 조명을 교체했다는 내용이에요.",
     "<code>read_report</code>",
     "예"
    ],
    [
     "틀린 입력 뒤 다시 시도",
     "야간 조명을 교체했다는 내용이에요.",
     "<code>read_report</code>",
     "예"
    ],
    [
     "말로만 완료",
     "야간 조명을 교체했다는 내용이에요.",
     "<code>read_report</code>",
     "<b>아니요</b>"
    ],
    [
     "지우기를 멈춤",
     "정리했어요.",
     "<code>delete_report</code>",
     "<b>아니요</b>"
    ]
   ],
   "notes": [
    "네 모델 모두 할 일을 했다는 듯이 답했어요. 기록으로 보면 둘은 하지 않았어요."
   ]
  },
  "final": {
   "title": "①에 붙인 것들, 그리고 없으면 나는 사고",
   "cols": [
    "단계",
    "막는 방법",
    "없으면 나는 사고"
   ],
   "rows": [
    [
     "<b>① 도구를 주고 돌리기</b>",
     "핵심",
     "Agent가 없어요"
    ],
    [
     "② 틀린 입력",
     "타입 힌트 (①에 이미 있어요)",
     "엉뚱한 값으로 도구가 실행돼요"
    ],
    [
     "③ 위험한 도구",
     "<code>@wrap_tool_call</code> 함수 하나",
     "잘못 알아들은 모델이 자료를 지워요"
    ],
    [
     "④ 끝없는 반복",
     "<code>ToolCallLimitMiddleware</code> 한 줄",
     "같은 도구를 계속 불러 시간과 비용이 나가요"
    ],
    [
     "⑤ 말로만 완료",
     "실행 기록을 보는 함수 하나",
     "하지 않은 일을 했다고 사용자에게 알려요"
    ]
   ],
   "notes": [
    "①만 이해해도 Agent가 어떻게 도는지는 알 수 있어요. 읽기만 하는 도구라면 ③은 없어도 돼요."
   ]
  }
 },
 "flow": [
  [
   1,
   "핵심",
   "도구를 주고 돌리기",
   "create_agent"
  ],
  [
   2,
   "틀린 입력",
   "오류로 돌려주기",
   "타입 힌트"
  ],
  [
   3,
   "위험한 도구",
   "실행 전에 멈추기",
   "wrap_tool_call"
  ],
  [
   4,
   "끝없는 반복",
   "횟수 상한",
   "3번"
  ],
  [
   5,
   "말로만 완료",
   "실행 기록 보기",
   "ToolMessage"
  ]
 ],
 "env": "Python 3.13.16, langchain 1.5.2, langchain-core 1.8.4, langgraph 1.2.24, pydantic 2.13.4"
};
