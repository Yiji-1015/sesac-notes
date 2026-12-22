# 노트 '보고서형 Excel 읽기'의 예제 파일(data/quake_summary.xlsx)을 만드는 코드.
# 건수는 실제 USGS 지진 응답(examples/join/data/usgs_pages/, 퍼블릭 도메인)에서 세고, 양식만 이 노트용으로 만들었어요.
# XlsxWriter의 write_formula는 수식과 함께 계산 결과를 적을 수 있어요. Excel이 저장한 파일처럼 값이 들어 있게 하려고 썼어요.
# 실행: python make_report.py   (xlsxwriter 필요)
from collections import Counter
from pathlib import Path
import json
import re
import xlsxwriter

HERE = Path(__file__).resolve().parent
GROUPS = {"서태평양": ["Japan", "Indonesia", "Philippines", "Northern Mariana Islands"],
          "남태평양": ["Vanuatu", "Papua New Guinea", "Tonga", "Fiji"], "남아메리카": ["Argentina", "Chile", "Peru"]}
count = Counter()
for f in sorted((HERE.parent / "join" / "data" / "usgs_pages").glob("*.json")):
    for q in json.loads(f.read_text(encoding="utf-8"))["features"]:
        p = q["properties"]
        region = re.sub(r" (Earthquake|region)$", "", p["place"].split(", ")[-1])
        count[region, 0 if p["mag"] < 5 else 1 if p["mag"] < 6 else 2] += 1

wb = xlsxwriter.Workbook(HERE / "data" / "quake_summary.xlsx")
ws = wb.add_worksheet("요약")
box = wb.add_format({"border": 1, "align": "center", "valign": "vcenter"})
head = wb.add_format({"border": 1, "align": "center", "valign": "vcenter", "bold": True, "bg_color": "#DDEBF7"})
ws.set_column("A:F", 14)
ws.set_column("B:B", 26)
ws.merge_range("A1:F1", "주간 지진 요약 (2024년 1월 첫 주, 규모 4.5 이상)", wb.add_format({"bold": True, "font_size": 14, "align": "center"}))
ws.write("A2", "자료: USGS")
ws.merge_range("A4:A5", "권역", head)
ws.merge_range("B4:B5", "나라", head)
ws.merge_range("C4:E4", "규모별 건수", head)
ws.merge_range("F4:F5", "합계", head)
for c, name in enumerate(["4.5~4.9", "5.0~5.9", "6.0 이상"], start=2):
    ws.write(4, c, name, head)
r = 5
for group, regions in GROUPS.items():
    ws.merge_range(r, 0, r + len(regions) - 1, 0, group, box)
    for region in regions:
        nums = [count[region, k] for k in range(3)]
        ws.write(r, 1, region, box)
        for c, n in enumerate(nums, start=2):
            ws.write(r, c, n, box)
        ws.write_formula(r, 5, f"=SUM(C{r + 1}:E{r + 1})", box, sum(nums))
        r += 1
ws.merge_range(r, 0, r, 1, "합계", head)
listed = [sum(count[x, k] for g in GROUPS.values() for x in g) for k in range(3)]
for c, n in enumerate(listed + [sum(listed)], start=2):
    col = "ABCDEF"[c]
    ws.write_formula(r, c, f"=SUM({col}6:{col}{r})", head, n)
ws.write(r + 2, 0, "규모")
ws.write(r + 2, 1, "뜻")
ws.write(r + 3, 0, "5.0~5.9")
ws.write(r + 3, 1, "약한 건물에 피해가 날 수 있음")
ws.write(r + 4, 0, "6.0 이상")
ws.write(r + 4, 1, "넓은 지역에 피해가 날 수 있음")
wb.close()
print("합계 행:", r + 1, listed, sum(listed))
