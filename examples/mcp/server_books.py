# 책이 어디 있는지 알려 주는 MCP 서버. server.py와 만든 사람도 하는 일도 다르다고 생각하면 돼요.
from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

mcp = MCPServer("책 찾기")
SHELF = {"어린 왕자": "2층 문학 860", "코스모스": "3층 과학 440"}   # 연습용 데이터

@mcp.tool()
def find_book(title: str) -> str:
    """책 제목으로 책이 꽂힌 자리를 찾아요."""
    if title not in SHELF:
        raise ToolError(f"'{title}'은(는) 없어요. 제목을 다시 확인하세요.")   # 모델이 읽고 고칠 수 있는 말로
    return SHELF[title]

if __name__ == "__main__":
    mcp.run()
