# 사람이 보기 좋게 꾸민 Excel 보고서(제목, 병합된 칸, 두 줄 제목, 수식)를 표 하나로 바꾸는 코드 (openpyxl, pandas).
# 노트 '보고서형 Excel 읽기'의 단계 번호(①~⑤)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: data/quake_summary.xlsx. make_report.py가 실제 USGS 지진 기록을 세어 만든 보고서예요.
# 실행: python read_report.py
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path
import openpyxl                                                  #@2
import pandas as pd

HERE = Path(__file__).resolve().parent
PATH = HERE / "data" / "quake_summary.xlsx"

# ① 그냥 읽어 보기
naive = pd.read_excel(PATH)

# ② 병합된 칸 찾기
ws = openpyxl.load_workbook(PATH, data_only=True)["요약"]         # data_only: 수식 대신 저장된 계산 결과 (⑤)
size = (ws.max_row, ws.max_column)
merged = [str(area) for area in ws.merged_cells.ranges]
group = [ws[f"A{r}"].value for r in range(6, 10)]                # 화면에는 모두 '서태평양'으로 보이는 네 줄

# ③ 병합된 칸 채우기
grid = [[cell.value for cell in row] for row in ws.iter_rows()]  # 시트 전체를 목록의 목록으로
for area in ws.merged_cells.ranges:
    left, top, right, bottom = area.bounds                       # 1부터 세는 열과 행 번호
    for r in range(top, bottom + 1):
        for c in range(left, right + 1):
            grid[r - 1][c - 1] = grid[top - 1][left - 1]         # 왼쪽 위 칸의 값을 영역 전체에

# ④ 표만 잘라 한 줄 제목으로
top = next(i for i, row in enumerate(grid) if row[0] == "권역")   # 제목 첫 줄
end = next(i for i, row in enumerate(grid) if row[0] == "합계")   # 합계 줄 바로 앞까지가 자료
names = [a if a == b else f"{a} {b}" for a, b in zip(grid[top], grid[top + 1])]   # 위아래 제목을 합쳐요
table = pd.DataFrame(grid[top + 2:end], columns=names)
tidy = table.drop(columns="합계").melt(id_vars=["권역", "나라"], var_name="규모", value_name="건수")
tidy["규모"] = tidy["규모"].str.replace("규모별 건수 ", "")

# ⑤ 수식과 저장된 값
book = openpyxl.load_workbook(PATH)                              # 이번에는 수식 그대로
formula = book["요약"]["F6"].value
cached = ws["F6"].value
book["요약"]["C6"] = 100                                          # 일본의 4.5~4.9 건수를 고쳐서
(HERE / "out").mkdir(exist_ok=True)
book.save(HERE / "out" / "edited.xlsx")                          # 다른 파일로 저장
edited = openpyxl.load_workbook(HERE / "out" / "edited.xlsx", data_only=True)["요약"]
after = edited["F6"].value                                       # 다시 읽은 합계
counted = table.drop(columns=["권역", "나라", "합계"]).sum(axis=1)   # 합계는 직접 더해요
total = [ws.cell(end + 1, c).value for c in range(3, 7)]         # 보고서 맨 아래 합계 줄

print(formula, cached, after, total, (counted == table["합계"]).all())
