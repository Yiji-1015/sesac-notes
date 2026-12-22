# PDF에서 글자의 위치(좌표)를 읽어, 두 단 글은 읽는 순서로, 선 없는 표는 행과 열로 되살리는 코드 (PyMuPDF).
# 노트 'PDF 배치 읽기'의 단계 번호(①~⑤)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: data/quake_report.pdf (3쪽). make_report.py가 실제 USGS 지진 기록으로 만든 보고서예요.
# 실행: python read_layout.py
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from collections import Counter                                  #@3
from pathlib import Path
import pandas as pd                                              #@5
import pymupdf

HERE = Path(__file__).resolve().parent

# ① 단어마다 좌표 받기
doc = pymupdf.open(HERE / "data" / "quake_report.pdf")
size = doc[0].rect                                               # 쪽의 크기 (point)
words = doc[0].get_text("words")                                 # (x0, y0, x1, y1, 글자, …) 목록

# ② 저장된 순서와 위에서 아래 순서
stored = [page.get_text() for page in doc]                       # 파일에 저장된 순서 그대로
top_down = [page.get_text(sort=True) for page in doc]            # 위에서 아래, 같은 높이는 왼쪽부터

# ③ 머리말과 꼬리말 빼기
blocks = [[b for b in page.get_text("blocks") if b[6] == 0] for page in doc]   # 쪽마다 글 덩어리 (b[6]이 0이면 글)
def spot(b):
    return round(b[1]), "".join("#" if ch.isdigit() else ch for ch in b[4].strip())   # 높이와 글. 숫자는 #으로
seen = Counter(spot(b) for page in blocks for b in page)
repeated = {k for k, n in seen.items() if n == len(doc)}         # 모든 쪽의 같은 높이에 있는 같은 글
body = [[b for b in page if spot(b) not in repeated] for page in blocks]

# ④ 단을 나눠 읽기
def reading_order(page_blocks, middle):
    def key(b):
        x0, y0, x1 = b[:3]
        side = 0 if x0 < middle < x1 else (1 if x1 <= middle else 2)   # 0 가운데를 걸침, 1 왼쪽 단, 2 오른쪽 단
        return side, y0
    return sorted(page_blocks, key=key)
ordered = [reading_order(page, size.width / 2) for page in body[:2]]
text = "\n".join(b[4].strip() for page in ordered for b in page)

# ⑤ 표를 행과 열로
auto = doc[2].find_tables().tables[0].extract()                  # PyMuPDF가 알아서 찾은 표
by_height = {}
for x0, y0, x1, y1, word, *_ in doc[2].get_text("words"):
    by_height.setdefault(round(y0), []).append((x0, word))       # 높이가 같은 단어끼리 한 행
rows = [sorted(by_height[y]) for y in sorted(by_height)]
start = next(i for i, row in enumerate(rows) if row[0][1] == "시각(UTC)")   # 제목 행
edges = [x0 for x0, word in rows[start]]                         # 제목이 시작하는 자리 = 열이 시작하는 자리
table = []
for row in rows[start + 1:-1]:                                   # 마지막 행은 쪽 번호
    cells = [""] * len(edges)
    for x0, word in row:
        col = sum(x0 >= edge - 1 for edge in edges) - 1          # 자기보다 왼쪽에서 시작한 열 가운데 마지막
        cells[col] = (cells[col] + " " + word).strip()
    table.append(cells)
df = pd.DataFrame(table, columns=[word for x0, word in rows[start]])

print(auto[1], df.shape)
print(df)
