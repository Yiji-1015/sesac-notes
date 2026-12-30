# 스터디룸 빈 시간을 알려 주는 MCP 서버. 직접 켜지 않아요. use_tools.py가 이 파일을 켜고 끄면서 써요.
from datetime import date
from typing import Literal
from mcp.server import MCPServer

mcp = MCPServer("스터디룸")
BOOKED = {("A", date(2026, 12, 31)): [10, 11, 14], ("B", date(2026, 12, 31)): [13]}   # 예약된 시각 (연습용 데이터)

@mcp.tool()
def free_hours(room: Literal["A", "B"], day: date) -> list[int]:
    """스터디룸이 비어 있는 시각을 알려 줘요. 운영 시간은 10시부터 17시까지예요."""
    booked = BOOKED.get((room, day), [])
    return [hour for hour in range(10, 17) if hour not in booked]

if __name__ == "__main__":
    mcp.run()  # 표준 입력으로 요청을 받고 표준 출력으로 답해요
