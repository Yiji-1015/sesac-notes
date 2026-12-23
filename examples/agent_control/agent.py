# Agent 도구 실행 제어: 모델이 고른 도구를 앱이 어디서 확인하고 멈추는지 보여 줘요. 이 파일 하나로 실행돼요.
# 노트의 단계 번호가 이 파일의 번호 주석과 1:1로 맞아요.
# 도구 실행과 Agent의 반복은 LangChain이 실제로 해요. 모델 자리만 미리 적어 둔 응답을 차례로 내는 가짜 모델이에요. 키도 비용도 없어요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from itertools import count                                      #@1
from langchain.agents import create_agent                        #@1
from langchain.agents.middleware import wrap_tool_call           #@3
from langchain.agents.middleware import ToolCallLimitMiddleware  #@4
from langchain.tools import tool                                 #@1
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel   #@1
from langchain_core.messages import AIMessage                    #@1
from langchain_core.messages import ToolMessage                  #@3

# ① 도구를 주고 Agent 돌리기
REPORTS = {1: ("보행로 점검", "야간 조명을 교체했어요."),
           2: ("보행로 보수", "파손된 포장을 보수해요."),
           3: ("센터 시설 점검", "출입문을 점검해요.")}          # 번호: (제목, 본문)

@tool
def search_reports(keyword: str) -> list[int]:
    """제목에 낱말이 들어간 보고서의 번호를 찾아요."""
    return [n for n, (title, _) in sorted(REPORTS.items()) if keyword in title]

@tool
def read_report(report_id: int) -> str:
    """보고서 번호로 본문을 읽어요."""
    return REPORTS[report_id][1]

@tool
def delete_report(report_id: int) -> str:
    """보고서 번호로 보고서를 지워요."""
    title, _ = REPORTS.pop(report_id)
    return f"{title} 보고서를 지웠어요."

class ScriptedModel(GenericFakeChatModel):                       # 적어 둔 응답을 차례로 내는 가짜 모델
    def bind_tools(self, tools, **kwargs):
        return self

numbers = count(1)

def use(name, **args):                                           # 모델이 "이 도구를 불러 줘"라고 보내는 응답
    return AIMessage(content="", tool_calls=[{"name": name, "args": args, "id": f"call_{next(numbers)}"}])

def ask(question, *replies, middleware=()):                      # replies: 가짜 모델이 차례로 낼 응답
    model = ScriptedModel(messages=iter(replies))                # 실제로는 ChatOpenAI(model=...) 같은 Chat Model 자리
    agent = create_agent(model, [search_reports, read_report, delete_report], middleware=middleware)
    return agent.invoke({"messages": [("user", question)]})["messages"]

Q = "보행로 보고서 중 첫 번째 내용을 알려줘."
DONE = AIMessage("야간 조명을 교체했다는 내용이에요.")
normal = ask(Q, use("search_reports", keyword="보행로"), use("read_report", report_id=1), DONE)

# ② 틀린 입력은 오류로 돌려주기
retried = ask(Q, use("read_report", report_id="첫 번째"),         # 번호 자리에 글자를 넣은 요청
              use("search_reports", keyword="보행로"), use("read_report", report_id=1), DONE)

# ③ 위험한 도구는 실행 전에 멈추기
backup = dict(REPORTS)
Q_TIDY = "1번 보고서를 정리해줘."                                  # 요약해 달라는 뜻이었는데
wrong = (use("delete_report", report_id=1), AIMessage("정리했어요."))   # 모델은 지우라는 뜻으로 읽었어요
ask(Q_TIDY, *wrong)
after_accident = sorted(REPORTS)
REPORTS.update(backup)                                           # 사고 전으로 되돌리기

@wrap_tool_call
def confirm_first(request, run_tool):                            # 도구를 실행할 때마다 이 함수를 거쳐요
    call = request.tool_call
    if call["name"] == "delete_report":
        return ToolMessage("사용자 확인이 필요해요.", name=call["name"], tool_call_id=call["id"], status="error")
    return run_tool(request)

stopped = ask(Q_TIDY, *wrong, middleware=[confirm_first])
after_guard = sorted(REPORTS)

# ④ 끝없이 반복하지 않게 상한 두기
def stubborn():                                                  # 결과가 없는데 같은 검색만 8번 요청하는 모델
    return [use("search_reports", keyword="순환버스") for _ in range(8)] + [AIMessage("찾지 못했어요.")]

Q_BUS = "순환버스 보고서를 찾아줘."
endless = ask(Q_BUS, *stubborn())
limited = ask(Q_BUS, *stubborn(), middleware=[ToolCallLimitMiddleware(run_limit=3, exit_behavior="end")])

# ⑤ 끝났다는 말 대신 실행 기록 보기
only_words = ask(Q, DONE)                                        # 도구를 하나도 안 부르고 답부터 한 모델

def finished(messages, needed):                                  # 필요한 도구가 모두 성공했나
    succeeded = {m.name for m in messages if isinstance(m, ToolMessage) and m.status == "success"}
    return needed <= succeeded

checks = {"정상": finished(normal, {"read_report"}),
          "틀린 입력 뒤 다시 시도": finished(retried, {"read_report"}),
          "말로만 완료": finished(only_words, {"read_report"}),
          "지우기를 멈춤": finished(stopped, {"delete_report"})}
