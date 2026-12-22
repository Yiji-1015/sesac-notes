"""백엔드 > 데이터 전처리 > 보고서형 Excel 읽기 (2부 Day03 2026-12-22).
실행: python tools/pages/excel_report.py   (openpyxl, pandas가 있는 Python. 몇 초)
핵심 질문: 사람이 보기 좋게 꾸민 Excel 보고서를 자료 표 하나로 바꾸려면?
데이터: examples/excel_report/data/quake_summary.xlsx (examples/excel_report/make_report.py가 USGS 지진 응답을 세어 만듦)
"""
from html import escape
from importlib.metadata import version
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "excel_report"
FILE = "read_report.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
ns = S.run(code, 5, S.workdir(EX), filename=FILE)
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
naive, ws, merged, group, grid, table, tidy = (ns[k] for k in ("naive", "ws", "merged", "group", "grid", "table", "tidy"))
outs = {}


def sheet_html(ws):
    """시트를 화면에 보이는 모양(병합 포함)의 HTML 표로."""
    span, hidden = {}, set()
    for a in ws.merged_cells.ranges:
        left, top, right, bottom = a.bounds
        span[top, left] = (bottom - top + 1, right - left + 1)
        hidden |= {(r, k) for r in range(top, bottom + 1) for k in range(left, right + 1)} - {(top, left)}
    body = "<tr><th></th>" + "".join(f"<th>{x}</th>" for x in "ABCDEF"[:ws.max_column]) + "</tr>"
    for r in range(1, ws.max_row + 1):
        tds = ""
        for k in range(1, ws.max_column + 1):
            if (r, k) in hidden:
                continue
            rs, cs = span.get((r, k), (1, 1))
            v = ws.cell(r, k).value
            tds += f'<td rowspan="{rs}" colspan="{cs}">{"" if v is None else escape(str(v))}</td>'
        body += f"<tr><th>{r}</th>{tds}</tr>"
    return f'<table>{body}</table>'


# ---------- ① ----------
S.claim(str(naive.columns[1]).startswith("Unnamed") and naive.iloc[2, 0] == "권역" and len(naive) == 20, "① 제목이 열 이름이 되고 진짜 제목 줄은 자료 속에")
nan = lambda v: "<span class=\"bad\">NaN</span>" if v != v else escape(str(v))  # noqa: E731
outs["s1"] = S.table("① pd.read_excel(PATH)의 앞 7행", [escape(str(x)) for x in naive.columns], [[nan(v) for v in r] for r in naive.head(7).values.tolist()],
                     [f"보고서 제목이 첫 열의 이름이 되고, 나머지 열은 <code>Unnamed</code>예요. 진짜 제목 줄(권역, 나라, …)은 자료처럼 세 번째 행에 들어갔어요.",
                      "Japan 행에만 '서태평양'이 있고 그 아래는 <code>NaN</code>이에요. 이대로 권역별로 묶으면 Indonesia가 빠져요."])

# ---------- ② ----------
S.claim(group == ["서태평양", None, None, None] and "A6:A9" in merged and ns["size"] == (21, 6), "② 병합 영역은 왼쪽 위에만 값")
outs["s2"] = S.box("② 병합된 칸", [
    (f"시트 크기 → {ns['size'][0]}행 {ns['size'][1]}열", 1), (f"merged → {sorted(merged)}", 2), (f"A6부터 A9까지의 값 → {group}", 3, "bad")],
    ["제목, 빈 줄, 아래의 작은 표까지 모두 합친 크기예요.", f"병합된 영역이 {len(merged)}곳이에요. <code>A6:A9</code>가 화면의 '서태평양' 칸이에요.",
     "값은 <b>왼쪽 위 칸(A6)에만</b> 있어요. 나머지 <code>None</code>은 값이 빠진 게 아니라 병합 때문에 빈 거예요."])

# ---------- ③ ----------
S.claim([row[0] for row in grid[5:9]] == ["서태평양"] * 4 and grid[3][2:5] == ["규모별 건수"] * 3, "③ 세로, 가로 병합 모두 채워짐")
outs["s3"] = S.table("③ 채운 뒤의 4~8행 (grid)", ["행", *"ABCDEF"], [[i + 1, *[escape(str(v)) if v == ws.cell(i + 1, j + 1).value else f"<span class=\"newf\">{escape(str(v))}</span>" for j, v in enumerate(grid[i])]] for i in range(3, 8)],
                     ["초록색이 새로 채운 칸이에요. 세로로 병합된 권역뿐 아니라 가로로 병합된 '규모별 건수'도 세 칸에 다 들어갔어요."])

# ---------- ④ ----------
total = ns["total"]
S.claim(table.shape == (11, 6) and len(tidy) == 33 and tidy["건수"].sum() == total[-1], "④ 11행, 길게 33행, 합이 합계 줄과 같다")
outs["s4a"] = S.table(f"④ 잘라 낸 표 (table, {len(table)}행 중 앞 5행)", [escape(x) for x in table.columns], [[escape(str(v)) for v in r] for r in table.head(5).values.tolist()],
                      ["위아래 제목이 '규모별 건수 4.5~4.9'처럼 한 줄이 됐어요. 위아래가 같은 '권역', '나라', '합계'는 한 번만 써요."])
outs["s4b"] = S.table(f"④ 한 행에 값 하나 (tidy, {len(tidy)}행 중 Japan)", list(tidy.columns), [[escape(str(v)) for v in r] for r in tidy[tidy["나라"] == "Japan"].values.tolist()],
                      [f"나라 {len(table)}곳 × 규모 구간 3개 = {len(tidy)}행이에요. 건수를 모두 더하면 {tidy['건수'].sum()}으로, 보고서 맨 아래 합계 {total[-1]}과 같아요. 빠지거나 두 번 센 행이 없어요."])
wrong = int(ws.cell(ns["end"] + 1, 6).value) + int(table["합계"].sum())
outs["try_total"] = S.box("합계 줄까지 자료로 읽고 더하면", [(f"{int(table['합계'].sum())} + {total[-1]} = {wrong}", 1, "bad")], [f"딱 두 배예요. 합계 줄은 위의 행을 더한 값이라 자료에 섞이면 모두 두 번 세어져요. 병합된 칸을 채우면 합계 줄에도 이름과 값이 다 있어서 보통 행과 구별이 안 돼요."])

# ---------- ⑤ ----------
S.claim(ns["formula"] == "=SUM(C6:E6)" and ns["cached"] == 62 and ns["after"] is None and (ns["counted"] == table["합계"]).all(), "⑤ 저장된 값 62, openpyxl로 저장하면 None")
outs["s5"] = S.box("⑤ 같은 칸 F6 (Japan 합계)을 세 번 읽으면", [
    (f"load_workbook(PATH)                            → {ns['formula']!r}", 1), (f"load_workbook(PATH, data_only=True)             → {ns['cached']}", 2),
    (f"C6을 고쳐 저장한 파일을 data_only=True로 읽으면 → {ns['after']}", 3, "bad")],
    ["칸에 적힌 수식이에요.", "마지막으로 계산했을 때 파일에 함께 저장된 결과예요. openpyxl이 계산한 게 아니에요.",
     "openpyxl로 저장하면 수식만 남고 저장된 결과는 사라져요. Excel에서 열어 다시 저장하기 전까지는 <code>None</code>이에요."])

flow = [[1, "그냥 읽기", "read_excel", "Unnamed, NaN"], [2, "병합 찾기", "merged_cells", "왼쪽 위에만 값"], [3, "병합 채우기", "영역 전체에", "세로와 가로"], [4, "표 자르기", "두 줄 제목 → 한 줄", "합계 줄 빼기"], [5, "수식", "data_only", "저장된 값"]]
outs["final"] = S.table("모든 단계를 실행한 뒤", ["전", "후"], [[f"시트 {ns['size'][0]}행 {ns['size'][1]}열, 병합 {len(merged)}곳, 표 2개", f"{len(tidy)}행 {tidy.shape[1]}열 표 하나 (권역, 나라, 규모, 건수)"]])
env = ", ".join([f"Python {sys.version.split()[0]}", f"openpyxl {version('openpyxl')}", f"pandas {version('pandas')}"])
S.save(ROOT / "topics" / "backend" / "excel-report-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": env})

why = f"""<p>첫 줄이 열 이름이고 그 아래가 모두 자료인 Excel은 <code>pd.read_excel</code> 한 줄로 끝나요. 하지만 사람에게 보여 주려고 만든 보고서에는 제목, 병합된 칸, 두 줄짜리 제목, 합계 줄, 설명용 작은 표가 섞여 있어요. 사람 눈에는 정리돼 보이는 것이 프로그램에는 걸림돌이에요.</p>
<p>이 쪽의 예제는 <b>2024년 1월 첫 주 지진을 나라별로 센 보고서</b>예요. 건수는 실제 USGS 지진 기록에서 셌어요. 시트에 보이는 그대로 옮기면 이래요.</p>
{sheet_html(ws)}
<p>필요한 건 <b>권역, 나라, 규모, 건수</b>가 한 행에 하나씩 있는 표예요.</p>"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "아무 설정 없이 읽어요. 보고서 제목이 열 이름이 되고, 병합된 칸은 첫 줄만 값이 있어요.",
           K.idea("<code>read_excel</code>은 '첫 줄이 열 이름, 나머지는 자료'라고 믿고 읽어요. 이 보고서는 첫 줄이 문서 제목이라 그 믿음이 처음부터 틀려요.", "오류는 나지 않아요. 그래서 읽은 다음 표의 앞부분을 꼭 봐야 해요.") + K.result("s1")),
    K.step(2, names[2], "openpyxl로 시트를 칸 단위로 열어, 어디가 병합됐는지 확인해요.",
           K.idea("병합된 칸은 <b>큰 종이로 여러 칸을 덮은 것</b>과 같아요. 글은 왼쪽 위 칸에 적혀 있고, 덮인 나머지 칸은 비어 있어요.",
                  "그래서 빈 칸에는 두 종류가 있어요. 값이 정말 없는 칸과, 병합에 덮인 칸이에요. pandas로 읽으면 둘 다 <code>NaN</code>이라 구별할 수 없지만, openpyxl은 병합된 영역의 목록을 알려 줘요.") + K.result("s2")
           + "<p>Excel 파일(<b>Workbook</b>) 안에 시트(<b>Worksheet</b>)가 있고, 시트 안에 칸(<b>Cell</b>)이 있어요. <code>ws[\"A6\"]</code>처럼 칸 이름으로 꺼내요.</p>"),
    K.step(3, names[3], "병합된 영역마다 왼쪽 위 칸의 값을 영역 전체에 넣어요.",
           K.idea("덮은 종이를 걷어 내고, 거기 적힌 글을 덮여 있던 칸마다 옮겨 적는 일이에요. 그러면 어느 행만 떼어 봐도 어느 권역인지 알 수 있어요.",
                  "pandas의 <code>ffill()</code>(바로 위 값으로 채우기)로도 비슷하게 되지만, 정말로 비어 있던 칸까지 채워 버려요. 병합 목록을 쓰면 덮였던 칸만 채워요.") + K.result("s3")
           + K.code_table([("area.bounds", "(왼쪽 열, 위 행, 오른쪽 열, 아래 행). 1부터 세요"), ("grid[r - 1][c - 1]", "Excel은 1부터, Python 목록은 0부터 세서 1을 빼요")])),
    K.step(4, names[4], f"표가 시작하고 끝나는 행을 찾아 자르고, 두 줄 제목을 한 줄로 합쳐요. 마지막에 한 행에 값 하나씩인 {len(tidy)}행으로 바꿔요.",
           K.idea("시트에서 자료는 일부예요. 위의 문서 제목, 아래의 합계 줄과 설명 표를 빼야 해요. 행 번호를 직접 적으면 다음 주 보고서에서 나라가 하나만 늘어도 틀리니, <b>'권역'이라고 적힌 행부터 '합계'라고 적힌 행 앞까지</b>로 찾아요.",
                  "규모 구간은 열 이름에 들어 있지만 사실은 값이에요. 열을 행으로 내리면(<b>melt</b>) 규모로 고르거나 묶을 수 있어요.") + K.result("s4a") + K.out("s4b")
           + K.code_table([("next(i for i, row in enumerate(grid) if …)", "조건에 맞는 첫 행의 번호. 없으면 <code>StopIteration</code> 오류로 멈춰서, 양식이 바뀐 걸 바로 알 수 있어요"),
                           ("melt(id_vars=[…], var_name=, value_name=)", "<code>id_vars</code>는 그대로 두고, 나머지 열을 (열 이름, 값) 두 열로 내려요")])
           + K.try_("합계 줄을 빼지 않으면?", "try_total", hint="전체 건수가 얼마로 나올지 먼저 생각해 보고 펼쳐 보세요.")),
    K.step(5, names[5], f"수식 칸에는 수식과 마지막 계산 결과가 따로 저장돼 있어요. openpyxl로 고쳐 저장하면 계산 결과가 사라져요.",
           K.idea("수식이 있는 칸은 <b>쪽지 두 장</b>을 갖고 있어요. 한 장에는 수식(<code>=SUM(C6:E6)</code>), 다른 한 장에는 Excel이 마지막으로 계산한 답이 적혀 있어요. openpyxl은 둘 중 하나를 골라 읽을 뿐, 계산하지 않아요.",
                  "그래서 답이 적힌 쪽지가 없으면 <code>None</code>이 나와요. 프로그램이 만들었거나 고친 파일이 그래요.") + K.result("s5")
           + K.code_table([("load_workbook(PATH, data_only=True)", "수식 대신 저장된 계산 결과를 읽어요"), (".sum(axis=1)", "행마다 옆으로 더하기")])
           + "<p>합계처럼 다시 계산할 수 있는 값은 저장된 결과를 믿지 않고 <b>직접 더해요</b>. 여기서는 직접 더한 값이 보고서의 합계와 모든 나라에서 같았어요. 다르면 저장된 값이 오래됐거나, 수식의 범위가 잘못된 거예요.</p>"),
]
practice = [
    ("먼저 열어 보기", "시트 이름, 크기, 병합 영역, 앞 몇 행을 출력해 보고 읽는 방법을 정해요. 첫 줄이 열 이름인 평범한 표라면 이 쪽의 과정은 필요 없어요."),
    ("제목 위에 몇 줄만 있을 때", "병합이 없고 표 위에 설명만 몇 줄 있으면 <code>pd.read_excel(path, header=3)</code>처럼 제목 줄의 번호만 알려 줘도 돼요."),
    ("양식이 바뀌었는지 확인", "매주 받는 보고서라면 읽은 뒤 열 이름이 기대한 목록과 같은지, 건수의 합이 합계 줄과 같은지 확인해요. 다르면 저장하지 않고 멈춰요."),
    ("원본의 자리 남기기", "행마다 파일 이름, 시트 이름, Excel 행 번호를 함께 저장하면, 이상한 값을 찾았을 때 원본의 그 칸을 바로 열어 볼 수 있어요."),
    ("색으로 적은 정보", "'빨간 칸은 확정 전'처럼 색에만 뜻이 있는 보고서도 있어요. pandas로 읽으면 사라지고, openpyxl의 <code>cell.fill</code>로 읽을 수 있어요. 가능하면 만드는 쪽에 열로 적어 달라고 해요."),
]
libs = [("①", "<code>pd.read_excel</code>", "첫 줄을 열 이름으로 읽기 (pandas, 안에서 openpyxl을 써요)"), ("②③", "<code>openpyxl.load_workbook</code>, <code>ws.merged_cells.ranges</code>, <code>ws.iter_rows</code>", "칸 단위로 열기, 병합 영역, 행 돌기 (openpyxl)"),
        ("④", "<code>DataFrame.melt</code>, <code>str.replace</code>", "열을 행으로, 이름 다듬기 (pandas)"), ("⑤", "<code>load_workbook(data_only=True)</code>, <code>book.save</code>", "저장된 계산 결과 읽기, 저장")]
K.build(ROOT / "topics" / "backend" / "excel-report.html", title="보고서형 Excel 읽기", h1="보고서형 Excel 읽기: 병합된 칸, 두 줄 제목, 수식", track="백엔드", crumb="백엔드 &gt; 데이터 전처리",
        one_line="사람이 보기 좋게 꾸민 Excel은 그대로 읽으면 어긋나요. <b>병합된 칸을 채우고</b>, <b>표만 잘라</b> 제목을 한 줄로 만들고, 수식 칸은 <b>저장된 값</b>인지 확인해요.",
        why=why, whole=whole, steps=steps, code_file="examples/excel_report/read_report.py", practice=practice, libs=libs,
        next_rows=[("<a href=\"clean-beans.html\">표 살펴보고 고치기</a>", "만든 표의 자료형, 빈 값, 이상치"), ("<a href=\"join-tables.html\">표 잇고 요약하기</a>", "같은 지진 기록을 묶어 세기"), ("<a href=\"pdf-layout.html\">PDF 배치 읽기</a>", "PDF 속 표를 행과 열로")],
        sources=["다루는 범위: 2부 Day03 (2026-12-22) Unstructured Data Processing 중 Excel: 보고서형 Excel, Workbook과 Worksheet, Merged Cell, Header, 수식과 저장된 값",
                 "데이터: <code>examples/excel_report/data/quake_summary.xlsx</code>. 건수는 USGS FDSN Event API 응답(퍼블릭 도메인, 2024-01-01~2024-01-08, 규모 4.5 이상)에서 나라 11곳을 세었고, 양식은 이 노트용으로 <code>make_report.py</code>가 만들었어요. 수식의 계산 결과도 Excel이 저장한 파일처럼 이 스크립트가 함께 적었어요",
                 "결과 값: <code>tools/pages/excel_report.py</code>가 코드를 실제로 실행해 만든 <code>topics/backend/excel-report-data.js</code>",
                 "공식 문서: <a href=\"https://openpyxl.readthedocs.io/en/stable/usage.html\" target=\"_blank\">openpyxl Simple usage</a>, <a href=\"https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html\" target=\"_blank\">pandas.read_excel</a>, <a href=\"https://pandas.pydata.org/docs/reference/api/pandas.melt.html\" target=\"_blank\">pandas.melt</a>"])
print("ok")
