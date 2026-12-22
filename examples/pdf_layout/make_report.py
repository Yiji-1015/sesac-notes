# 노트 'PDF 배치 읽기'의 예제 PDF(data/quake_report.pdf)를 만드는 코드.
# 내용은 실제 USGS 지진 응답(examples/join/data/usgs_pages/, 퍼블릭 도메인)에서 계산하고, 배치만 이 노트용으로 만들었어요.
#   1쪽: 두 단, 왼쪽 단부터 저장 / 2쪽: 두 단, 오른쪽 단부터 저장 / 3쪽: 선이 없는 표
# 실행: python make_report.py   (pymupdf 필요)
from datetime import datetime, timezone
from pathlib import Path
import json
import pymupdf

HERE = Path(__file__).resolve().parent
rows = []
for f in sorted((HERE.parent / "join" / "data" / "usgs_pages").glob("*.json")):
    for q in json.loads(f.read_text(encoding="utf-8"))["features"]:
        p = q["properties"]
        rows.append({"t": datetime.fromtimestamp(p["time"] / 1000, timezone.utc), "mag": p["mag"], "depth": q["geometry"]["coordinates"][2],
                     "felt": p["felt"], "place": p["place"], "tsunami": p["tsunami"]})
top = max(rows, key=lambda r: r["mag"])
japan = [r for r in rows if "Japan" in r["place"]]
deep = max(rows, key=lambda r: r["depth"])
shallow = [r for r in rows if r["depth"] < 70]
day1 = [r for r in rows if r["t"].day == 1]
felt = [r for r in rows if r["felt"]]

left1 = [("1. 한 주의 지진", f"2024년 1월 1일부터 7일까지 규모 4.5 이상 지진은 모두 {len(rows)}건이었다. 그중 규모 6 이상은 {sum(r['mag'] >= 6 for r in rows)}건이다."),
         ("2. 가장 큰 지진", f"가장 큰 지진은 규모 {top['mag']}로, 1월 {top['t'].day}일 {top['t']:%H시 %M분}(UTC)에 일본 노토반도에서 났다. 깊이는 {top['depth']:.0f}km였다.")]
right1 = [("3. 일본에 몰린 지진", f"일본에서 난 지진은 {len(japan)}건으로 전체의 {len(japan) / len(rows):.0%}이다. 대부분 큰 지진 뒤에 이어진 여진이다."),
          ("4. 첫날의 지진", f"1월 1일 하루에만 {len(day1)}건이 났다. 한 주 전체의 {len(day1) / len(rows):.0%}가 첫날에 몰렸다.")]
left2 = [("5. 얕은 지진과 깊은 지진", f"깊이 70km보다 얕은 지진이 {len(shallow)}건이다. 얕을수록 땅 위의 흔들림이 크다."),
         ("6. 가장 깊은 지진", f"가장 깊은 지진은 {deep['depth']:.0f}km 아래에서 났다. 이렇게 깊으면 규모가 커도 피해가 적은 편이다.")]
right2 = [("7. 사람이 느낀 지진", f"흔들림을 느꼈다는 신고가 들어온 지진은 {len(felt)}건이다. 바다 한가운데 지진은 신고가 적다."),
          ("8. 읽을 때 주의할 점", "신고가 없다는 것은 흔들림이 없었다는 뜻이 아니다. 근처에 사는 사람이 적으면 신고도 적다.")]

doc = pymupdf.open()


def new_page(n):
    page = doc.new_page(width=595, height=842)
    page.insert_text((50, 40), "주간 지진 보고서 2024년 1월 첫 주", fontname="korea", fontsize=9)
    page.insert_text((270, 815), f"{n} / 3", fontname="korea", fontsize=9)
    return page


def column(page, x, y, sections):
    for title, body in sections:
        page.insert_text((x, y), title, fontname="korea", fontsize=13)
        page.insert_textbox(pymupdf.Rect(x, y + 8, x + 225, y + 120), body, fontname="korea", fontsize=11, lineheight=1.5)
        y += 130


p1 = new_page(1)
p1.insert_text((50, 90), "1월 첫 주, 규모 4.5 이상 지진은 어디에서 났나", fontname="korea", fontsize=16)
column(p1, 50, 140, left1)
column(p1, 320, 140, right1)
p2 = new_page(2)
column(p2, 320, 90, right2)                                      # 오른쪽 단을 먼저 저장
column(p2, 50, 90, left2)
p3 = new_page(3)
p3.insert_text((50, 90), "표 1. 규모 5.5 이상 지진", fontname="korea", fontsize=13)
XS = [50, 140, 190, 255, 305]
big = sorted((r for r in rows if r["mag"] >= 5.5), key=lambda r: r["t"])
table = [["시각(UTC)", "규모", "깊이(km)", "신고", "위치"]] + [
    [f"{r['t']:%m-%d %H:%M}", f"{r['mag']}", f"{r['depth']:.0f}", str(r["felt"] or ""), r["place"]] for r in big]
for i, line in enumerate(table):
    for x, cell in zip(XS, line):
        if cell:
            p3.insert_text((x, 120 + i * 20), cell, fontname="helv" if cell.isascii() else "korea", fontsize=10)
doc.set_metadata({})
doc.save(HERE / "data" / "quake_report.pdf", garbage=4, deflate=True, no_new_id=True)
print(len(table) - 1, "행")
