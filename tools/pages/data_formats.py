"""백엔드 > 데이터 수집 > 데이터 형식 (Day33, 2부 Day01 2026-12-18).
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/pages/data_formats.py
예제 데이터는 tools/make_format_examples.py 가 만든다.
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
EX = ROOT / "examples" / "formats"
FILE = "read_formats.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
wd = S.workdir(EX)


def run(k, patch=None):
    return S.run(code, k, wd, filename=FILE, patch=patch)


ns = run(7)
DATA = EX / "data"
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731

# ---------- 왜 ----------
raw_csv = (DATA / "loans.csv").read_text(encoding="utf-8")
raw_json = (DATA / "loans.json").read_text(encoding="utf-8")
raw_xml = (DATA / "loans.xml").read_text(encoding="utf-8")
plain, loans = ns["plain"], ns["loans"]
p0 = plain.iloc[0]
S.claim(int(p0["member_id"]) == 123 and plain["member_id"].dtype.kind == "i" and plain["isbn"].dtype.kind == "f",
        "설정 없이 읽으면 회원번호 앞의 0이 사라지고 ISBN이 실수가 된다")
outs = {
    "raw_csv": S.box("loans.csv (글자 그대로)", raw_csv.rstrip("\n").split("\n"),
                     ["첫 줄은 열 이름이고, 한 줄이 대출 한 건이에요. 값이 없는 칸은 쉼표 사이가 비어 있어요."]),
    "raw_json": S.box("loans.json (같은 기록, 앞부분)", raw_json.split("\n")[:16] + ["  …"],
                      ["책 정보가 <code>book</code> 안에 한 겹 더 들어 있어요. 세 번째 기록은 ISBN이 없어서 <code>isbn</code> 키 자체가 빠져 있어요."]),
    "raw_xml": S.box("loans.xml (같은 기록, 앞부분)", raw_xml.split("\n")[:9] + ["  …"],
                     ["대출 번호와 회원 번호는 태그의 <b>속성</b>(<code>id=\"…\"</code>)으로, 책 이름은 태그 <b>안의 글자</b>로 들어 있어요. 반납 전인 기록에는 <code>&lt;returned&gt;</code> 태그가 없어요."]),
    "why": S.table("loans.csv를 아무 설정 없이 읽은 첫 행", ["열", "파일에 적힌 글자", "읽힌 값", "자료형"], [
        ["member_id", c("00123"), c(p0["member_id"]), c(plain["member_id"].dtype)],
        ["isbn", c("9788900000017"), c(p0["isbn"]), c(plain["isbn"].dtype)],
        ["borrowed_at", c("2026-12-01"), c(p0["borrowed_at"]), c(plain["borrowed_at"].dtype)],
    ], ["회원 번호 앞의 <code>00</code>이 사라져서 <code>00123</code>과 <code>123</code>이 같은 사람이 됐어요. ISBN은 빈 칸이 하나 섞이자 실수(<code>float64</code>)가 됐고, 날짜는 그냥 글자(<code>object</code>)예요. 오류는 하나도 나지 않았어요."]),
}

# ---------- ① ----------
sn = ns["sniffed"]
S.claim(sn["cover.jpg"][0] == "PNG" and sn["door_sensor.bin"][0].startswith("바이너리"), "① cover.jpg는 PNG, 센서 파일은 바이너리로 판정")
outs["s1"] = S.table("data/ 폴더의 파일을 첫 8바이트로 판정", ["파일", "확장자", "첫 8바이트", "판정"], [
    [c(name), c(Path(name).suffix), c(repr(head)), ("<span class=\"bad\">" + kind + "</span>") if name == "cover.jpg" else kind]
    for name, (kind, head) in sn.items()
], ["PNG 파일은 언제나 <code>\\x89PNG</code>로 시작해요. <code>cover.jpg</code>는 이름만 jpg이고 내용은 PNG예요.",
    "<code>door_sensor.bin</code>은 <code>\\x00</code>, <code>\\x04</code> 같은 제어 문자가 섞여 있어서 글자가 아니에요. 이런 파일은 함께 오는 설명서(<code>door_sensor.json</code>) 없이는 읽을 수 없어요(⑦)."])

# ---------- ② ----------
S.claim(loans["member_id"].iloc[0] == "00123" and str(loans["borrowed_at"].dtype).startswith("datetime64"), "② 설정하면 글자와 날짜로 읽힌다")
outs["s2"] = S.box("② 자료형을 정해서 읽으면", [
    (f"loans.shape → {loans.shape}", 1),
    (f"member_id 첫 값 → {loans['member_id'].iloc[0]!r}  ({loans['member_id'].dtype})", 2, "newf"),
    (f"isbn → {loans['isbn'].tolist()}", 3, "newf"),
    (f"borrowed_at 자료형 → {loans['borrowed_at'].dtype}", 4, "newf"),
    (f"returned_at → {[None if v != v else str(v.date()) for v in loans['returned_at']]}", 5),
    (f"빈 칸 수 → {int(loans.isna().sum().sum())}", 6),
], [f"행 {loans.shape[0]}개(대출 {loans.shape[0]}건), 열 {loans.shape[1]}개예요.", "앞의 0이 그대로 남았어요. 번호처럼 보여도 계산하지 않는 값(회원 번호, 우편번호, ISBN)은 글자로 읽어요.",
    "빈 칸은 <code>NaN</code>(값 없음)으로 남고, 나머지는 13자리 그대로예요.", "날짜 열은 날짜 자료형이 돼서 빼기(대출 기간)와 비교가 바로 돼요.",
    "반납 전인 두 번째 기록은 빈 값이에요. 빈 칸을 0이나 오늘 날짜로 채우는 건 전처리 단계의 결정이라 여기서는 그대로 둬요.",
    "반납일 하나와 ISBN 하나예요. 카탈로그에 함께 적어요."])

# ---------- ③ ----------
flat = ns["flat"]
outs["s3"] = S.box("③ JSON 읽기", [
    (f'doc["loans"][0]["book"]["title"] → {ns["first_title"]!r}', 1),
    (f'[item["book"].get("isbn") for …] → {ns["isbns"]}', 2, "newf"),
    (f"json_normalize 열 → {flat.columns.tolist()}", 3, "newf"),
], ["바깥 객체 → <code>loans</code> 목록 → 첫 기록 → <code>book</code> → <code>title</code> 순서로 내려가요. 이 길(접근 경로)은 파일마다 달라서 원문을 보고 정해요.",
    "세 번째 기록은 <code>isbn</code> 키가 없어요. <code>item[\"book\"][\"isbn\"]</code>이었다면 <code>KeyError</code>로 멈췄을 거예요. <code>.get</code>은 <code>None</code>을 돌려줘요.",
    "안쪽 <code>book</code>이 <code>book.title</code>, <code>book.isbn</code> 열로 펼쳐져서 CSV와 같은 표가 됐어요."])

# ---------- ④ ----------
x1 = ns["xml_rows"][1]
S.claim(isinstance(x1["late_days"], str) and x1["returned_at"] is None, "④ XML 값은 글자이고 없는 태그는 None")
outs["s4"] = S.box("④ XML 두 번째 대출", [])
outs["s4"]["lines"] = [[f"loan_id → {x1['loan_id']!r}", 1], [f"title → {x1['title']!r}", 2], [f"returned_at → {x1['returned_at']!r}", 3], [f"late_days → {x1['late_days']!r}", 4, "bad"]]
outs["s4"]["notes"] = ["<code>&lt;loan id=\"L-0002\"&gt;</code>의 속성은 <code>.get(\"id\")</code>로 읽어요.", "태그 안의 글자는 <code>findtext</code>로 읽어요.",
                       "반납 전이라 태그가 없어서 <code>None</code>이에요.", "숫자처럼 보이지만 글자 <code>'2'</code>예요. XML에는 자료형이 없어서, 숫자로 쓰려면 직접 <code>int()</code>로 바꿔요."]

# ---------- ⑤ ----------
pts = ns["points"]
try:
    run(5, patch=[("lon, lat = f[\"geometry\"]", "lat, lon = f[\"geometry\"]")])
    swapped = "통과"
except AssertionError:
    swapped = "AssertionError"
S.claim(swapped == "AssertionError", "⑤ 순서를 바꿔 읽으면 범위 검사에서 멈춘다")
outs["s5"] = S.table("⑤ 분관 3곳", ["id", "이름", "위도 lat", "경도 lon"], [[p["id"], p["name"], p["lat"], p["lon"]] for p in pts],
                     ["GeoJSON은 좌표를 <b>[경도, 위도]</b> 순서로 적어요(RFC 7946). 지도 앱이나 말로는 보통 위도를 먼저 말해서 자주 뒤바뀌어요.",
                      "위도는 −90~90, 경도는 −180~180이라, 범위 검사 한 줄로 뒤바뀐 걸 바로 잡아요."])
outs["try_swap"] = S.box("⑤의 줄을 lat, lon = … 으로 바꿔 실행하면", [(f"첫 분관: lat = {pts[0]['lon']}, lon = {pts[0]['lat']}", 1, "bad"), (f"결과 → {swapped}", 2)],
                         ["위도 자리에 126.978이 들어가요. 그런 위도는 지구에 없어요.", "범위 검사가 없었다면 지도에서 엉뚱한 바다 위에 점이 찍혔을 거예요."])

# ---------- ⑥ ----------
img, px = ns["image"], ns["pixels"]
fbytes = (DATA / "shelf.png").stat().st_size
S.claim(img.size == (px.shape[1], px.shape[0]) and fbytes < px.nbytes, "⑥ size는 (가로, 세로), shape는 (세로, 가로, 3)이고 파일이 배열보다 작다")
bg = px[10, 20]
outs["s6"] = S.box("⑥ shelf.png를 배열로", [
    (f"image.size → {img.size}", 1), (f"pixels.shape → {px.shape}, dtype {px.dtype}", 2, "newf"),
    (f"pixels[20, 10] → {ns['red_book'].tolist()}", 3, "newf"), (f"파일 {fbytes} 바이트, 배열 {px.nbytes:,} 바이트", 4),
], ["PIL은 (가로, 세로) 순서로 알려 줘요.", "배열은 (세로, 가로, 채널) 순서예요. 같은 그림인데 순서가 반대예요. 값 하나는 0~255 정수(<code>uint8</code>)예요.",
    "세로 20, 가로 10 자리는 빨간 책 위예요(R이 크고 G, B가 작아요).",
    f"PNG는 압축돼 있어서 파일은 {fbytes} 바이트지만, 풀면 {px.shape[0]}×{px.shape[1]}×3 = {px.nbytes:,} 바이트예요. 파일 크기로 그림 크기를 짐작하면 안 돼요."])
outs["try_xy"] = S.box("pixels[10, 20] (세로 10, 가로 20)을 보면", [(f"pixels[10, 20] → {bg.tolist()}", 1)],
                       ["배경색이에요. 가로 10, 세로 20인 줄 알고 <code>[10, 20]</code>을 쓰면 빨간 책이 아니라 엉뚱한 자리를 읽어요."])

# ---------- ⑦ ----------
adu, val, t = ns["adu"], ns["value"], ns["time_s"]
info = ns["info"]
sbytes = (DATA / "door_sensor.bin").stat().st_size
S.claim(sbytes == ns["samples"] * ns["n_ch"] * 2, "⑦ 바이트 수 = 시점 × 채널 × 2")
i_open = int((val[:, 1] > 0).argmax())
outs["s7"] = S.box("⑦ door_sensor.bin 해석", [
    (f"파일 {sbytes} 바이트 ÷ (채널 {ns['n_ch']}개 × 2바이트) → 시점 {ns['samples']}개", 1),
    (f"fs {info['fs_hz']} Hz → 길이 {ns['samples'] / info['fs_hz']:.0f}초", 2),
    (f"adu[{i_open}:{i_open + 3}] → {adu[i_open:i_open + 3].tolist()}", 3, "newf"),
    (f"value[{i_open}:{i_open + 3}] → {val[i_open:i_open + 3].round(3).tolist()}  (시각 {t[i_open]:.2f}~{t[i_open + 2]:.2f}초)", 4, "newf"),
], [f"<code>int16</code> 하나가 2바이트예요. 채널이 번갈아 저장돼 있어서 <code>reshape({ns['samples']}, {ns['n_ch']})</code>로 시점마다 한 줄로 만들어요.",
    "1초에 몇 번 쟀는지(fs)가 있어야 시점 번호를 초로 바꿀 수 있어요.",
    f"파일에 저장된 정수(ADU)예요. 아무 움직임이 없을 때가 {info['baseline_adu']}이에요.",
    f"(저장 값 − {info['baseline_adu']}) ÷ {info['gain_adu_per_unit']}로 바꾼 진동(g)과 기울기예요. 문이 열리기 시작한 {t[i_open]:.2f}초부터 값이 생겨요. 바이트만으로는 이 숫자들을 만들 수 없어서, 신호 파일은 해석 정보와 늘 함께 보관해요."])

cat = ns["catalog"]
outs["final"] = S.table("카탈로그 (모든 단계를 실행한 뒤)", ["파일", "형식", "읽은 도구", "모양", "빈 값"],
                        [[c(r["file"]), r["format"], c(r["reader"]), c(r["shape"]), r["missing"]] for r in cat],
                        ["파일마다 무엇으로 읽었고 어떤 모양이 나왔는지 한 줄씩 남겼어요. 다음 사람이 같은 파일을 같은 방법으로 다시 읽을 수 있어요."])

flow = [[1, "첫 바이트", "형식 확인", "확장자 대신"], [2, "CSV", "정형", "자료형 정하기"], [3, "JSON", "반정형", "접근 경로"], [4, "XML", "반정형", "속성과 글자"],
        [5, "GeoJSON", "위치", "[경도, 위도]"], [6, "PNG", "이미지", "[y, x, 채널]"], [7, "신호", "바이너리", "해석 정보 필요"]]
env = ", ".join([f"Python {sys.version.split()[0]}"] + [f"{p} {version(p)}" for p in ("pandas", "numpy", "pillow")])
S.save(ROOT / "topics" / "backend" / "data-formats-data.js", {"code": code, "names": names, "range": [1, 7], "outs": outs, "flow": flow, "env": env})

why = f"""<p>데이터를 모으면 형식이 제각각이에요. 같은 대출 기록 3건이 세 가지 파일로 왔다고 해 볼게요.</p>
{K.out("raw_csv")}{K.out("raw_json")}{K.out("raw_xml")}
<p>내용은 같지만 구조가 달라요. 그래서 형식마다 읽는 도구(Reader, Parser)가 다르고, 맞는 도구로 읽어도 <b>설정을 안 하면 값이 조용히 바뀌어요.</b> CSV를 그냥 읽어 보면:</p>
{K.out("why")}
<p>형식은 구조로 크게 나눠요.</p>
{K.table(["구분", "뜻", "예", "읽는 결과"], [
    ["정형 (Structured)", "모든 행이 같은 열을 가진 표", "CSV, Excel 표", "표 (<code>DataFrame</code>)"],
    ["반정형 (Semi-structured)", "키나 태그로 구조를 적지만, 기록마다 모양이 조금씩 달라도 되는 것", "JSON, XML, HTML, GeoJSON", "사전과 목록 (<code>dict</code>, <code>list</code>)"],
    ["비정형 (Unstructured)", "정해진 칸이 없는 것", "이미지, 소리, 영상, PDF 본문", "숫자 배열 (<code>ndarray</code>)이나 글"],
])}
<p>어느 쪽이든 순서는 같아요. <b>파일의 바이트 → 맞는 도구로 해석 → Python 자료구조 → 모양과 값 확인</b>. 이 쪽은 형식 일곱 가지를 이 순서로 열어 보고, 무엇으로 어떻게 읽었는지 카탈로그에 한 줄씩 남겨요.</p>"""
whole = f"""<p>파일마다 확인할 것이 달라요. 상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""

steps = [
    K.step(1, names[1], "파일 맨 앞 몇 바이트로 진짜 형식을 알아봐요.",K.idea("파일 이름 끝의 <code>.csv</code>, <code>.png</code>는 이름표일 뿐이라 틀릴 수 있어요. 진짜 형식은 파일 안에 적혀 있어요.", "많은 형식이 맨 앞 몇 바이트에 자기 표시(<b>매직 넘버</b>)를 넣어 둬요. PNG는 늘 같은 8바이트로 시작하고, ZIP은 <code>PK</code>로 시작해요. 그걸 보면 이름과 상관없이 형식을 알 수 있어요.")
           + 
           "<p>확장자는 사람이 붙인 이름이라 틀릴 수 있어요. 반면 많은 형식은 파일 맨 앞에 정해진 바이트(<b>매직 넘버</b>, magic number)를 둬요. PNG는 <code>\\x89PNG</code>, PDF는 <code>%PDF</code>, ZIP은 <code>PK</code>로 시작해요. Excel(<code>.xlsx</code>)과 Word(<code>.docx</code>)는 사실 XML 파일 여러 개를 묶은 ZIP이라 <code>PK</code>로 시작해요.</p>"
           + K.result("s1")
           + K.code_table([("path.read_bytes()[:8]", "파일을 바이트로 읽어 앞 8개만"), ("head.startswith(sig)", "그 바이트로 시작하는지"),
                           ("b >= 0x20 or b in b\"\\t\\r\\n\"", "글자 파일에는 탭, 줄바꿈 말고는 32보다 작은 제어 문자가 없어요")]), "s1"),
    K.step(2, names[2], "CSV를 표로 읽되, 열마다 자료형을 정해 줘요.",K.idea("<b>CSV</b>는 쉼표로 칸을 나눈 글이에요. 모든 값이 글자로 적혀 있어서, 읽는 쪽이 \"이 열은 숫자\", \"이 열은 날짜\"라고 정해 줘야 해요.", "정하지 않으면 도구가 추측해요. 회원 번호 <code>00123</code>이 숫자 123이 되는 것처럼 추측이 틀리면 값이 조용히 바뀌어요. 그래서 열마다 자료형을 직접 알려 줘요.")
           + 
           "<p>CSV(Comma-Separated Values)는 쉼표로 칸을 나눈 글자 파일이에요. 자료형 정보가 없어서, pandas는 열마다 값을 보고 자료형을 <b>추측</b>해요. 그 추측이 위 \"왜\"의 문제를 만들어요.</p>"
           + K.result("s2")
           + K.code_table([("dtype={\"member_id\": str, \"isbn\": str}", "이 두 열은 추측하지 말고 글자로"), ("parse_dates=[…]", "이 열들은 날짜로"), ("loans.isna().sum().sum()", "빈 칸 수. 열마다 센 뒤 다시 합해요")]), "s2"),
    K.step(3, names[3], "JSON을 사전과 목록으로 읽고, 안쪽 값까지 내려가요.",K.idea("<b>JSON</b>은 이름표 붙은 값(dict)과 순서 있는 목록(list)을 마음대로 겹쳐 담는 형식이에요. 그래서 표가 아니라 상자 안의 상자 모양이 돼요.", "원하는 값까지 키와 번호로 한 칸씩 내려가요. 상자 지도를 먼저 그려 두면(어떤 키 아래 무엇이 있나) 길을 잃지 않아요.")
           + 
           "<p>JSON(JavaScript Object Notation)은 <code>{키: 값}</code>(객체)과 <code>[…]</code>(배열)를 겹겹이 넣을 수 있어요. 그래서 원하는 값까지 가는 <b>접근 경로</b>가 형식이 아니라 파일마다 정해져요. 같은 JSON이라도 API마다 경로가 달라요(<a href=\"api-collection.html\">API로 수집하기</a>).</p>"
           + K.result("s3")
           + K.code_table([("json.loads(text)", "JSON 글자를 Python의 dict, list로"), ("item[\"book\"].get(\"isbn\")", "키가 없으면 오류 대신 None"),
                           ("pd.json_normalize(records)", "중첩된 객체를 점으로 이은 열 이름으로 펼쳐 표로")]), "s3"),
    K.step(4, names[4], "XML에서 태그, 속성, 글자를 꺼내요.",K.idea("<b>XML</b>도 상자 안의 상자예요. 다만 <code>&lt;이름&gt;...&lt;/이름&gt;</code> 태그로 감싸요. HTML과 생김새가 비슷해요.", "값이 들어갈 자리가 두 곳이에요. 태그 사이의 글자와, 태그 안에 적는 속성(<code>&lt;item id=\"3\"&gt;</code>의 id)이요. 꺼낼 때 둘을 구분해야 해요.")
           + 
           "<p>XML(eXtensible Markup Language)은 <code>&lt;태그&gt;글자&lt;/태그&gt;</code>를 겹쳐 쓰는 형식이에요. 값은 태그 안의 글자나 태그의 속성(<code>id=\"…\"</code>)에 들어가요. HTML도 같은 모양이에요(<a href=\"web-collection.html\">웹 수집</a>).</p>"
           + K.result("s4")
           + K.code_table([("ET.parse(path).getroot()", "파일을 읽어 맨 바깥 태그(<code>&lt;loans&gt;</code>)부터"), ("root.findall(\"loan\")", "바로 아래의 <code>&lt;loan&gt;</code> 태그 전부"),
                           ("loan.get(\"id\")", "속성 값"), ("loan.findtext(\"book\")", "아래 태그 안의 글자. 태그가 없으면 None")]), "s4"),
    K.step(5, names[5], "위치 데이터의 좌표를 [경도, 위도] 순서로 읽어요.",K.idea("위치는 숫자 두 개로 적어요. 그런데 어느 쪽을 먼저 쓰는지가 형식마다 달라요. 지도 앱은 보통 위도부터 말하는데, <b>GeoJSON</b>은 [경도, 위도] 순서예요.", "순서를 바꿔 읽으면 숫자는 멀쩡해 보여도 점이 엉뚱한 곳에 찍혀요. 위도는 -90에서 90 사이여야 하니, 범위를 확인하면 뒤바뀐 걸 일부 잡을 수 있어요.")
           + 
           "<p>GeoJSON은 위치와 모양을 담는 JSON 규격이에요(RFC 7946). 여러 개(<code>FeatureCollection</code>) 안에 하나하나(<code>Feature</code>)가 있고, 하나는 속성(<code>properties</code>)과 모양(<code>geometry</code>)을 가져요. 모양은 점(<code>Point</code>), 선(<code>LineString</code>), 면(<code>Polygon</code>)이에요.</p>"
           + K.result("s5")
           + K.code_table([("f[\"geometry\"][\"coordinates\"]", "점 하나의 좌표 [경도, 위도]"), ("assert -90 <= lat <= 90", "위도가 가능한 범위인지. 아니면 멈춰요")])
           + K.try_("⑤의 순서를 거꾸로 읽으면?", "try_swap"), "s5"),
    K.step(6, names[6], "PNG를 디코딩해 픽셀 숫자 배열로 바꿔요.",K.idea("이미지 파일은 사진이 아니라 압축된 숫자예요. 화면에 그리려면 풀어서(<b>디코딩</b>) 칸마다 색 숫자로 바꿔야 해요.", "풀고 나면 \"세로 × 가로 × 색 채널\" 크기의 숫자 표가 돼요. 모델이 이미지를 다룰 때 받는 것도 바로 이 표예요.")
           + 
           "<p>이미지 파일은 압축된 바이트예요. 열어서 풀면(디코딩) 칸(픽셀)마다 빨강, 초록, 파랑(RGB, 채널) 세 숫자가 있는 배열이 돼요. 모델은 이 배열을 입력으로 받아요(<a href=\"../model/opencv-preprocessing.html\">OpenCV 전처리</a>).</p>"
           + K.result("s6")
           + K.code_table([("Image.open(path).convert(\"RGB\")", "열고, 채널을 RGB 셋으로 맞춰요(흑백이나 투명도 채널이 있는 파일도 같은 모양으로)"),
                           ("np.asarray(image)", "숫자 배열로"), ("pixels[20, 10]", "<b>[세로, 가로]</b> 순서")])
           + K.try_("가로와 세로를 바꿔 pixels[10, 20]을 읽으면?", "try_xy"), "s6"),
    K.step(7, names[7], "바이너리 신호를 해석 정보와 함께 읽어 시간과 물리 단위로 바꿔요.",K.idea("센서 기록 같은 바이너리 파일은 숫자가 빽빽하게 이어진 바이트일 뿐이에요. 몇 바이트가 숫자 하나인지, 어떤 단위인지는 파일만 봐서는 몰라요.", "그래서 해석 정보(몇 비트 정수인지, 몇 초마다 찍었는지, 몇을 곱해야 실제 단위가 되는지)를 함께 받아야 해요. 그걸로 바이트를 시간과 물리 단위의 값으로 바꿔요.")
           + 
           "<p>센서, 심전도(ECG), 뇌파(EEG) 같은 <b>신호</b>는 같은 간격으로 잰 숫자의 줄이에요. 크기를 줄이려고 정수를 그대로 바이트로 저장하고, 해석에 필요한 정보(자료형, 채널 이름, 1초에 몇 번 쟀는지, 정수를 실제 값으로 바꾸는 식)는 따로 적어 둬요. 의료 신호 형식 WFDB도 <code>.dat</code>(숫자)와 <code>.hea</code>(해석 정보)로 나뉘어요.</p>"
           + K.out("sensor_info")
           + K.result("s7")
           + K.code_table([("np.fromfile(path, dtype=\"<i2\")", "<code>&lt;</code>는 작은 쪽 바이트 먼저(little-endian), <code>i2</code>는 2바이트 정수"),
                           ("raw.reshape(samples, n_ch)", "번갈아 저장된 채널을 시점마다 한 줄로"), ("(adu - baseline) / gain", "저장 값을 물리 단위로")]), "s7"),
]
outs["sensor_info"] = S.box("door_sensor.json (해석 정보)", (DATA / "door_sensor.json").read_text(encoding="utf-8").rstrip("\n").split("\n"),
                            [f"이 파일이 없으면 <code>.bin</code>의 {sbytes}바이트가 몇 채널인지, 몇 초인지, 무슨 단위인지 알 수 없어요."])
S.save(ROOT / "topics" / "backend" / "data-formats-data.js", {"code": code, "names": names, "range": [1, 7], "outs": outs, "flow": flow, "env": env})

practice = [
    ("Excel (<code>.xlsx</code>)", "<code>pd.read_excel(path, sheet_name=\"시트 이름\")</code>로 시트를 골라 읽어요(openpyxl 필요). 한 파일에 데이터 시트와 설명 시트(인용 안내 등)가 함께 있는 경우가 많아서, 시트 이름을 먼저 확인해요(<code>pd.ExcelFile(path).sheet_names</code>). 병합된 칸과 서식은 값으로 오지 않아요."),
    ("의료 영상 (DICOM)", "DICOM 파일 하나에 촬영 정보(태그: 장비, 픽셀 간격, 환자 정보)와 픽셀 배열이 함께 들어 있어요. <code>pydicom.dcmread(path)</code>로 열고 <code>ds.pixel_array</code>로 픽셀을 읽어요. 화면 밝기(window)를 바꿔도 저장된 값은 그대로예요. 환자 식별 정보는 출력하거나 저장하지 않아요."),
    ("영상 (MP4)", "영상은 그림(프레임)의 줄이에요. <code>cv2.VideoCapture</code>로 프레임을 하나씩 읽고, 프레임 번호 ÷ 초당 프레임 수(fps)로 시각을 구해요."),
    ("인코딩", "한국어 CSV는 UTF-8이 아니라 CP949로 저장된 경우가 있어요. 깨지면 <code>encoding=\"cp949\"</code>를 시도하고, 무엇으로 읽었는지 카탈로그에 적어요(<a href=\"document-reading.html\">문서 읽기</a>)."),
    ("큰 파일", "CSV는 <code>chunksize=</code>로 나눠 읽고, JSON은 한 줄에 기록 하나인 JSON Lines(<code>.jsonl</code>)로 받으면 한 줄씩 읽을 수 있어요."),
    ("원본 보존", "읽으면서 고친 값(자료형, 빈 칸)은 새 파일로 저장하고 원본 파일은 건드리지 않아요. 어떻게 읽었는지는 카탈로그에 남겨요(<a href=\"collection-pipeline.html\">수집 파이프라인</a>)."),
]
libs = [("①", "<code>Path.read_bytes()</code>, <code>bytes.startswith()</code>", "앞 바이트 읽기 (표준 라이브러리)"),
        ("②", "<code>pd.read_csv(path, dtype=, parse_dates=)</code>, <code>DataFrame.isna()</code>", "CSV를 표로 (pandas)"),
        ("③⑤", "<code>json.loads()</code>, <code>dict.get()</code>, <code>pd.json_normalize()</code>", "JSON 읽기, 중첩 펼치기"),
        ("④", "<code>ET.parse()</code>, <code>Element.findall()</code>, <code>Element.get()</code>, <code>Element.findtext()</code>", "XML 읽기 (xml.etree.ElementTree)"),
        ("⑥", "<code>Image.open().convert(\"RGB\")</code>, <code>np.asarray()</code>", "이미지를 배열로 (Pillow, NumPy)"),
        ("⑦", "<code>np.fromfile(path, dtype=)</code>, <code>ndarray.reshape()</code>", "바이너리 숫자 읽기 (NumPy)")]
K.build(ROOT / "topics" / "backend" / "data-formats.html", title="데이터 형식", h1="데이터 형식: 파일을 열어 구조 확인하기", track="백엔드",
        crumb="백엔드 &gt; 데이터 수집",
        one_line="데이터 파일은 형식마다 <b>구조와 읽는 도구</b>가 달라요. 확장자가 아니라 내용으로 형식을 확인하고, 맞는 도구로 읽은 뒤 <b>모양과 값이 원본과 같은지</b> 확인해요.",
        why=why, whole=whole, steps=steps, code_file="examples/formats/read_formats.py", practice=practice, libs=libs,
        libs_note="<code>sniff</code>는 이 파일 안에서 정의한 함수예요.",
        next_rows=[("<a href=\"api-collection.html\">API로 수집하기</a>", "JSON 응답을 받아 표로 만들기"), ("<a href=\"web-collection.html\">웹 수집</a>", "HTML에서 값 꺼내기"),
                   ("<a href=\"document-reading.html\">문서 읽기</a>", "PDF, HTML, 스캔 문서에서 본문만 꺼내기")],
        sources=["다루는 범위: 2부 Day01 (2026-12-18) Data Acquisition &amp; Collection 중 데이터 형식(정형, 반정형, 비정형, 복합), CSV, JSON, XML, GeoJSON, 이미지 픽셀, 신호, DICOM, Excel",
                 "데이터: <code>examples/formats/data/</code> (이 노트용으로 만든 가상의 가람 도서관 자료, <code>tools/make_format_examples.py</code>)",
                 "결과 값: <code>tools/pages/data_formats.py</code>가 코드를 단계별로 실제 실행해 만든 <code>topics/backend/data-formats-data.js</code>",
                 "공식 문서: <a href=\"https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html\" target=\"_blank\">pandas.read_csv</a>, <a href=\"https://docs.python.org/3/library/xml.etree.elementtree.html\" target=\"_blank\">xml.etree.ElementTree</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc7946\" target=\"_blank\">GeoJSON RFC 7946</a>, <a href=\"https://pillow.readthedocs.io/en/stable/reference/Image.html\" target=\"_blank\">Pillow Image</a>, <a href=\"https://numpy.org/doc/stable/reference/generated/numpy.fromfile.html\" target=\"_blank\">numpy.fromfile</a>, <a href=\"https://pydicom.github.io/pydicom/stable/\" target=\"_blank\">pydicom</a>"])
print("ok")
