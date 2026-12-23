"""백엔드 > 데이터 전처리 > PDF 배치 읽기 (2부 Day03 2026-12-22).
실행: python tools/pages/pdf_layout.py   (pymupdf, pandas가 있는 Python. 몇 초)
핵심 질문: PDF에서 두 단 글은 읽는 순서로, 표는 행과 열로 되살리려면?
데이터: examples/pdf_layout/data/quake_report.pdf (examples/pdf_layout/make_report.py가 USGS 지진 응답으로 만듦)
"""
from html import escape
from importlib.metadata import version
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
import pymupdf  # noqa: E402

ROOT = K.ROOT
EX = ROOT / "examples" / "pdf_layout"
IMG = ROOT / "topics" / "backend" / "img" / "pdf_layout"
IMG.mkdir(parents=True, exist_ok=True)
FILE = "read_layout.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
ns = S.run(code, 5, S.workdir(EX), filename=FILE)
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
doc, words, stored, top_down = ns["doc"], ns["words"], ns["stored"], ns["top_down"]
outs = {}


def shot(i, name, boxes=()):
    """쪽의 글이 있는 위쪽만 그림으로. boxes가 있으면 네모와 번호를 그려요."""
    d = pymupdf.open(EX / "data" / "quake_report.pdf")
    page = d[i]
    for k, r in enumerate(boxes, 1):
        page.draw_rect(pymupdf.Rect(r) + (-2, -1, 2, 1), color=(0.9, 0.2, 0.2), width=0.8)
        page.insert_text((r[0] - 14, r[1] + 11), str(k), fontsize=8, color=(0.9, 0.2, 0.2))
    page.get_pixmap(dpi=110, clip=pymupdf.Rect(20, 20, 575, 400)).save(IMG / name)
    return f"img/pdf_layout/{name}"


def order(text):
    """글에서 소제목 번호가 나온 순서"""
    return [int(n) for n in re.findall(r"(?<!\S)([1-8])\. [가-힣]", text)]


# ---------- 왜 ----------
outs["why"] = S.images("quake_report.pdf 세 쪽 (글이 있는 위쪽만)", [
    (shot(0, "page1.png"), "1쪽: 큰 제목 아래 두 단. 소제목 1, 2가 왼쪽, 3, 4가 오른쪽"),
    (shot(1, "page2.png"), "2쪽: 두 단. 5, 6이 왼쪽, 7, 8이 오른쪽"),
    (shot(2, "page3.png"), "3쪽: 선을 긋지 않은 표. 신고 칸이 빈 행도 있어요")])
S.claim(order(top_down[0]) == [1, 3, 2, 4], "왜: 위에서 아래로 읽으면 1, 3, 2, 4")
mixed = [ln for ln in top_down[0].splitlines() if "규모 4.5 이상 지진은 모두" in ln or "178건" in ln]
outs["why_mixed"] = S.box("1쪽을 위에서 아래로 읽으면 (두 줄만)", [(re.sub(r" {3,}", "   ", ln.strip()), i, "bad") for i, ln in enumerate(mixed, 1)],
                          ["왼쪽 단의 '규모 4.5 이상 지진은 모두'에 오른쪽 단의 '35%이다'가 이어 붙었어요. 원래 다음 말은 '178건이었다'예요.",
                           "이 줄도 앞은 1번 글, 뒤는 3번 글이에요. 이대로 검색이나 LLM에 넘기면 '모두 35%'처럼 없는 사실로 읽힐 수 있어요."])

# ---------- ① ----------
size = ns["size"]
w0 = next(w for w in words if w[4] == "178건이었다.")
S.claim(size.width == 595 and size.height == 842, "① A4 595 x 842 point")
outs["s1"] = S.box("① 단어 하나 (words에서 꺼낸 것)", [
    (f"doc[0].rect → 가로 {size.width:.0f}, 세로 {size.height:.0f}", 1),
    (f"len(words) → {len(words)}", 2),
    (f"x0={w0[0]:.0f}, y0={w0[1]:.0f}, x1={w0[2]:.0f}, y1={w0[3]:.0f}, 글자='{w0[4]}'", 3)],
    ["쪽의 크기예요. 단위는 <b>point</b>(1인치의 72분의 1)이고, 595 x 842는 A4예요.",
     "띄어쓰기로 나눈 단어마다 기록이 하나씩 있어요.",
     f"왼쪽 위 모서리 (x0, y0)와 오른쪽 아래 모서리 (x1, y1)예요. 왼쪽 끝에서 {w0[0]:.0f}, 위에서 {w0[1]:.0f}만큼 떨어진 곳에서 시작하는 단어예요."])

# ---------- ② ----------
o = {(k, i): order(t[i]) for k, t in (("stored", stored), ("top", top_down)) for i in (0, 1)}
S.claim(o["stored", 0] == [1, 2, 3, 4] and o["stored", 1] == [7, 8, 5, 6] and o["top", 0] == [1, 3, 2, 4] and o["top", 1] == [5, 7, 6, 8], "② 저장 순서는 1쪽만 맞고, 위에서 아래는 둘 다 틀림")
good = lambda v, right: ", ".join(map(str, v)) if v == right else f"<span class=\"bad\">{', '.join(map(str, v))}</span>"  # noqa: E731
outs["s2"] = S.table("② 소제목 번호가 나온 순서", ["읽는 방법", "1쪽 (맞는 순서 1, 2, 3, 4)", "2쪽 (맞는 순서 5, 6, 7, 8)"], [
    ["저장된 순서 <code>get_text()</code>", good(o["stored", 0], [1, 2, 3, 4]), good(o["stored", 1], [5, 6, 7, 8])],
    ["위에서 아래 <code>get_text(sort=True)</code>", good(o["top", 0], [1, 2, 3, 4]), good(o["top", 1], [5, 6, 7, 8])]],
    ["저장된 순서는 1쪽에서 맞았지만 2쪽에서는 오른쪽 단이 먼저 나왔어요. 두 쪽은 화면에서 같은 모양인데, 파일에 글을 넣은 순서가 달라요.",
     "위에서 아래로 읽으면 두 쪽 모두 왼쪽과 오른쪽이 한 줄씩 섞여요."])

# ---------- ③ ----------
repeated, blocks, body = ns["repeated"], ns["blocks"], ns["body"]
S.claim(len(repeated) == 2 and all(len(a) - len(b) == 2 for a, b in zip(blocks, body)), "③ 쪽마다 두 덩어리가 빠진다")
outs["s3"] = S.box("③ 되풀이되는 덩어리", [
    *[(f"높이 {y}: '{t}'", i) for i, (y, t) in enumerate(sorted(repeated), 1)],
    (f"쪽마다 덩어리 수: {[len(b) for b in blocks]} → {[len(b) for b in body]}", 3)],
    ["머리말이에요. 숫자를 <code>#</code>으로 바꿔 비교해서 이렇게 보여요.",
     "쪽 번호예요. <code>1 / 3</code>과 <code>2 / 3</code>은 글자가 다르지만, 숫자를 바꾸면 모든 쪽에서 같아져요.",
     "쪽마다 두 덩어리씩 빠졌어요. 원본 PDF는 그대로이고, 뽑은 글에서만 뺐어요."])

# ---------- ④ ----------
text = ns["text"]
S.claim(order(text) == list(range(1, 9)), "④ 1부터 8까지 순서대로")
first = ns["ordered"][0]
outs["s4img"] = S.images("④ 1쪽에서 읽는 순서", [(shot(0, "order1.png", [b[:4] for b in first]), "네모가 덩어리, 숫자가 읽는 순서예요. 이 PDF에서는 한 줄이 덩어리 하나예요")])
outs["s4"] = S.box("④ 두 쪽을 이은 글 (text)", [(f"소제목 순서 → {order(text)}", 1), "…", *[ln for ln in text.splitlines()[3:6]], "…"],
                   ["저장된 순서와 상관없이 두 쪽 모두 1부터 8까지 차례대로예요. 아래 줄도 '규모 4.5 이상 지진은 모두' 다음에 '178건이었다'가 와요."])

# ---------- ⑤ ----------
df, auto = ns["df"], ns["auto"]
quake = df.iloc[0]
S.claim(len(auto) - 1 == len(df) == 12 and len(auto[0]) == df.shape[1] == 5, "⑤ 두 방법 모두 12행 5열")
S.claim(auto[1][1] != "5.8" and quake["규모"] == "5.8" and (df["규모"].astype(float) >= 5.5).all(), "⑤ 자동은 5.8이 깨지고 좌표로 만든 표는 맞다")
broken = sum(a[1] != b for a, b in zip(auto[1:], df["규모"]))
S.claim(broken == len(df), "⑤ 규모 칸이 모두 깨짐")
outs["s5auto"] = S.box("⑤ find_tables()가 찾은 표의 첫 행", [(repr(auto[0]), 1), (repr(auto[1]), 2, "bad")],
                       [f"행과 열은 맞혔어요. 제목 1행과 자료 {len(auto) - 1}행, {len(auto[0])}열이에요.",
                        f"칸 안의 글자가 깨졌어요. 규모 5.8이 {c(repr(auto[1][1]))}이 됐고, 이렇게 달라진 규모 칸이 {len(df)}개 중 {broken}개예요. 점을 지우고 숫자로 바꾸면 규모 58이 돼요."])
outs["s5"] = S.table("⑤ 좌표로 만든 표 (df의 앞 5행)", list(df.columns), [[escape(v) or "<span class=\"newf\">(빈 칸)</span>" for v in r] for r in df.head(5).values.tolist()],
                     ["글자가 원본 그대로이고, 신고가 없는 행은 신고 칸이 비어 있어요. 위치처럼 띄어쓰기가 있는 칸도 한 칸에 모였어요."])
row4 = stored[2].splitlines()
k = row4.index("01-01 07:56")
S.claim(df.iloc[3]["신고"] == "" and row4[k + 3].startswith("7 km"), "⑤ 빈 칸은 저장된 글에 흔적이 없다")
outs["try_split"] = S.box("get_text()로 뽑은 글에서 4번째 지진", [(repr(row4[k:k + 4]), 1, "bad")],
                          ["값이 네 개뿐이에요. 신고 칸이 비었다는 표시가 없어서, 다섯 개씩 끊으면 위치가 신고 칸으로 밀리고 그 뒤 행도 모두 어긋나요. 좌표에는 신고 자리에 아무 단어도 없다는 게 남아 있어요."])

flow = [[1, "좌표 받기", "words", "글자와 위치"], [2, "두 순서 비교", "저장 순서, 위에서 아래", "둘 다 틀릴 수 있음"], [3, "머리말 빼기", "되풀이되는 글", "높이와 글"],
        [4, "단 나누기", "왼쪽 다음 오른쪽", "가운데 선"], [5, "표 되살리기", "같은 높이 = 행", "제목 자리 = 열"]]
outs["final"] = S.table("모든 단계를 실행한 뒤", ["무엇", "결과"], [
    ["글 (1, 2쪽)", f"소제목 {order(text)[0]}부터 {order(text)[-1]}까지 순서대로"], ["뺀 것", f"머리말과 쪽 번호, 쪽마다 {len(repeated)}개"],
    ["표 (3쪽)", f"{len(df)}행 {df.shape[1]}열, 빈 칸 {int((df['신고'] == '').sum())}개를 제자리에"]])
env = ", ".join([f"Python {sys.version.split()[0]}", f"PyMuPDF {version('pymupdf')}", f"pandas {version('pandas')}"])
S.save(ROOT / "topics" / "backend" / "pdf-layout-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": env})

why = f"""<p>PDF는 <b>글자를 종이 어디에 찍을지</b> 적어 둔 파일이에요. "이 문단 다음은 저 문단", "이 숫자는 규모 열"이라는 관계는 대개 적혀 있지 않아요. 사람은 눈으로 단과 표를 알아보지만, 프로그램이 글자만 꺼내면 그 배치가 사라져요.</p>
<p>이 쪽의 예제는 <b>2024년 1월 첫 주 지진 보고서</b>예요. 내용은 실제 USGS 지진 기록이고, 두 단 글과 선 없는 표가 들어 있어요.</p>
{K.out("why")}
<p>1쪽을 위에서 아래로 읽으면 두 단이 한 줄씩 섞여요.</p>
{K.out("why_mixed")}
<p>글자를 꺼내는 기본 방법과 스캔 PDF를 OCR로 읽는 방법은 <a href="document-reading.html">문서 읽기</a> ③과 ④에 있어요. 여기서는 글자의 <b>위치</b>까지 받아서 순서와 표를 되살려요.</p>"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "글자만 받지 않고, 단어마다 쪽의 어디에 있는지도 함께 받아요.",
           K.idea("모눈종이 위에 단어가 놓여 있다고 생각하면 돼요. 단어를 감싸는 네모(<b>Bounding Box</b>)의 왼쪽 위와 오른쪽 아래 모서리만 알면 어디에 얼마나 크게 있는지 알 수 있어요.",
                  "원점은 쪽의 왼쪽 위예요. x는 오른쪽으로, y는 <b>아래로</b> 갈수록 커져요. 그래서 y가 비슷하면 같은 줄, x가 비슷하면 같은 열이에요. 뒤의 단계는 모두 이 두 가지로 해요.")
           + K.result("s1")
           + K.code_table([('page.get_text("words")', "단어마다 (x0, y0, x1, y1, 글자, 덩어리 번호, 줄 번호, 단어 번호)")])),
    K.step(2, names[2], "저장된 순서는 파일마다 다르고, 위에서 아래로 읽으면 두 단이 섞여요. 둘 다 믿을 수 없어요.",
           K.idea("PDF에는 글이 <b>넣은 순서</b>대로 저장돼요. 만든 프로그램이 왼쪽 단부터 넣었으면 순서가 맞고, 오른쪽 단부터 넣었으면 뒤집혀요. 화면에서는 구별되지 않아요.",
                  "그럼 높이로 줄 세우면 될 것 같지만, 두 단에서는 왼쪽 첫 줄과 오른쪽 첫 줄의 높이가 같아요. 그래서 왼쪽 한 줄, 오른쪽 한 줄이 번갈아 나와요.")
           + K.result("s2")
           + K.code_table([("get_text(sort=True)", "y가 작은 것부터, y가 같으면 x가 작은 것부터")])
           + "<p>단이 하나인 문서라면 <code>sort=True</code>로 충분해요. 문서에 단이 몇 개인지를 먼저 봐야 해요.</p>"),
    K.step(3, names[3], f"모든 쪽의 같은 높이에 되풀이되는 글을 찾아 빼요. 머리말과 쪽 번호, {len(repeated)}개예요.",
           K.idea("쪽을 이어 붙이면 머리말과 쪽 번호가 문장 중간에 끼어들어요. 그런데 본문은 쪽마다 다르고, 머리말은 늘 같은 자리에 같은 글이에요. <b>되풀이된다는 사실</b>로 찾으면 문구를 미리 알 필요가 없어요.",
                  "쪽 번호는 쪽마다 숫자가 달라서, 숫자를 모두 <code>#</code>으로 바꾼 뒤 비교해요.")
           + K.result("s3")
           + K.code_table([('page.get_text("blocks")', "글 덩어리마다 (x0, y0, x1, y1, 글, 번호, 종류). 종류 0이 글, 1이 그림"),
                           ("Counter(spot(b) for page in blocks for b in page)", "(높이, 글)이 같은 덩어리가 몇 번 나왔는지")])
           + "<p>높이까지 같이 보는 이유는, 본문에 우연히 같은 말이 있어도 빼지 않으려는 거예요.</p>"),
    K.step(4, names[4], "덩어리를 왼쪽 단과 오른쪽 단으로 나누고, 왼쪽을 끝까지 읽은 뒤 오른쪽으로 가요.",
           K.idea("사람이 두 단을 읽는 방법 그대로예요. 가운데에 세로선을 긋고, 선 왼쪽 덩어리를 위에서 아래로 다 읽은 다음 오른쪽으로 넘어가요.",
                  "큰 제목은 선을 걸쳐요. 이런 덩어리는 어느 단에도 속하지 않으니 먼저 읽어요.")
           + K.result("s4") + K.out("s4img")
           + K.code_table([("0 if x0 < middle < x1 else (1 if x1 <= middle else 2)", "가운데 선이 덩어리 안을 지나면 0, 덩어리가 선 왼쪽에서 끝나면 1, 나머지는 2"),
                           ("return side, y0", "단이 먼저, 같은 단 안에서는 높이 순서로 정렬")])
           + K.more("이 규칙이 안 맞는 쪽", "가운데를 걸치는 그림이나 제목이 <b>쪽 중간</b>에 있으면, 그 위의 두 단과 아래의 두 단을 따로 읽어야 해요. 걸치는 덩어리를 경계로 쪽을 위아래로 자른 뒤 조각마다 같은 규칙을 써요.",
                    "단이 셋이거나 폭이 다르면 가운데 선 하나로는 안 돼요. 덩어리의 x0를 모아 보면 단이 시작하는 자리에 값이 몰려 있어서 단의 수와 경계를 찾을 수 있어요. 배치가 제각각인 문서가 많으면 배치를 알아보는 모델(<b>Layout 분석</b>)을 써요.")),
    K.step(5, names[5], f"높이가 같은 단어를 한 행으로 모으고, 제목 칸이 시작하는 자리로 열을 나눠요. {len(df)}행 {df.shape[1]}열이 원본대로 나와요.",
           K.idea("표도 배치예요. 같은 높이에 있으면 같은 행이고, 같은 세로 자리에 있으면 같은 열이에요. 선이 없어도 제목 칸(시각, 규모, …)이 시작하는 x를 열의 왼쪽 끝으로 쓰면 돼요.",
                  "PyMuPDF에는 표를 찾아 주는 <code>find_tables()</code>가 있어요. 먼저 써 보고, <b>칸 안의 값이 원본과 같은지</b> 확인해요.")
           + K.kicker("먼저 자동으로 찾아 보면") + K.out("s5auto") + K.result("s5")
           + K.code_table([("by_height.setdefault(round(y0), []).append((x0, word))", "반올림한 높이를 열쇠로 삼아, 같은 높이의 단어를 한 목록에"),
                           ("sum(x0 >= edge - 1 for edge in edges) - 1", "단어보다 왼쪽에서 시작한 열을 세면 몇 번째 열인지 나와요. <code>- 1</code>은 1 point쯤 어긋나도 봐주는 여유예요"),
                           ("rows[start + 1:-1]", "제목 다음 행부터, 마지막 행(쪽 번호) 앞까지")])
           + K.try_("좌표 없이 글만 뽑아 다섯 개씩 끊으면?", "try_split", hint="신고가 없는 지진의 행이 어떻게 될지 먼저 생각해 보고 펼쳐 보세요.")
           + "<p>이 규칙은 <b>이 표에만</b> 맞아요. 칸 안에서 가운데나 오른쪽으로 정렬된 표, 한 칸이 두 줄인 표는 경계를 다시 정해야 해요.</p>"),
]
practice = [
    ("표를 뽑은 뒤 확인", "행 수와 열 수가 맞아도 값이 깨질 수 있어요(⑤). 숫자 열이 숫자로 바뀌는지, 값이 가능한 범위인지(규모는 10보다 작아요), 합계가 있으면 맞는지 확인하고, 몇 행은 원본과 눈으로 대 봐요."),
    ("어느 쪽을 사람이 볼까", "쪽마다 글자 수를 세어, 0이거나 유난히 적은 쪽은 원본을 열어 봐요. 스캔한 쪽일 수도 있고, 빈 쪽이나 그림만 있는 쪽일 수도 있어요. 스캔이면 OCR로 읽어요(<a href=\"document-reading.html\">문서 읽기</a> ④)."),
    ("위치도 저장", "쪽 번호와 네모 좌표를 글과 함께 저장하면, 검색 답변에서 원본의 그 자리를 네모로 보여 줄 수 있어요. 잘못 읽은 글을 찾을 때도 바로 원본과 대 볼 수 있어요."),
    ("표는 표로", "되살린 표를 본문 글에 섞지 않고 CSV나 DB 표로 따로 둬요. 검색에 쓸 때는 행마다 '열 이름: 값'으로 풀어 써요(<a href=\"document-reading.html\">문서 읽기</a> ②)."),
    ("되풀이로 찾기의 한계", "쪽이 한두 장이면 되풀이를 볼 수 없어요. 표지처럼 머리말이 없는 쪽이 있으면 '모든 쪽' 대신 '절반이 넘는 쪽'으로 기준을 낮춰요. 홀수 쪽과 짝수 쪽의 머리말이 다른 책도 이렇게 찾아요."),
]
libs = [("①②", "<code>pymupdf.open</code>, <code>page.get_text(\"words\")</code>, <code>page.get_text(sort=True)</code>", "PDF 열기, 단어와 좌표, 순서 (PyMuPDF)"),
        ("③④", "<code>page.get_text(\"blocks\")</code>, <code>collections.Counter</code>, <code>sorted(key=)</code>", "글 덩어리, 되풀이 세기, 순서 정하기"),
        ("⑤", "<code>page.find_tables()</code>, <code>table.extract()</code>, <code>pd.DataFrame</code>", "표 찾기, 표로 만들기 (PyMuPDF, pandas)")]
K.build(ROOT / "topics" / "backend" / "pdf-layout.html", title="PDF 배치 읽기", h1="PDF 배치 읽기: 읽는 순서와 표 되살리기", track="백엔드", crumb="백엔드 &gt; 데이터 전처리",
        one_line="PDF에는 글자와 <b>위치</b>만 있고 순서와 표는 대개 없어요. 단어의 좌표로 <b>단을 나눠 읽는 순서</b>를 정하고, 높이와 세로 자리로 <b>표의 행과 열</b>을 되살려요.",
        why=why, whole=whole, steps=steps, code_file="examples/pdf_layout/read_layout.py", practice=practice, libs=libs, libs_note="<code>spot</code>, <code>reading_order</code>는 이 파일 안에서 정의한 함수예요.",
        next_rows=[("<a href=\"document-reading.html\">문서 읽기</a>", "여러 형식에서 글 꺼내기, 스캔 PDF의 OCR"), ("<a href=\"excel-report.html\">보고서형 Excel 읽기</a>", "사람이 보기 좋게 꾸민 표를 자료로"),
                   ("<a href=\"chunking.html\">Chunking</a>", "순서를 맞춘 글을 검색할 조각으로")],
        sources=["다루는 범위: 2부 Day03 (2026-12-22) Unstructured Data Processing 중 PDF: Bounding Box, Reading Order와 다단, 반복 머리말과 꼬리말, 좌표 규칙으로 표 추출",
                 "데이터: <code>examples/pdf_layout/data/quake_report.pdf</code>. 내용은 USGS FDSN Event API 응답(퍼블릭 도메인, 2024-01-01~2024-01-08, 규모 4.5 이상)에서 계산했고, 배치는 이 노트용으로 <code>make_report.py</code>가 만들었어요. 2쪽은 일부러 오른쪽 단을 먼저 저장했어요",
                 "결과 값: <code>tools/pages/pdf_layout.py</code>가 코드를 실제로 실행해 만든 <code>topics/backend/pdf-layout-data.js</code>",
                 "공식 문서: <a href=\"https://pymupdf.readthedocs.io/en/latest/recipes-text.html\" target=\"_blank\">PyMuPDF Text 다루기</a>, <a href=\"https://pymupdf.readthedocs.io/en/latest/page.html\" target=\"_blank\">PyMuPDF Page</a>"])
print("ok")
