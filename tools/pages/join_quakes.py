"""백엔드 > 데이터 전처리 > 표 잇고 요약하기 (2부 Day02 2026-12-21).
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/pages/join_quakes.py   (몇 초)
핵심 질문: 따로 받은 표를 하나로 합쳐 요약하려면? 합쳤는데 행이 왜 늘었지? (STYLE.md 4.1: Mapping 정의서, 결과 보고서는 🛠️로)
데이터: examples/join/data/ (USGS 응답 네 쪽 복사본, USGS 문서의 규모 종류 표). 출처는 examples/join/source.md.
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
EX = ROOT / "examples" / "join"
FILE = "join_quakes.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
wd = S.workdir(EX)
ns = S.run(code, 5, wd, filename=FILE)
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731

pages, quakes, types, named = ns["pages"], ns["quakes"], ns["types"], ns["named"]
outs = {}

# ---------- 왜 ----------
S.claim(len(pages) == 4 and len(types) == 8 and set(quakes["magType"]) <= set(types["magType"]), "왜: 네 쪽, 코드 표 8줄, 모든 종류가 표에 있다")
outs["why"] = S.table("받은 것 두 가지", ["", "모양", "한 행", "예"], [
    [f"지진 응답 {len(pages)}쪽 (<code>data/usgs_pages/</code>)", " + ".join(f"{len(p)}" for p in pages) + f" = {sum(len(p) for p in pages)}건, 쪽마다 따로", "지진 하나",
     f"<code>magType</code>={c(quakes.loc[0, 'magType'])}, <code>mag</code>={quakes.loc[0, 'mag']}, <code>place</code>에서 뽑은 지역={c(quakes.loc[0, 'region'])}"],
    [f"규모 종류 표 (<code>mag_types.csv</code>)", f"{len(types)}줄", "규모 종류 하나", f"{c(types.loc[0, 'magType'])} → {escape(types.loc[0, 'name'])}, {escape(types.loc[0, 'mag_range'])}"],
], ["지진 응답은 <a href=\"api-collection.html\">API로 수집하기</a>에서 50건씩 나눠 받은 것과 같은 응답이에요. 쪽마다 파일이 하나씩이에요.",
    "<code>magType</code>은 그 규모를 어떤 방법으로 쟀는지 알려 주는 코드예요. 응답에는 <code>mb</code>, <code>mww</code> 같은 짧은 코드만 있어서, 뜻은 USGS 문서의 표를 옮긴 코드 표에서 찾아야 해요."])

# ---------- ① ----------
stacked, flat = ns["stacked"], ns["flat"]
S.claim(not stacked.index.is_unique and len(stacked.loc[0]) == 4 and flat.index.is_unique and quakes["id"].is_unique, "① ignore_index 없이 이으면 0번 행이 4개")
outs["s1"] = S.box("① 이은 결과", [
    (f"[len(p) for p in pages] → {[len(p) for p in pages]}", 1),
    (f"len(stacked) → {len(stacked)},  len(stacked.loc[0]) → {len(stacked.loc[0])}", 2, "bad"),
    (f"len(flat) → {len(flat)},  flat.index → 0 … {flat.index.max()}", 3),
    (f"quakes['id'].is_unique → {quakes['id'].is_unique}", 4),
    (f"quakes.iloc[0] → {{'time': '{quakes.loc[0, 'time']:%Y-%m-%d %H:%M} UTC', 'mag': {quakes.loc[0, 'mag']}, 'magType': '{quakes.loc[0, 'magType']}', 'region': '{quakes.loc[0, 'region']}'}}", 5),
], ["쪽마다 표 하나씩, 네 개예요.",
    f"그냥 이으면 행 번호가 쪽마다 0부터라 0번 행이 {len(stacked.loc[0])}개예요. <code>stacked.loc[0]</code>이 한 행이 아니라 표를 돌려줘요. 나중에 행 번호로 다른 표와 맞추면 엉뚱한 행끼리 붙어요.",
    "<code>ignore_index=True</code>로 이으면 행 번호를 0부터 새로 매겨요.",
    f"지진 <code>id</code>가 {len(quakes)}개 모두 달라요. 쪽끼리 겹친 지진이 없어요.",
    "필요한 열만 골라 표를 만들었어요. 이 표가 다음 단계의 왼쪽 표예요."])

# ---------- ② ----------
S.claim(len(named) == len(quakes) and named["name"].notna().all(), "② 행 수 그대로, 모두 이름이 붙음")
show = named.drop_duplicates("magType")[["id", "mag", "magType", "name", "mag_range"]]
outs["s2"] = S.table(f"② 붙인 결과 (named, {len(named)}행): 규모 종류마다 한 행씩", ["id", "mag", "magType", "name (붙은 열)", "mag_range (붙은 열)"],
                     [[c(r.id), r.mag, c(r.magType), f"<span class=\"newf\">{escape(r.name)}</span>", f"<span class=\"newf\">{escape(r.mag_range)}</span>"] for r in show.itertuples()],
                     [f"왼쪽 표의 행마다 <code>magType</code>이 같은 코드 표의 줄을 찾아 열을 옆에 붙였어요. 행 수는 {len(quakes)}에서 {len(named)}로 그대로예요.",
                      "코드 표에는 <code>magType</code>마다 한 줄씩만 있어서, 지진 하나에 붙을 줄이 하나뿐이에요. <code>validate=\"many_to_one\"</code>이 이걸 확인했어요(④)."])

# ---------- ③ ----------
sizes, where, unused = ns["sizes"], ns["where"], ns["unused"]
S.claim(sizes["inner"] == sizes["left"] == len(quakes) and sizes["right"] == sizes["outer"] == len(quakes) + len(unused) and int(where["left_only"]) == 0, "③ inner=left=178, right=outer=182")
outs["s3"] = S.table("③ 네 가지 how로 붙인 행 수", ["how", "남기는 행", "행 수"], [
    ["<code>inner</code>", "양쪽에 다 있는 키만", sizes["inner"]],
    ["<code>left</code>", "왼쪽(지진) 행은 모두", sizes["left"]],
    ["<code>right</code>", "오른쪽(코드 표) 줄은 모두", sizes["right"]],
    ["<code>outer</code>", "어느 한쪽에라도 있으면", sizes["outer"]],
], [f"<code>indicator=True</code>로 붙이면 <code>_merge</code> 열이 어느 쪽에서 왔는지 알려 줘요: 양쪽 {int(where['both'])}행, 오른쪽에만 {int(where['right_only'])}행, 왼쪽에만 {int(where['left_only'])}행.",
    f"오른쪽에만 있는 {len(unused)}줄은 이번 주에 쓰이지 않은 규모 종류 {', '.join(c(u) for u in unused)}예요. 규모 4.5 이상만 받아서, 작은 지진에 쓰는 <code>ml</code>, <code>md</code>는 없어요.",
    "지진에는 모두 맞는 줄이 있어서 <code>inner</code>와 <code>left</code>가 같아요. 왼쪽에 짝 없는 행이 있으면 둘이 달라져요."])
t2 = types[types["magType"] != "mwb"]
inner2 = len(quakes.merge(t2, on="magType", how="inner"))
left2 = quakes.merge(t2, on="magType", how="left")
S.claim(inner2 == len(quakes) - 1 and int(left2["name"].isna().sum()) == 1, "③ mwb를 빼면 inner는 177, left는 빈 이름 1")
outs["try_missing"] = S.table("코드 표에서 mwb 줄을 지우고 다시 붙이면", ["how", "행 수", "이름이 빈 행"], [
    ["<code>inner</code>", f"<span class=\"bad\">{inner2}</span>", 0], ["<code>left</code>", len(left2), f"<span class=\"bad\">{int(left2['name'].isna().sum())}</span>"]],
    ["<code>inner</code>는 짝이 없는 지진(규모 5.5, <code>mwb</code>)을 소리 없이 뺐어요. 행이 하나 줄어든 걸 알아채지 못하면 그 지진은 요약에서 사라져요.",
     "<code>left</code>는 지진을 남기고 붙일 열을 <code>NaN</code>으로 채워요. 코드 표에 빠진 코드가 있는지 찾으려면 <code>left</code>로 붙이고 빈 칸을 세요."])

# ---------- ④ ----------
grown, error, dedup, edited = ns["grown"], ns["error"], ns["dedup"], ns["edited"]
n_mww = int((quakes["magType"] == "mww").sum())
S.claim(len(grown) == len(quakes) + n_mww and error is not None and len(dedup) == len(types), "④ mww가 두 줄이면 mww 지진 수만큼 늘고, validate가 막는다")
outs["s4"] = S.box("④ 같은 키가 두 줄인 코드 표로 붙이면", [
    (f"(edited['magType'] == 'mww').sum() → {int((edited['magType'] == 'mww').sum())}", 1),
    (f"len(grown) → {len(grown)}  (지진은 {len(quakes)}개)", 2, "bad"),
    (f"error → '{error}'", 3),
    (f"len(dedup) → {len(dedup)}", 4),
], ["코드 표에 설명을 고친 <code>mww</code> 줄을 덧붙였더니 <code>mww</code>가 두 줄이 됐어요.",
    f"<code>mww</code> 지진 {n_mww}개가 짝을 두 개씩 찾아 두 행이 됐어요. {len(quakes)} + {n_mww} = {len(grown)}행이에요. 이 표로 지진 수를 세면 {len(grown)}개, 평균 규모도 <code>mww</code> 쪽(큰 지진)으로 쏠려요.",
    "<code>validate=\"many_to_one\"</code>은 오른쪽 키가 한 줄씩인지 확인하고, 아니면 붙이지 않고 <code>MergeError</code>를 내요.",
    "같은 코드는 마지막(고친) 줄만 남기면 다시 한 줄씩이에요."])

# ---------- ⑤ ----------
by_type, per_day, japan = ns["by_type"], ns["per_day"], ns["japan"]
S.claim(by_type.index[0] == "mb" and by_type.loc["mb", "max_mag"] < by_type.loc["mww", "max_mag"] and by_type.loc["mwr", "max_mag"] < 5, "⑤ mb가 가장 많고, 큰 지진은 mww, mwr은 5 아래")
outs["s5"] = S.table("⑤ 규모 종류별로 묶으면 (by_type)", ["magType", "name", "quakes", "min_mag", "max_mag"],
                     [[c(i), escape(r["name"]), int(r.quakes), r.min_mag, r.max_mag] for i, r in by_type.iterrows()],
                     [f"{int(by_type.loc['mb', 'quakes'])}건이 <code>mb</code>예요. 가장 큰 지진({by_type['max_mag'].max()})은 <code>mww</code>로 쟀어요. <code>mb</code>는 6.5 근처에서 더 커지지 않아서, 큰 지진은 모멘트 규모로 다시 재요.",
                      f"<code>mwr</code>은 {by_type.loc['mwr', 'min_mag']}~{by_type.loc['mwr', 'max_mag']}로 모두 5.0 아래예요. 코드 표의 설명(5.0 아래에서 대표 규모)과 맞아요. 코드 표를 붙여야 이런 확인을 할 수 있어요."])
d1 = per_day.index[0]
S.claim(per_day.loc[d1, "UTC 날짜"] != per_day.loc[d1, "일본 날짜"] and per_day["UTC 날짜"].sum() == per_day["일본 날짜"].sum() == len(japan), "⑤ 날짜 기준에 따라 하루 건수가 다르고 합은 같다")
outs["s5day"] = S.table(f"⑤ 일본 지진 {len(japan)}건을 날짜별로 세면 (per_day)", ["날짜", "UTC 날짜로 세면", "일본 날짜로 세면"],
                        [[f"{i:%m-%d}", int(r["UTC 날짜"]), int(r["일본 날짜"])] for i, r in per_day.iterrows()],
                        [f"같은 지진인데 날짜를 어느 시각으로 정하느냐에 따라 하루 건수가 달라요. 1월 1일이 UTC로는 {per_day.loc[d1, 'UTC 날짜']}건, 일본 시각으로는 {per_day.loc[d1, '일본 날짜']}건이에요. 일본 시각 1월 2일 0시~9시는 UTC로 아직 1월 1일이에요.",
                         f"합은 둘 다 {len(japan)}건이에요. 어느 쪽이 맞는 게 아니라, 무엇을 알고 싶은지에 따라 골라요. 현지 사람에게 '그날 몇 번 흔들렸나'는 일본 날짜예요."])

flow = [[1, "잇기", "concat", "ignore_index"], [2, "붙이기", "merge", "how=\"left\""], [3, "방식 비교", "inner, left, outer", "indicator"],
        [4, "행 증가", "같은 키 두 줄", "validate"], [5, "요약", "groupby, agg", "날짜는 어느 시각?"]]
outs["final"] = S.table("모든 단계를 실행한 뒤", ["단계", "결과"], [
    ["① 잇기", f"{len(pages)}쪽 → {len(quakes)}행, <code>id</code> 겹침 없음"],
    ["② 붙이기", f"{len(named)}행 그대로, 규모 종류 이름과 범위 붙음"],
    ["③ 방식", f"inner {sizes['inner']}, left {sizes['left']}, right {sizes['right']}, outer {sizes['outer']}"],
    ["④ 행 증가", f"같은 키 두 줄이면 {len(grown)}행, <code>validate</code>가 막음"],
    ["⑤ 요약", ", ".join(f"{i} {int(r.quakes)}건" for i, r in by_type.iterrows())],
])
env = ", ".join([f"Python {sys.version.split()[0]}", f"pandas {version('pandas')}"])
S.save(ROOT / "topics" / "backend" / "join-tables-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": env})

why = f"""<p>필요한 데이터가 한 표에 다 있는 경우는 드물어요. 여러 번에 나눠 받은 응답은 위아래로 <b>이어야</b> 하고, 코드만 있는 표에는 뜻을 적은 다른 표를 옆에 <b>붙여야</b> 하고, 다 합친 뒤에는 무리별로 <b>묶어서</b> 요약해요. 이때 행 수가 몰래 늘거나 줄면 요약이 틀어져요.</p>
<p>이 쪽의 예제는 <b>2024년 1월 첫 주(1일~7일)에 난 규모 4.5 이상 지진</b>이에요. 미국 지질조사국(USGS) 지진 API에서 받은 실제 응답이고, 두 가지를 받았어요.</p>
{K.out("why")}
<p>하고 싶은 일은 <b>네 쪽을 한 표로 잇고, 규모 종류의 뜻을 붙이고, 종류별, 날짜별로 몇 번 났는지 요약하는 것</b>이에요. 붙이는 방식에 따라 행 수가 어떻게 달라지는지, 행이 왜 늘어나는지도 실제로 확인해요.</p>"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], f"쪽마다 받은 응답을 표로 펼쳐 위아래로 이어요. 행 번호를 새로 매기지 않으면 0번 행이 {len(stacked.loc[0])}개가 돼요.",
           K.idea("<b>Concat</b>은 표를 위아래(또는 옆으로) 그대로 이어 붙여요. 열 이름이 같은 표 여러 개를 하나로 쌓을 때 써요. 같은 모양의 쪽 네 개를 한 묶음으로 만드는 일이에요.",
                  "pandas 표에는 행마다 이름표(<b>index</b>)가 있어요. 쪽마다 따로 만든 표는 이름표가 모두 0부터라, 그대로 쌓으면 0번이 쪽 수만큼 생겨요. 쌓을 때 이름표를 새로 매기라고 알려 줘요.")
           + K.result("s1")
           + K.code_table([("pd.concat(pages, ignore_index=True)", "표 목록을 위아래로 잇고, 행 이름표를 0부터 새로"),
                           ("stacked.loc[0]", "이름표가 0인 행 (이름표가 겹치면 그 행들이 모두 나와요)"),
                           (".str.replace(r\" (Earthquake|region)$\", \"\", regex=True)", "끝에 붙은 \" Earthquake\", \" region\"을 지워 같은 지역을 한 이름으로 (<a href=\"api-collection.html\">API로 수집하기</a> ④)")])
           + "<p>중첩된 JSON을 펼치는 <code>pd.json_normalize</code>와 밀리초를 시각으로 바꾸는 <code>pd.to_datetime(unit=\"ms\")</code>는 <a href=\"api-collection.html\">API로 수집하기</a> ④에서 자세히 다뤄요.</p>"),
    K.step(2, names[2], f"<code>magType</code>을 열쇠로 코드 표를 옆에 붙여요. 지진마다 짝이 한 줄씩이라 행 수가 {len(named)}로 그대로예요.",
           K.idea("<b>Merge</b>는 두 표에 같이 있는 열(<b>키</b>, key)의 값이 같은 행끼리 옆으로 붙여요. 엑셀의 VLOOKUP, SQL의 JOIN과 같은 일이에요.",
                  "지진 표는 행이 많고 같은 코드가 여러 번 나오고(<code>mb</code>가 100번 넘게), 코드 표는 코드마다 한 줄이에요. 이런 관계를 <b>다대일</b>(many-to-one)이라고 해요. 다대일이면 붙여도 왼쪽 행 수가 그대로예요.")
           + K.result("s2")
           + K.code_table([("quakes.merge(types, on=\"magType\", how=\"left\")", "<code>magType</code>이 같은 줄을 찾아 열을 붙여요. <code>how</code>는 짝이 없을 때 어느 행을 남길지(③)"),
                           ("validate=\"many_to_one\"", "오른쪽 키가 한 줄씩인지 확인하고, 아니면 <code>MergeError</code>")])
           + "<p>키 열 이름이 양쪽에서 다르면 <code>left_on=\"magType\", right_on=\"code\"</code>처럼 따로 알려 줘요. 키가 아닌 열 이름이 겹치면 <code>name_x</code>, <code>name_y</code>처럼 뒤에 글자가 붙어요.</p>"),
    K.step(3, names[3], f"짝이 없는 행을 어떻게 할지에 따라 행 수가 달라요. 이번에는 inner와 left가 {sizes['left']}, right와 outer가 {sizes['outer']}이에요.",
           K.idea("두 표를 원 두 개로 그려 보면, <b>inner</b>는 겹친 부분만, <b>left</b>는 왼쪽 원 전체, <b>right</b>는 오른쪽 원 전체, <b>outer</b>는 두 원 모두예요. 짝이 없는 쪽의 열은 <code>NaN</code>으로 채워요.",
                  "무엇을 고를지는 '어느 쪽 행을 잃으면 안 되나'로 정해요. 지진에 뜻을 붙이는 일이면 지진이 하나도 빠지면 안 되니 <code>left</code>예요. 양쪽에 다 있는 것만 보고 싶을 때 <code>inner</code>예요.")
           + K.result("s3")
           + K.code_table([("indicator=True", "<code>_merge</code> 열을 더해요. 값은 <code>both</code>, <code>left_only</code>, <code>right_only</code>"),
                           ("{how: len(...) for how in [...]}", "네 방식으로 붙여 행 수만 모은 사전")])
           + K.try_("코드 표에 mwb 줄이 없었다면?", "try_missing", hint="inner와 left의 행 수가 각각 어떻게 될지 먼저 생각해 보고 펼쳐 보세요.")),
    K.step(4, names[4], f"코드 표에 같은 키가 두 줄이면 짝이 둘인 행이 두 번 나와요. 지진 {len(quakes)}개가 {len(grown)}행이 돼요.",
           K.idea("merge는 짝을 <b>모두</b> 붙여요. 왼쪽 한 행에 오른쪽 짝이 두 줄이면 결과는 두 행이에요. 그래서 오른쪽 키가 겹치면 왼쪽 행이 몰래 늘어나요.",
                  "흔한 원인은 코드 표를 고칠 때 옛 줄을 지우지 않고 새 줄을 덧붙이는 거예요. 붙이기 전에 '오른쪽 키가 한 줄씩인가'를 확인하면 막을 수 있어요.")
           + K.result("s4")
           + K.code_table([("try: … except pd.errors.MergeError as e:", "붙이다 <code>validate</code> 검사에 걸리면 오류 내용을 받아 둬요"),
                           ("drop_duplicates(subset=\"magType\", keep=\"last\")", "<code>magType</code>이 같은 줄 중 마지막 줄만 남겨요")])
           + "<p>붙인 뒤에 행 수가 기대와 같은지 보는 것도 같은 확인이에요. 다대일이면 <code>len(결과) == len(왼쪽)</code>이어야 해요.</p>"
           + K.more("관계 수 (Cardinality)", "키로 본 두 표의 관계는 넷이에요. <code>one_to_one</code>(사람과 여권), <code>one_to_many</code>(고객 한 명과 주문 여러 개), <code>many_to_one</code>(주문 여러 개와 고객 한 명, 이 쪽의 지진과 규모 종류), <code>many_to_many</code>(학생과 수업). <code>validate</code>에 기대하는 관계를 적어 두면 데이터가 그 관계를 어길 때 바로 알 수 있어요.",
                    "다대다로 붙이면 행 수가 곱으로 늘어요. 왼쪽에 키 a가 3행, 오른쪽에 2줄이면 결과는 6행이에요. 의도한 게 아니면 거의 항상 키가 잘못된 거예요.")),
    K.step(5, names[5], f"규모 종류별로 묶어 건수와 범위를 보고, 일본 지진을 날짜별로 세요. 날짜를 UTC로 정하느냐 일본 시각으로 정하느냐에 따라 하루 건수가 달라요.",
           K.idea("<b>GroupBy</b>는 '나누고, 계산하고, 합치기'예요. 키 값이 같은 행끼리 나누고(규모 종류마다), 무리마다 계산하고(개수, 최솟값, 최댓값), 결과를 한 표로 합쳐요.",
                  "날짜로 묶을 때는 그 날짜가 어느 시각 기준인지가 같이 따라와야 해요. 같은 순간이 UTC로는 1월 1일 밤, 일본에서는 1월 2일 아침일 수 있어요. 시각을 바꾸지 않고 날짜만 떼면 그 뜻이 사라져요.")
           + K.result("s5") + K.out("s5day")
           + K.code_table([("groupby(\"magType\").agg(quakes=(\"id\", \"count\"), …)", "<code>magType</code>마다 묶고, <code>새 열 이름=(원래 열, 함수)</code>로 계산해 모아요"),
                           ("name=(\"name\", \"first\")", "무리 안에서 첫 값 (무리 안에서 모두 같은 값일 때 그대로 가져오기)"),
                           ("dt.tz_convert(\"Asia/Tokyo\").dt.date", "UTC 시각을 일본 시각으로 바꾼 뒤 날짜만"),
                           ("pd.DataFrame({...}).fillna(0).astype(int)", "두 결과를 날짜로 맞춰 나란히. 한쪽에 없는 날짜는 0으로")])
           + K.more("pivot_table", "두 키로 묶어 표 모양으로 펼칠 때는 <code>pd.pivot_table(named, index=\"region\", columns=\"magType\", values=\"id\", aggfunc=\"count\", fill_value=0)</code>처럼 써요. 행은 지역, 열은 규모 종류, 칸은 건수인 표가 돼요. <code>groupby([\"region\", \"magType\"]).size().unstack(fill_value=0)</code>과 같은 결과예요.")),
]
practice = [
    ("붙인 뒤 행 수 확인", "다대일로 붙였으면 <code>len(결과) == len(왼쪽)</code>, <code>validate=</code>로 관계를 적어 두기. 맞지 않으면 붙인 결과를 쓰지 않고 키부터 확인해요."),
    ("짝 없는 행 세기", "<code>indicator=True</code>로 <code>left_only</code>, <code>right_only</code>를 세어 기록해요. 왼쪽에만 있는 행은 코드 표에 빠진 코드, 오른쪽에만 있는 줄은 쓰이지 않는 코드예요."),
    ("키 모양 맞추기", "키의 자료형과 표기가 양쪽에서 같아야 짝을 찾아요. <code>'001'</code>(글자)과 <code>1</code>(숫자), <code>'MB'</code>와 <code>'mb'</code>, 뒤 공백은 서로 다른 값이에요. 붙이기 전에 <a href=\"clean-beans.html\">표 살펴보고 고치기</a> ②처럼 맞춰요."),
    ("코드 표 관리", "코드 표(Mapping 표)는 파일로 따로 두고, 코드마다 한 줄, 고칠 때는 덧붙이지 말고 그 줄을 바꿔요. 언제 무엇을 고쳤는지 기록해 두면 지난 결과를 다시 만들 수 있어요."),
    ("시각 저장", "시각은 UTC로 저장하고, 보여 주거나 날짜로 묶을 때 현지 시각으로 바꿔요. 시간대 정보가 없는 시각(naive)은 어느 시각인지 알 수 없어서 섞으면 몇 시간씩 어긋나요."),
    ("큰 표 붙이기", "행이 수백만이면 키 열만 남기고 붙이거나, 키를 <code>category</code> 자료형으로 바꾸면 메모리와 시간이 줄어요. DB에 있는 표끼리는 SQL JOIN으로 DB 안에서 붙여요."),
]
libs = [("①", "<code>pd.json_normalize</code>, <code>pd.concat(ignore_index=)</code>, <code>pd.to_datetime(unit=, utc=)</code>", "펼치고 잇기 (pandas)"),
        ("②", "<code>DataFrame.merge(on=, how=, validate=)</code>", "키로 옆에 붙이기"),
        ("③", "<code>merge(indicator=True)</code>", "어느 쪽에서 왔는지 표시"),
        ("④", "<code>pd.errors.MergeError</code>, <code>drop_duplicates(subset=, keep=)</code>", "관계 검사 오류, 키 중복 지우기"),
        ("⑤", "<code>groupby().agg()</code>, <code>groupby().size()</code>, <code>Series.dt.tz_convert</code>, <code>.dt.date</code>", "묶어서 계산, 시간대 바꾸기")]
K.build(ROOT / "topics" / "backend" / "join-tables.html", title="표 잇고 요약하기", h1="표 잇고 요약하기: Concat, Merge, GroupBy", track="백엔드",
        crumb="백엔드 &gt; 데이터 전처리",
        one_line="같은 모양의 표는 <b>Concat</b>으로 위아래로 잇고, 다른 표는 키로 <b>Merge</b>해 옆에 붙이고, <b>GroupBy</b>로 묶어 요약해요. 붙일 때는 키가 한 줄씩인지 확인해야 행이 몰래 늘지 않아요.",
        why=why, whole=whole, steps=steps, code_file="examples/join/join_quakes.py", practice=practice, libs=libs,
        next_rows=[("<a href=\"clean-beans.html\">표 살펴보고 고치기</a>", "붙이기 전에 자료형과 표기 맞추기"), ("<a href=\"model-input.html\">모델 입력으로 바꾸기</a>", "같은 지진 표를 모델이 읽는 숫자로"),
                   ("<a href=\"api-collection.html\">API로 수집하기</a>", "이 응답을 받아 온 과정"), ("<a href=\"postgres.html\">PostgreSQL + pgvector</a>", "DB 안에서 표 붙이기 (SQL JOIN)")],
        sources=["다루는 범위: 2부 Day02 (2026-12-21) Structured Data Processing 중 Data Integration: 중첩 JSON 펼치기, Concat과 Merge, Inner/Left/Outer Join, Cardinality와 행 증가, Mapping 표 결합, GroupBy와 Aggregation, 날짜와 시간대. Mapping 정의서와 결과 보고서는 🛠️ 실제로 할 때에 정리했어요",
                 "데이터: USGS FDSN Event API 응답 (퍼블릭 도메인). 2024-01-01~2024-01-08, 규모 4.5 이상, 50건씩 네 쪽. <a href=\"api-collection.html\">API로 수집하기</a>의 스냅샷(2026-12-20 저장)을 <code>examples/join/data/usgs_pages/</code>로 복사했어요",
                 "규모 종류 표: <a href=\"https://www.usgs.gov/programs/earthquake-hazards/magnitude-types\" target=\"_blank\">USGS Magnitude Types</a>의 표에서 여덟 종류의 이름, 규모 범위(공식 문서 값), 설명을 옮겨 한국어로 줄인 <code>data/mag_types.csv</code>",
                 "결과 값: <code>tools/pages/join_quakes.py</code>가 코드를 실제로 실행해 만든 <code>topics/backend/join-tables-data.js</code>",
                 "공식 문서: <a href=\"https://pandas.pydata.org/docs/user_guide/merging.html\" target=\"_blank\">pandas Merge, join, concatenate</a>, <a href=\"https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html\" target=\"_blank\">pandas DataFrame.merge</a>, <a href=\"https://pandas.pydata.org/docs/user_guide/groupby.html\" target=\"_blank\">pandas Group by: split-apply-combine</a>, <a href=\"https://pandas.pydata.org/docs/user_guide/timeseries.html#time-zone-handling\" target=\"_blank\">pandas Time zone handling</a>"])
print("ok")
