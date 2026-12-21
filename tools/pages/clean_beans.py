"""백엔드 > 데이터 전처리 > 표 살펴보고 고치기 (2부 Day02 2026-12-21).
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/pages/clean_beans.py   (몇 초)
핵심 질문: 받은 표를 믿고 써도 되나? (STYLE.md 4.1: 품질 보고서, 검사 규칙 설정 파일, manifest는 🛠️로)
데이터: UCI Dry Bean(CC BY 4.0) 스냅샷 examples/clean/data/dry_bean.csv와, make_received.py가 흠을 낸 사본 dry_bean_received.csv.
  스냅샷을 새로 받으려면: cd examples/clean && python save_dry_bean.py && python make_received.py
"""
from html import escape
from importlib.metadata import version
from pathlib import Path
import json
import sys

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "clean"
FILE = "clean_beans.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
wd = S.workdir(EX)
ns = S.run(code, 5, wd, filename=FILE)
SRC = json.loads((EX / "data" / "source.json").read_text(encoding="utf-8"))
ORIG = pd.read_csv(EX / "data" / "dry_bean.csv")                 # 흠을 내기 전 원본 (채운 값이 맞는지 대 보는 데만 써요)
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
n = lambda x: f"{x:,.0f}"  # noqa: E731

raw, df, clean = ns["raw"], ns["df"], ns["clean"]
outs = {}

# ---------- 왜: 받은 표의 첫 행들 ----------
show_cols = ["Area", "Perimeter", "MajorAxisLength", "ConvexArea", "EquivDiameter", "Solidity", "Class"]
odd_name = raw.index[raw["Class"] != raw["Class"].str.strip().str.upper()][0]
gap_row = raw.index[raw["MajorAxisLength"].isna()][0]
dash_row = raw.index[raw["Area"] == "-"][0]
pick = [0, 1, gap_row, dash_row, odd_name]
fmt = lambda v: escape(f"{v:.2f}" if isinstance(v, float) and pd.notna(v) else repr(v) if isinstance(v, str) else str(v))  # noqa: E731
outs["why"] = S.table(f"받은 표 dry_bean_received.csv ({raw.shape[0]:,}행 {raw.shape[1]}열) 중 다섯 행, 열 일곱 개", ["행"] + show_cols,
                      [[i] + [fmt(raw.loc[i, col]) for col in show_cols] for i in pick],
                      ["콩 한 알이 한 행이에요. 사진에서 잰 크기(<code>Area</code> 면적, <code>Perimeter</code> 둘레, <code>MajorAxisLength</code> 긴 축 길이, <code>ConvexArea</code> 볼록 면적, <code>EquivDiameter</code> 같은 면적의 원 지름)는 픽셀 단위이고, <code>Class</code>는 품종 이름이에요. 나머지 열은 모양을 나타내는 비율이에요.",
                       f"<code>Area</code>가 <code>'28,395'</code>처럼 따옴표 안의 글자예요. {gap_row}행은 <code>MajorAxisLength</code>가 비었고(<code>nan</code>), {dash_row}행은 <code>Area</code>가 <code>'-'</code>, {odd_name}행은 품종 이름에 공백이나 소문자가 섞였어요."])

# ---------- ① ----------
types, empty, summary, names_ = ns["types"], ns["empty"], ns["summary"], ns["names"]
S.claim(types["Area"] == "object" and int(empty["Area"]) == 0 and int(empty.sum()) == int(empty["MajorAxisLength"]), "① Area는 글자, isna에는 MajorAxisLength만 보인다")
outs["s1"] = S.box("① 살펴본 결과", [
    (f"raw.shape → {raw.shape}", 1),
    (f"types['Area'] → '{types['Area']}',  types['ConvexArea'] → '{types['ConvexArea']}',  나머지 숫자 열 → 'float64'", 2),
    (f"empty[empty > 0] → {{'MajorAxisLength': {int(empty['MajorAxisLength'])}}}", 3),
    (f"'Area' in summary.columns → {'Area' in summary.columns}", 4),
    (f"len(names) → {len(names_)},  names.head(8) → {names_.head(8).to_dict()}", 5),
], [f"{raw.shape[0]:,}행 {raw.shape[1]}열이에요.",
    "pandas는 읽을 때 열마다 자료형을 짐작해요. 쉼표가 든 <code>'28,395'</code>는 숫자로 볼 수 없어서 <code>Area</code> 열 전체가 <code>object</code>(글자)가 됐어요. 이대로는 평균도 크기 비교도 안 돼요.",
    f"<code>isna()</code>가 세는 빈 칸은 진짜 비어 있는 칸(<code>NaN</code>)뿐이에요. <code>Area</code>의 <code>'-'</code>는 글자라서 0으로 세어졌어요. 빈 칸 {int(empty['MajorAxisLength'])}개는 ④에서 다뤄요.",
    "<code>describe()</code>는 숫자 열만 요약해서 <code>Area</code>가 아예 빠졌어요. 요약 표에 없는 열이 있으면 자료형부터 의심해요.",
    f"품종은 7개여야 하는데 이름이 {len(names_)}개예요. <code>'DERMASON '</code>(뒤 공백), <code>'Seker'</code>처럼 같은 품종이 다른 글자로 적혀 따로 세어졌어요."])
desc_cols = ["Perimeter", "MajorAxisLength", "ConvexArea"]
outs["s1desc"] = S.table("① describe()의 일부 (숫자 열 세 개)", ["통계"] + desc_cols,
                         [[s] + [f"{summary.loc[s, col]:,.2f}" for col in desc_cols] for s in ["count", "mean", "std", "min", "25%", "50%", "75%", "max"]],
                         [f"<code>count</code>가 열마다 달라요. <code>MajorAxisLength</code>만 {int(summary.loc['count', 'MajorAxisLength']):,}개라 빈 칸이 있다는 뜻이에요.",
                          "<code>25%</code>, <code>50%</code>, <code>75%</code>는 사분위수예요. 값을 작은 것부터 세웠을 때 1/4, 절반, 3/4 지점의 값이에요. ⑤에서 이상치 후보를 고를 때 다시 써요.",
                          f"<code>ConvexArea</code>의 최댓값({n(summary.loc['max', 'ConvexArea'])})이 75%({n(summary.loc['75%', 'ConvexArea'])})의 네 배가 넘어요. 한쪽으로 멀리 떨어진 값이 있다는 신호예요."])

# ---------- ② ----------
nn = ns["not_number"]
S.claim(list(nn.index) == ["-"] and df["Class"].nunique() == 7, "② 숫자로 못 바꾼 건 '-'뿐, 이름은 7개로")
outs["s2"] = S.box("② 바꾼 결과", [
    (f"df['Area'].dtype → {df['Area'].dtype}", 1),
    (f"not_number → {nn.to_dict()}", 2),
    (f"df['Class'].nunique() → {df['Class'].nunique()}", 3),
], ["쉼표를 지운 뒤 숫자로 바꿨어요. 빈 칸이 생길 수 있는 열이라 정수(<code>int64</code>)가 아니라 실수(<code>float64</code>)가 돼요. pandas의 기본 정수형은 <code>NaN</code>을 담지 못해요.",
    f"숫자로 못 바꾼 칸은 <code>'-'</code> {int(nn.iloc[0])}개예요. 값이 없다는 표시라서 <code>NaN</code>이 된 게 맞아요. 여기에 <code>'1,2OO'</code>(영어 O) 같은 칸이 섞여 있었다면 그것도 <code>NaN</code>이 돼요. 그래서 바꾸고 나서 무엇이 <code>NaN</code>이 됐는지 꼭 봐요.",
    "앞뒤 공백을 지우고 대문자로 맞추니 품종 이름이 7개가 됐어요."])

# ---------- ③ ----------
same, n_extra = ns["same_rows"], int(ns["n_extra"])
d0 = raw.copy()
d0["Area"] = pd.to_numeric(d0["Area"].str.replace(",", ""), errors="coerce")
before_fix = int(d0.duplicated().sum())
S.claim(set(same["Class"]) == {"HOROZ"} and len(same) == 2 * n_extra and before_fix < n_extra, "③ 중복은 모두 HOROZ, 쌍으로, 이름을 고치기 전엔 덜 찾는다")
first = same.index[0]
twin = same.index[(same.drop(columns="Class") == same.loc[first].drop("Class")).all(axis=1)][1]
outs["s3"] = S.box("③ 똑같은 행", [
    (f"len(same_rows) → {len(same)},  n_extra → {n_extra}", 1),
    (f"same_rows['Class'].unique() → {list(same['Class'].unique())}", 2),
    (f"{first}행과 {twin}행 → Area {n(same.loc[first, 'Area'])}, Perimeter {same.loc[first, 'Perimeter']:.3f}, … 17열 모두 같음", 3),
    (f"len(df) → {len(df):,}", 4),
], [f"<code>keep=False</code>는 겹치는 행을 모두 표시해요. {len(same)}행이 {n_extra}쌍이에요. <code>duplicated()</code>(기본 <code>keep=\"first\"</code>)는 처음 나온 것을 빼고 뒤의 사본만 세서 {n_extra}이에요.",
    "모두 HOROZ 품종이에요. 이 중복은 원본에 원래 있던 거예요. 소수점 아래 열 자리가 넘는 실수 16개가 우연히 모두 같을 수는 없어서, 같은 사진을 두 번 처리했거나 같은 줄이 두 번 들어간 거예요.",
    f"이렇게 서로 멀리 떨어진 행이 똑같아요. 위아래로 붙어 있지 않아서 눈으로는 못 찾아요.",
    f"사본 {n_extra}행을 지웠어요. 남은 행은 {len(df):,}개예요."])
outs["try_order"] = S.box("품종 이름을 고치기(②) 전에 중복을 찾으면", [
    (f"duplicated().sum() → {before_fix}  (이름을 고친 뒤에는 {n_extra})", 1, "bad"),
], [f"{n_extra - before_fix}쌍은 한쪽 이름에만 공백이나 소문자가 섞여 있어서, 이름까지 같아야 하는 <code>duplicated()</code>가 다른 행으로 봤어요. 표기를 먼저 맞추고 나서 중복을 찾아요."])

# ---------- ④ ----------
gap, size_when = ns["gap"], ns["size_when"]
truth = ORIG.drop_duplicates()["MajorAxisLength"]
S.claim(truth.index.equals(df.index), "④ 원본과 같은 행을 비교한다")
true_gap = truth[gap]
by_mean, by_class = ns["by_mean"], ns["by_class"]
S.claim(size_when[True] > 1.5 * size_when[False], "④ 빈 행이 훨씬 크다")
S.claim(abs(by_class[gap].mean() - true_gap.mean()) < abs(by_mean[gap].mean() - true_gap.mean()) and by_mean.std() < by_class.std() < truth.std(), "④ 품종 중앙값이 실제에 더 가깝고, 평균으로 채우면 퍼짐이 더 줄어든다")
outs["s4why"] = S.box("④ 빈 칸이 있는 행과 없는 행의 크기 (ConvexArea 중앙값)", [
    (f"gap.sum() → {int(gap.sum())}  ({gap.mean():.1%})", 1),
    (f"size_when → {{False: {n(size_when[False])}, True: {n(size_when[True])}}}", 2, "bad"),
], ["<code>MajorAxisLength</code>가 빈 행 수와 비율이에요.",
    f"빈 행의 볼록 면적이 찬 행의 {size_when[True] / size_when[False]:.1f}배예요. 큰 콩일수록 긴 축 길이가 자주 비어 있어요. 빈 칸이 아무 데나 생긴 게 아니에요."])
fill_rows = raw.index[raw["Area"] == "-"]
area_ok = (df.loc[fill_rows, "Area"].values == ORIG.loc[fill_rows, "Area"].values).all()
S.claim(area_ok, "④ 지름에서 되돌린 Area 5개가 원본과 같다")
outs["s4"] = S.table("④ 빈 칸 채우는 두 방법을 원본 값과 대 보기", ["", f"빈 칸 {int(gap.sum())}개에 넣은 값의 평균", "열 전체 표준편차"], [
    ["원본 (흠을 내기 전 실제 값)", f"{true_gap.mean():.1f}", f"{truth.std():.1f}"],
    ["전체 평균으로 채움 <code>by_mean</code>", f"<span class=\"bad\">{by_mean[gap].mean():.1f}</span>", f"<span class=\"bad\">{by_mean.std():.1f}</span>"],
    ["품종 중앙값으로 채움 <code>by_class</code>", f"<b>{by_class[gap].mean():.1f}</b>", f"<b>{by_class.std():.1f}</b>"],
], [f"이 표는 흠을 내기 전 원본이 있어서 만들 수 있었어요. 빈 칸의 실제 값 평균은 {true_gap.mean():.1f}인데, 전체 평균으로 채우면 모두 {by_mean[gap].mean():.1f}가 들어가요. 빈 칸이 큰 콩에 몰려 있는데 작은 콩까지 섞인 평균을 넣었기 때문이에요.",
    f"한 값으로 채우면 퍼짐도 줄어요. 표준편차가 {truth.std():.1f}에서 {by_mean.std():.1f}로 작아졌어요. 품종 중앙값으로 채우면 {by_class.std():.1f}로 원본에 더 가까워요.",
    f"<code>Area</code>의 빈 칸 {len(fill_rows)}개는 <code>EquivDiameter</code>에서 계산해 채웠고, 원본 값과 {len(fill_rows)}개 모두 같아요. 정의로 이어진 열이 있으면 추정하지 않고 계산해요."])

# ---------- ⑤ ----------
low, high, far, fic, broken = ns["low"], ns["high"], ns["far"], ns["far_in_class"], ns["broken"]
n_bombay = int((df["Class"] == "BOMBAY").sum())
far_cls = far["Class"].value_counts()
S.claim(int(far_cls["BOMBAY"]) == n_bombay and len(fic) < len(far) / 3 and set(broken.index) <= set(fic.index) and len(broken) == 3, "⑤ BOMBAY 전부가 후보, 품종 안에서는 크게 줄고, 오류 3행은 그 안에 있다")
outs["s5"] = S.box("⑤ 이상치 후보와 오류", [
    (f"q1, q3 → {n(ns['q1'])}, {n(ns['q3'])},  iqr → {n(ns['iqr'])}", 1),
    (f"low, high → {n(low)}, {n(high)}", 2),
    (f"len(far) → {len(far)},  far['Class'] → {far_cls.to_dict()}", 3, "bad"),
    (f"len(far_in_class) → {len(fic)}", 4),
    (f"len(broken) → {len(broken)}", 5, "bad"),
    (f"len(clean) → {len(clean):,}", 6),
], ["가운데 절반이 들어 있는 구간과 그 폭(IQR)이에요.",
    "IQR의 1.5배만큼 바깥으로 나간 경계예요. 아래 경계가 음수라서 너무 작은 쪽으로는 후보가 없어요.",
    f"전체 기준으로 멀리 떨어진 행은 {len(far)}개이고, 그중 {int(far_cls['BOMBAY'])}개가 BOMBAY예요. BOMBAY는 모두 {n_bombay}알이라 <b>품종 전체가 이상치 후보</b>가 됐어요. BOMBAY는 원래 큰 품종이에요(면적 {n(df.loc[df['Class'] == 'BOMBAY', 'Area'].min())}~{n(df.loc[df['Class'] == 'BOMBAY', 'Area'].max())}). 잘못 잰 값이 아니에요.",
    f"같은 품종끼리 경계를 따로 구하면 후보가 {len(fic)}개로 줄어요. 품종마다 크기가 달라서, 전체 기준은 품종 차이를 이상치로 봤던 거예요.",
    f"면적이 볼록 면적보다 큰 행이 {len(broken)}개예요. 볼록 면적은 콩을 감싸는 가장 작은 볼록 도형의 면적이라 면적보다 작을 수 없어요. 이건 후보가 아니라 <b>오류</b>예요. 면적이 {n(broken['Area'].min())}~{n(broken['Area'].max())}으로, 같은 행 볼록 면적의 100배쯤이에요.",
    f"오류 {len(broken)}행만 지웠어요. 이상치 후보는 지우지 않았어요. 받은 {len(raw):,}행에서 중복 {n_extra}행과 오류 {len(broken)}행을 빼서 {len(clean):,}행이에요."])
outs["s5rows"] = S.table("⑤ 오류로 판정된 세 행", ["행", "Area", "ConvexArea", "EquivDiameter", "Class"],
                         [[i, n(r.Area), n(r.ConvexArea), f"{r.EquivDiameter:.1f}", r.Class] for i, r in broken.iterrows()],
                         [f"<code>EquivDiameter</code>로 계산한 면적은 {n(ns['from_diameter'][broken.index].min())}~{n(ns['from_diameter'][broken.index].max())}이에요. <code>Area</code>만 100배 커졌어요. 숫자를 옮겨 적다 0이 둘 붙은 것처럼요."])

flow = [[1, "살펴보기", "shape, dtypes, isna", "Area가 글자"], [2, "자료형", "to_numeric, strip", "'-'는 NaN"], [3, "중복", "duplicated", f"{n_extra}쌍"],
        [4, "빈 값", "groupby, fillna", "품종 중앙값"], [5, "이상치", "IQR, 규칙", "후보와 오류"]]
outs["final"] = S.table("모든 단계를 실행한 뒤", ["단계", "결과"], [
    ["② 자료형", f"<code>Area</code> 글자 → 숫자, <code>'-'</code> {int(nn.iloc[0])}칸은 빈 값, 품종 이름 {len(names_)}개 → 7개"],
    ["③ 중복", f"똑같은 행 {n_extra}쌍(모두 HOROZ)에서 사본 {n_extra}행 지움"],
    ["④ 빈 값", f"긴 축 길이 {int(gap.sum())}칸은 품종 중앙값으로, 면적 {len(fill_rows)}칸은 지름에서 계산해 채움"],
    ["⑤ 이상치", f"전체 기준 후보 {len(far)}행(BOMBAY {int(far_cls['BOMBAY'])}행) → 품종 안 기준 {len(fic)}행은 남겨 둠, 오류 {len(broken)}행만 지움"],
    ["남은 표", f"{len(raw):,}행 → <b>{len(clean):,}행</b>"],
])
env = ", ".join([f"Python {sys.version.split()[0]}", f"pandas {version('pandas')}"])
S.save(ROOT / "topics" / "backend" / "clean-beans-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": env})

why = f"""<p>받은 표는 그대로 믿고 쓸 수 없어요. 숫자 열이 글자로 와 있거나, 칸이 비어 있거나, 같은 것이 다른 이름으로 적혀 있거나, 같은 행이 두 번 들어 있거나, 터무니없는 값이 섞여 있어요. 평균을 내거나 모델에 넣기 전에 이걸 찾아서 고쳐야 결과를 믿을 수 있어요.</p>
<p>이 쪽의 예제는 <b>콩 13,611알을 사진으로 잰 표</b>예요. 터키 Selcuk 대학 연구진이 일곱 품종의 마른 콩을 고해상도 카메라로 찍고, 콩마다 크기와 모양 16가지를 잰 공개 자료(UCI Dry Bean Dataset)예요. 원본에는 빈 칸이 없어서, 실제로 자주 만나는 흠(쉼표가 붙은 숫자, 빈 칸, 표기가 다른 이름, 자릿수 오류)을 일부러 낸 사본 <code>dry_bean_received.csv</code>로 시작해요. 똑같은 행이 두 번 들어 있는 것과 유난히 큰 품종은 원본에 원래 있는 그대로예요.</p>
{K.out("why")}
<p>하고 싶은 일은 <b>이 표에서 무엇이 문제인지 찾고, 고칠 것은 고치고, 남길 것은 남겨서 믿고 쓸 수 있는 표를 만드는 것</b>이에요. 살펴보고, 자료형과 표기를 맞추고, 중복을 지우고, 빈 칸을 채우고, 멀리 떨어진 값이 오류인지 가려요.</p>"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], f"표의 크기, 열마다 자료형과 빈 칸 수, 숫자 요약을 봐요. 숫자여야 할 <code>Area</code>가 글자로 읽혔고, 품종 이름이 7개가 아니라 {len(names_)}개예요.",
           K.idea("받은 표를 고치기 전에 먼저 건강 검진을 해요. 몇 행 몇 열인지, 열마다 무슨 자료형으로 읽혔는지, 빈 칸이 몇 개인지, 숫자는 어떤 범위에 있는지를 봐요. 이걸 <b>데이터 프로파일링</b>(Data Profiling)이라고 해요.",
                  "검진 결과는 서로 맞춰 봐야 뜻이 나와요. 숫자여야 할 열이 글자(<code>object</code>)로 읽혔다면 어딘가에 숫자가 아닌 칸이 있다는 뜻이고, 요약 표의 개수(<code>count</code>)가 열마다 다르면 빈 칸이 있다는 뜻이에요.")
           + K.result("s1") + K.out("s1desc")
           + K.code_table([("raw.dtypes.astype(str)", "열마다 자료형을 글자로 (<code>int64</code> 정수, <code>float64</code> 실수, <code>object</code> 글자나 섞인 것)"),
                           ("raw.isna().sum()", "칸마다 빈 칸이면 <code>True</code>인 표를 만들고, 열마다 <code>True</code>를 세요")])
           + "<p><code>describe()</code>는 숫자 열만 요약해요. 글자 열까지 보려면 <code>describe(include=\"all\")</code>을 써요. <code>raw.info()</code>는 자료형과 빈 칸 아닌 개수를 한 번에 보여 줘요.</p>"),
    K.step(2, names[2], f"쉼표를 지우고 숫자로 바꾸고, 숫자가 안 되는 칸은 빈 값으로 만들어요. 숫자로 못 바꾼 칸이 무엇이었는지 확인하고, 품종 이름의 공백과 대소문자를 맞춰요.",
           K.idea("글자로 된 숫자는 계산이 안 돼요. <code>'28,395' + 1</code>은 오류이고, 글자끼리 크기를 비교하면 <code>'9' > '10'</code>처럼 사전 순서가 돼요. 그래서 숫자로 바꿔야 해요.",
                  "바꿀 때 문제는 숫자가 안 되는 칸이에요. <code>errors=\"coerce\"</code>를 주면 그런 칸을 오류 대신 빈 값(<code>NaN</code>)으로 만들어요. 대신 무엇이 빈 값이 됐는지 반드시 봐야 해요. 값 없음 표시(<code>'-'</code>)였다면 괜찮지만, 오타였다면 진짜 값을 잃은 거예요.")
           + K.result("s2")
           + K.code_table([("pd.to_numeric(..., errors=\"coerce\")", "글자를 숫자로. 바꿀 수 없는 칸은 <code>NaN</code> (<code>errors=\"raise\"</code>가 기본이고, 그러면 첫 실패에서 멈춰요)"),
                           ("area_text[df[\"Area\"].isna()]", "바꾼 뒤 빈 값이 된 자리의 원래 글자")])
           + "<p><code>area_text</code>에 바꾸기 전 열을 남겨 둔 이유가 이거예요. 바꾼 결과만 있으면 <code>NaN</code>이 원래 무엇이었는지 알 수 없어요.</p>"
           + K.more("읽을 때 바로 맞추기", "<code>pd.read_csv(..., thousands=\",\", na_values=[\"-\"])</code>처럼 읽을 때 천 단위 쉼표와 값 없음 표시를 알려 주면 처음부터 숫자로 읽혀요. 어떤 흠이 있는지 알고 난 뒤에는 이쪽이 짧아요. 처음 받은 표는 이 쪽처럼 그대로 읽어서 흠을 먼저 확인해요.",
                    "범주가 몇 개로 정해진 열은 <code>astype(\"category\")</code>로 바꾸면 메모리가 줄고, 정해진 범주 밖의 값을 찾기 쉬워져요.")),
    K.step(3, names[3], f"모든 열이 똑같은 행을 찾아요. {n_extra}쌍이 있었고, 사본 {n_extra}행을 지워요.",
           K.idea("같은 행이 두 번 들어 있으면 그 콩이 두 번 세어져요. 평균이나 품종별 개수가 틀어지고, 나중에 학습용과 평가용으로 나눌 때 같은 행이 양쪽에 들어가면 모델이 이미 본 문제로 시험을 보게 돼요.",
                  "<code>duplicated()</code>는 위에서부터 보면서 앞에 똑같은 행이 있었으면 <code>True</code>를 줘요. 그래서 첫 번째는 남고 사본만 표시돼요. 둘 다 보고 싶으면 <code>keep=False</code>를 줘요.")
           + K.result("s3")
           + K.code_table([("df.duplicated(keep=False)", "겹치는 행을 첫 번째까지 모두 <code>True</code>로"),
                           ("df.duplicated().sum()", "첫 번째를 뺀 사본 수 (<code>True</code>는 1로 세어져요)")])
           + "<p>②에서 이름을 먼저 맞춘 데는 이유가 있어요.</p>"
           + K.try_("품종 이름을 고치기 전에 중복을 찾으면?", "try_order", hint="한쪽 이름에만 공백이 붙은 쌍은 어떻게 될지 먼저 생각해 보고 펼쳐 보세요.")
           + K.more("같은 행과 같은 대상", "여기서는 모든 열이 같은 행을 찾았어요. 실제로는 행이 조금 달라도 같은 대상일 수 있어요. 같은 주문이 시각만 다르게 두 번 들어온 것처럼요. 이럴 때는 대상을 가리키는 열(주문 번호, 회원 번호)로 <code>df.duplicated(subset=[\"order_id\"])</code>처럼 찾고, 어느 쪽을 남길지(<code>keep=\"last\"</code>로 최신 것) 정해요. 이 표에는 콩마다 붙은 번호가 없어서 모든 열로 찾았어요.")),
    K.step(4, names[4], f"빈 칸이 어디에 몰려 있는지 먼저 보고, 품종별 중앙값으로 채워요. 전체 평균으로 채우면 빈 칸에 실제보다 작은 값이 들어가요.",
           K.idea("빈 칸을 채우기 전에 왜 비었는지부터 봐요. 아무 데나 고르게 비었다면 어느 값으로 채워도 크게 틀리지 않아요. 그런데 특정한 행에 몰려 비었다면, 남은 값의 평균은 빈 칸의 실제 값과 달라요.",
                  "확인하는 방법은 간단해요. 빈 칸이 있는 행과 없는 행을 나눠서, 다른 열의 값을 비교해요. 차이가 크면 그 열을 같이 써서 채워요. 여기서는 큰 콩일수록 비어 있었어요.")
           + K.out("s4why")
           + "<p>큰 콩은 품종에 따라 정해져요. 그래서 같은 품종의 중앙값으로 채우면 전체 평균보다 실제 값에 가까워요. 평균 대신 중앙값을 쓴 건 품종 안에도 멀리 떨어진 값이 있어서예요(⑤).</p>"
           + K.result("s4")
           + K.code_table([("df.groupby(gap)[\"ConvexArea\"].median()", "빈 칸 여부(<code>True</code>/<code>False</code>)로 행을 두 무리로 나눠 각각의 중앙값"),
                           ("groupby(\"Class\")[...].transform(\"median\")", "품종별 중앙값을 원래 행 수만큼 펼쳐서, 행마다 자기 품종의 값이 오게"),
                           ("math.pi * (df[\"EquivDiameter\"] / 2) ** 2", "원의 넓이 = π × 반지름². 같은 면적의 원 지름에서 면적을 되돌려요")])
           + "<p><code>transform</code> 대신 <code>agg</code>를 쓰면 품종 7개의 값만 나와서 13,000여 행에 바로 넣을 수 없어요. <code>fillna</code>에는 행마다 넣을 값이 필요해요.</p>"
           + K.more("지우기, 채우기, 표시하기", "빈 칸이 있는 행을 지우는 방법(<code>dropna</code>)도 있어요. 이 표에서 지우면 큰 콩이 많이 빠져서, 남은 표의 품종 비율과 크기 분포가 원래와 달라져요. 빈 칸이 적고 고르게 흩어져 있을 때만 지워요.",
                    "모델에 넣을 표라면 채운 칸을 표시하는 열(<code>df[\"MajorAxisLength_was_empty\"] = gap</code>)을 하나 더 두기도 해요. 비었다는 사실 자체가 정보일 수 있어서예요. 여기서는 큰 콩일수록 비었으니, 이 열만으로도 크기를 어느 정도 짐작할 수 있어요.",
                    "빈 칸이 생기는 방식에는 이름이 있어요. 아무 데나 생기면 MCAR(완전 무작위), 다른 열로 설명되면 MAR(이 표처럼 크기로 설명돼요), 빈 값 자체 때문이면 MNAR(값이 너무 커서 측정이 실패한 경우)이에요. MNAR은 다른 열로도 다 설명되지 않아 가장 다루기 어려워요.")),
    K.step(5, names[5], f"IQR로 멀리 떨어진 행을 후보로 고르고, 품종 안에서 다시 봐요. 정의상 불가능한 값(면적 &gt; 볼록 면적)만 오류로 지워요.",
           K.idea("멀리 떨어진 값(<b>이상치</b>, Outlier)이 꼭 틀린 값은 아니에요. 키 큰 사람 무리에 농구 선수가 섞이면 통계적으로는 튀지만 잘못 잰 게 아니에요. 그래서 통계로는 <b>후보</b>만 고르고, 오류인지는 그 값이 가능한지로 따져요.",
                  "후보를 고르는 흔한 방법이 <b>IQR</b>(사분위 범위)이에요. 가운데 절반이 들어 있는 구간(25%~75%)의 폭을 재고, 그 1.5배보다 더 바깥이면 후보로 봐요. 평균과 표준편차를 쓰지 않아서, 멀리 떨어진 값 몇 개에 경계가 끌려가지 않아요.")
           + K.result("s5") + K.out("s5rows")
           + K.code_table([("df[\"Area\"].quantile([0.25, 0.75])", "25%, 75% 지점의 값 두 개 (<code>q1, q3 = …</code>로 나눠 받아요)"),
                           ("q1 - 1.5 * iqr, q3 + 1.5 * iqr", "후보 경계. 1.5는 Tukey가 상자 그림에서 쓴 관례예요"),
                           ("(조건1) | (조건2)", "둘 중 하나라도 <code>True</code>면 <code>True</code> (pandas에서는 <code>or</code> 대신 <code>|</code>, 조건마다 괄호)"),
                           ("g.transform(lambda s: s.quantile(0.25))", "품종마다 25% 값을 구해 행마다 자기 품종의 값이 오게")])
           + "<p>후보는 지우지 않고 남겨 뒀어요. 지우면 BOMBAY라는 품종 하나가 표에서 거의 사라져요. 오류는 정의(면적은 볼록 면적보다 클 수 없음)로 가려서 지웠어요.</p>"
           + K.more("Z-score", "평균에서 표준편차 몇 개만큼 떨어졌는지(<code>(x - 평균) / 표준편차</code>)로 고르는 방법도 있어요. 보통 절댓값 3을 넘으면 후보로 봐요. 분포가 종 모양에 가까울 때 잘 맞고, 이 표처럼 한쪽으로 긴 꼬리가 있으면 멀리 떨어진 값이 평균과 표준편차를 끌어당겨 경계가 흔들려요.",
                    "후보를 다루는 방법은 넷이에요. 남기기(진짜 값), 따로 빼 두기(나중에 확인), 지우기(오류가 확실할 때), 경계 값으로 자르기(Clipping, <code>s.clip(low, high)</code>). 자르면 행은 남지만 값이 바뀌어서, 어느 행을 잘랐는지 기록해 둬요.")),
]
practice = [
    ("원본은 그대로 두기", "고친 표는 새 파일로 저장하고 받은 파일은 덮어쓰지 않아요. 고치는 방법이 틀렸을 때 원본에서 다시 시작할 수 있어요. 받은 그대로 남기고 지문으로 확인하는 방법은 <a href=\"collection-pipeline.html\">수집 파이프라인</a>에서 다뤄요."),
    ("행 수 맞추기", f"단계마다 지운 행 수를 세어서, 받은 행 수 = 남은 행 수 + 지운 행 수가 맞는지 확인해요. 이 쪽에서는 {len(raw):,} = {len(clean):,} + {n_extra} + {len(broken)}이에요."),
    ("검사 규칙을 적어 두기", "열마다 자료형, 단위, 허용 범위, 빈 칸 허용 여부를 표(데이터 사전)로 적어 두면, 다음에 받은 표도 같은 기준으로 검사할 수 있어요. 규칙을 설정 파일로 빼 두고 검사 결과를 표로 남기는 일은 파이프라인을 만들 때 해요."),
    ("빈 값 표시가 여러 가지일 때", "<code>''</code>, <code>'-'</code>, <code>'N/A'</code>, <code>'없음'</code>, <code>-999</code>, <code>0</code>이 모두 값 없음일 수 있어요. 특히 <code>0</code>과 <code>-999</code>는 숫자라서 <code>to_numeric</code>을 통과해요. 열마다 값 없음 표시가 무엇인지 확인하고 <code>na_values</code>로 알려 줘요."),
    ("Excel 파일", "<code>pd.read_excel(경로, sheet_name=\"시트\")</code>로 읽어요. <code>openpyxl</code> 패키지가 필요해요. 셀 서식(천 단위 쉼표, 날짜)이 CSV로 내보낼 때 글자로 바뀌는 경우가 많아서, 이 쪽의 <code>Area</code> 같은 흠이 자주 생겨요."),
    ("대상이 많을 때", "모든 열을 하나씩 볼 수 없으면 열마다 자료형, 빈 칸 비율, 고유값 수, 최솟값, 최댓값을 한 표로 모아 보고 이상한 열부터 들여다봐요."),
]
libs = [("①", "<code>pd.read_csv</code>, <code>DataFrame.dtypes</code>, <code>isna()</code>, <code>describe()</code>, <code>value_counts()</code>", "읽기와 살펴보기 (pandas)"),
        ("②", "<code>pd.to_numeric(errors=)</code>, <code>.str.replace</code>, <code>.str.strip</code>, <code>.str.upper</code>", "자료형 바꾸기, 글자 다듬기"),
        ("③", "<code>duplicated(keep=)</code>, <code>drop_duplicates()</code>", "똑같은 행 찾기, 지우기"),
        ("④", "<code>groupby().median()</code>, <code>groupby().transform()</code>, <code>fillna()</code>, <code>math.pi</code>", "무리별 값, 빈 칸 채우기"),
        ("⑤", "<code>quantile()</code>, <code>drop()</code>", "사분위수, 행 지우기")]
K.build(ROOT / "topics" / "backend" / "clean-beans.html", title="표 살펴보고 고치기", h1="표 살펴보고 고치기: 자료형, 중복, 빈 값, 이상치", track="백엔드",
        crumb="백엔드 &gt; 데이터 전처리",
        one_line="받은 표는 먼저 <b>살펴보고</b>(자료형, 빈 칸, 요약), 자료형과 표기를 맞춘 뒤 <b>중복을 지우고 빈 칸을 채워요</b>. 멀리 떨어진 값은 <b>후보</b>일 뿐이라, 정의상 불가능한 값만 오류로 지워요.",
        why=why, whole=whole, steps=steps, code_file="examples/clean/clean_beans.py", practice=practice, libs=libs,
        next_rows=[("<a href=\"join-tables.html\">표 잇고 요약하기</a>", "고친 표를 다른 표와 합치고 묶기"), ("<a href=\"model-input.html\">모델 입력으로 바꾸기</a>", "고친 표를 모델이 읽는 숫자로"),
                   ("<a href=\"../model/stats-describe.html\">요약하고 추정하기</a>", "평균, 중앙값, 사분위수, 표준편차의 뜻"), ("<a href=\"data-formats.html\">데이터 형식</a>", "CSV가 자료형을 어떻게 짐작하는지")],
        sources=["다루는 범위: 2부 Day02 (2026-12-21) Structured Data Processing 중 Data Profiling, 자료형 변환, 결측(원인, 비율, 처리 방법에 따른 분포 변화), 중복, 이상치(IQR, Z-score, 처리 방법). 데이터 사전, 품질 관리 계획서, 검사 규칙 설정은 🛠️ 실제로 할 때에 정리했어요",
                 f"데이터: <a href=\"https://archive.ics.uci.edu/dataset/602/dry+bean+dataset\" target=\"_blank\">UCI Dry Bean Dataset</a> (CC BY 4.0). {escape(SRC['citation'])} {SRC['saved']}에 <code>examples/clean/save_dry_bean.py</code>로 받은 ARFF 원본을 <code>data/dry_bean.csv</code>로 옮겼어요(값은 그대로). <code>make_received.py</code>가 흠을 낸 사본 <code>dry_bean_received.csv</code>를 만들어요(seed 고정)",
                 "결과 값: <code>tools/pages/clean_beans.py</code>가 코드를 실제로 실행해 만든 <code>topics/backend/clean-beans-data.js</code>",
                 "공식 문서: <a href=\"https://pandas.pydata.org/docs/user_guide/missing_data.html\" target=\"_blank\">pandas Working with missing data</a>, <a href=\"https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html\" target=\"_blank\">pandas to_numeric</a>, <a href=\"https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.duplicated.html\" target=\"_blank\">pandas duplicated</a>, <a href=\"https://pandas.pydata.org/docs/user_guide/groupby.html#transformation\" target=\"_blank\">pandas groupby transform</a>"])
print("ok")
