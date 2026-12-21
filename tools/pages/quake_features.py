"""백엔드 > 데이터 전처리 > 모델 입력으로 바꾸기 (2부 Day02 2026-12-21).
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/pages/quake_features.py   (몇 초)
핵심 질문: 사람이 읽는 표를 모델이 읽는 숫자 표로 바꾸려면? (STYLE.md 4.1: Feature 정의서는 🛠️로)
데이터: examples/features/data/usgs_pages/ (USGS 응답 네 쪽 복사본). 출처는 examples/features/source.md.
"""
from html import escape
from importlib.metadata import version
from pathlib import Path
import sys

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "features"
FILE = "quake_features.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
wd = S.workdir(EX)
ns = S.run(code, 5, wd, filename=FILE)
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731

q = ns["q"]
outs = {}

# ---------- 왜 ----------
cols = ["time", "mag", "magType", "sig", "lat", "lon", "depth_km", "region"]
noto = q["mag"].idxmax()
rows = [0, noto, ns["ref"]]
fmt = lambda col, v: (f"{v:%Y-%m-%d %H:%M}" if col == "time" else f"{v:.2f}" if col in ("lat", "lon") else f"{v:g}" if isinstance(v, float) else escape(str(v)))  # noqa: E731
outs["why"] = S.table(f"지진 표 q ({len(q)}행) 중 세 행", cols, [[fmt(col, q.loc[i, col]) for col in cols] for i in rows],
                      ["<code>time</code>은 UTC 시각, <code>mag</code>는 규모, <code>magType</code>은 규모를 잰 방법(<a href=\"join-tables.html\">표 잇고 요약하기</a> ②), <code>depth_km</code>는 진원 깊이예요.",
                       "<code>sig</code>는 USGS가 매긴 중요도 점수(0~1000 이상)예요. 규모, 느낀 사람 신고, 피해 추정으로 계산해요. ⑤에서 다시 나와요.",
                       f"두 번째 행이 1월 1일 일본 노토 반도 지진(규모 {q.loc[noto, 'mag']})이고, 세 번째 행은 ③에서 기준으로 쓰는 통가 근처 지진이에요."])

# ---------- ① ----------
S.claim(q.loc[0, "hour"] == 0 and abs(q.loc[0, "hour_cos"] - 1) < 1e-9, "① 첫 지진은 0시")
d_raw = abs(23 - 0)
d_circle = float(np.hypot(np.sin(2 * np.pi * 23 / 24) - 0, np.cos(2 * np.pi * 23 / 24) - 1))
d_noon = float(np.hypot(np.sin(np.pi) - 0, np.cos(np.pi) - 1))
outs["s1"] = S.table("① 시각에서 만든 열 (처음 세 지진)", ["time (UTC)", "hour", "weekday", "hour_sin", "hour_cos"],
                     [[f"{r.time:%m-%d %H:%M}", r.hour, r.weekday, f"{r.hour_sin:.3f}", f"{r.hour_cos:.3f}"] for r in q.head(3).itertuples()],
                     ["<code>hour</code>와 <code>weekday</code>는 시각에서 떼어 낸 정수예요. 2024년 1월 1일은 월요일이라 <code>weekday</code>가 0이에요.",
                      f"<code>hour</code>만 쓰면 23시와 0시의 차이가 {d_raw}으로, 하루에서 가장 먼 사이처럼 보여요. 실제로는 한 시간 차이예요. 원 위의 점(<code>hour_sin</code>, <code>hour_cos</code>)으로 바꾸면 23시와 0시 사이 거리가 {d_circle:.2f}, 0시와 12시 사이가 {d_noon:.2f}(원의 지름)예요."])

# ---------- ② ----------
codes, onehot, regions, top = ns["codes"], ns["onehot"], ns["regions"], ns["top"]
cats = list(q["magType"].astype("category").cat.categories)
S.claim(cats == sorted(q["magType"].unique()) and onehot.sum(axis=1).eq(1).all() and regions.shape[1] == 6, "② 번호는 알파벳순, one-hot은 행마다 1이 하나, 지역 열은 6개")
outs["s2"] = S.table("② 같은 지진 세 개를 두 방식으로", ["magType", "codes (번호 하나)"] + list(onehot.columns),
                     [[c(q.loc[i, "magType"]), int(codes[i])] + [int(onehot.loc[i, col]) for col in onehot.columns] for i in [0, noto, q.index[q["magType"] == "mwr"][0]]],
                     [f"번호 방식은 알파벳순으로 {', '.join(f'{k}={i}' for i, k in enumerate(cats))}을 줘요. 모델은 이 번호를 크기로 읽어서 <code>mww</code>(3)가 <code>mb</code>(0)의 세 배라거나, <code>mwb</code>와 <code>mwr</code>의 평균이 둘 사이 어딘가라고 볼 수 있어요. 순서가 없는 종류에는 맞지 않아요.",
                      f"<b>One-hot</b>은 종류마다 열을 하나씩 만들고 해당하는 열에만 1을 넣어요. 행마다 1이 하나라서 크기나 순서가 생기지 않아요. 종류가 {len(cats)}개라 열이 {onehot.shape[1]}개예요."])
rc = q["region5"].value_counts()
outs["s2region"] = S.box("② 지역은 많이 나온 다섯 곳만 열로", [
    (f"q['region'].nunique() → {q['region'].nunique()}", 1),
    (f"q['region5'].value_counts() → {rc.to_dict()}", 2),
    (f"regions.shape → {regions.shape}", 3),
], [f"지역 이름이 {q['region'].nunique()}가지예요. 그대로 One-hot을 하면 열이 {q['region'].nunique()}개가 되고, 대부분은 한두 번만 1이에요. 한 번 나온 지역의 열은 모델이 배울 거리가 거의 없어요.",
    f"많이 나온 다섯 곳 말고는 <code>기타</code>로 묶었어요. <code>기타</code>가 {int(rc['기타'])}건이에요.",
    "열이 6개가 됐어요."])

# ---------- ③ ----------
X, scaled, ref, nr, nsc = ns["X"], ns["scaled"], ns["ref"], ns["near_raw"], ns["near_scaled"]
S.claim(X["depth_km"].std() > 100 * X["mag"].std() and q.loc[nr, "mag"].min() < q.loc[nsc, "mag"].min() and abs(scaled.mean()).max() < 1e-9, "③ 깊이의 퍼짐이 100배 넘게 크고, 맞추면 규모가 비슷한 이웃이 온다")
outs["s3"] = S.table(f"③ 통가 근처 지진(규모 {q.loc[ref, 'mag']}, 깊이 {q.loc[ref, 'depth_km']:.0f} km)과 가장 가까운 셋", ["", "가장 가까운 셋 (규모, 깊이 km, 지역)"], [
    ["원래 값으로 (<code>near_raw</code>)", "<br>".join(f"<span class=\"bad\">{q.loc[i, 'mag']}</span>, {q.loc[i, 'depth_km']:.0f}, {escape(q.loc[i, 'region'])}" for i in nr)],
    ["맞춘 값으로 (<code>near_scaled</code>)", "<br>".join(f"<b>{q.loc[i, 'mag']}</b>, {q.loc[i, 'depth_km']:.0f}, {escape(q.loc[i, 'region'])}" for i in nsc)],
], [f"원래 값의 표준편차는 규모 {X['mag'].std():.2f}, 깊이 {X['depth_km'].std():.1f}예요. 두 값으로 거리를 재면 깊이 차이가 거의 전부라서, 깊이만 비슷하고 규모는 {q.loc[nr, 'mag'].min()}까지 작은 지진이 가깝다고 나와요.",
    f"열마다 평균을 빼고 표준편차로 나누면 두 열이 같은 크기로 거리에 들어가요. 이 지진은 맞춘 값으로 규모 {scaled.loc[ref, 'mag']:.2f}, 깊이 {scaled.loc[ref, 'depth_km']:.2f}예요(평균에서 표준편차 몇 개만큼 떨어졌나). 이제 규모가 {q.loc[nsc, 'mag'].min()}~{q.loc[nsc, 'mag'].max()}인 지진이 이웃이에요."])

# ---------- ④ ----------
e = q["energy_j"]
ratio = e[noto] / e[q["mag"].idxmin()]
S.claim(abs(ratio - 10 ** (1.5 * (q["mag"].max() - q["mag"].min()))) / ratio < 1e-9, "④ 에너지 비 = 10^(1.5 × 규모 차)")
outs["s4"] = S.box("④ 새로 만든 두 열", [
    (f"q.loc[[최소 규모, 노토], 'energy_j'] → {e[q['mag'].idxmin()]:.2e} J, {e[noto]:.2e} J", 1, "newf"),
    (f"규모 {q['mag'].min()}와 {q['mag'].max()}의 에너지 비 → {ratio:,.0f}배", 2),
    (f"q['shallow'].mean() → {q['shallow'].mean():.3f}", 3, "newf"),
], [f"<code>2.0e+11</code>은 2.0 × 10¹¹이에요. 규모는 이미 로그 눈금이라, 규모 {q['mag'].min()}와 {q['mag'].max()}는 숫자로는 {q['mag'].max() - q['mag'].min():.1f} 차이지만 에너지로는 이만큼 달라요.",
    "규모가 1 커지면 에너지는 약 32배(10^1.5), 2 커지면 1,000배예요. 모델이 '얼마나 큰 일이었나'를 보게 하려면 규모 그대로보다 에너지(또는 그 로그)가 맞는 경우가 있어요.",
    f"깊이 70 km 미만인 얕은 지진이 {q['shallow'].mean():.1%}예요. 깊이를 그대로 두지 않고 지진학에서 쓰는 경계로 나눈 열이에요."])

# ---------- ⑤ ----------
scores, always_small, y, test = ns["scores"], ns["always_small"], ns["y"], ns["test"]
k_sig, k_type, k_loc = list(scores)
S.claim(scores[k_sig] == 1.0 and scores[k_loc] <= always_small + 1e-9 and always_small < scores[k_type] < 1.0, "⑤ sig만으로 다 맞히고, 위치와 깊이는 모두 작다고 답하는 것과 같고, magType은 그 사이")
outs["s5"] = S.table(f"⑤ 입력마다 '규모 5.0 이상인가'를 맞힌 비율 (평가용 {len(test)}건)", ["입력", "맞힌 비율"], [
    [f"{k_sig}", f"<span class=\"bad\">{scores[k_sig]:.3f}</span>"],
    [f"{k_type}", f"<span class=\"bad\">{scores[k_type]:.3f}</span>"],
    [f"{k_loc}", f"{scores[k_loc]:.3f}"],
    ["(아무 입력 없이) 모두 5.0 미만이라고 답하면", f"{always_small:.3f}"],
], [f"<code>sig</code> 하나로 평가용 지진을 모두 맞혔어요. <code>sig</code>는 규모로 계산한 점수라서, 규모를 맞히라는 문제에 규모를 슬쩍 알려 준 셈이에요. 지진이 막 났을 때는 <code>sig</code>가 아직 없어서 이 모델은 실제로 쓸 수 없어요.",
    f"<code>magType</code>도 {scores[k_type]:.3f}로 기준보다 높아요. 큰 지진은 <code>mww</code>로 다시 재기 때문에(<a href=\"join-tables.html\">표 잇고 요약하기</a> ⑤), 규모 종류에도 규모가 묻어 있어요.",
    f"지진 전에 알 수 있는 위치와 깊이로는 {scores[k_loc]:.3f}이에요. 평가용 {len(test)}건 중 {int((~y[test]).sum())}건이 5.0 미만이라, 모두 작다고만 답해도 {always_small:.3f}이에요. 이 정도가 정직한 출발점이에요."])

flow = [[1, "시각", "hour, sin과 cos", "23시와 0시는 가깝게"], [2, "범주", "get_dummies", "번호 대신 열"], [3, "범위", "StandardScaler", "깊이에 묻히지 않게"],
        [4, "파생", "에너지, 얕은 지진", "뜻이 드러나게"], [5, "누수", "sig, magType", "답이 묻은 열 빼기"]]
model_cols = ["hour_sin", "hour_cos", "lat", "lon", "depth_km", "shallow"] + list(regions.columns)
outs["final"] = S.table("모든 단계를 실행한 뒤", ["단계", "결과"], [
    ["① 시각", "<code>hour</code>, <code>weekday</code>, <code>hour_sin</code>, <code>hour_cos</code>"],
    ["② 범주", f"<code>magType</code> → 열 {onehot.shape[1]}개, 지역 {q['region'].nunique()}가지 → 열 {regions.shape[1]}개"],
    ["③ 범위", f"규모와 깊이를 평균 0, 표준편차 1로"],
    ["④ 파생", "<code>energy_j</code>(나온 에너지), <code>shallow</code>(70 km 미만)"],
    ["⑤ 누수", f"<code>sig</code>만으로 {scores[k_sig]:.3f}: 입력에서 빼야 할 열. 지진 전에 알 수 있는 열만 남기면 {len(model_cols)}열"],
])
env = ", ".join([f"Python {sys.version.split()[0]}", f"pandas {version('pandas')}", f"numpy {version('numpy')}", f"scikit-learn {version('scikit-learn')}"])
S.save(ROOT / "topics" / "backend" / "model-input-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": env})

why = f"""<p>모델은 숫자만 읽어요. 시각, 종류 이름 같은 값은 숫자로 바꿔야 하고, 숫자라도 범위가 크게 다르면 큰 열이 작은 열을 덮어요. 그리고 표에 있다고 다 넣으면 안 돼요. 답을 미리 알려 주는 열이 섞이면 시험 점수는 높은데 실제로는 못 쓰는 모델이 돼요.</p>
<p>이 쪽의 예제는 <a href="join-tables.html">표 잇고 요약하기</a>와 같은 <b>2024년 1월 첫 주의 규모 4.5 이상 지진 {len(q)}건</b>이에요. USGS 지진 API의 실제 응답을 표로 펼쳤어요.</p>
{K.out("why")}
<p>하고 싶은 일은 <b>이 표를 '규모 5.0 이상인가'를 맞히는 모델의 입력으로 바꾸는 것</b>이에요. 시각과 종류를 숫자로 바꾸고, 범위를 맞추고, 뜻이 드러나는 열을 더하고, 넣으면 안 되는 열을 걸러요.</p>"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "시각에서 시와 요일을 떼어 내고, 시는 원 위의 점(sin, cos)으로도 바꿔요. 그래야 23시와 0시가 가깝게 보여요.",
           K.idea("시각(<code>2024-01-01 07:10</code>)은 그대로는 모델에 못 넣어요. 하루 중 몇 시인지, 무슨 요일인지처럼 뜻이 있는 조각으로 떼어 내 숫자로 써요.",
                  "시와 요일은 돌고 도는 값이에요. 시계 문자판처럼 23시 다음이 0시예요. 그런데 숫자로는 23과 0이 가장 멀어요. 문자판 위의 점 위치(가로 sin, 세로 cos)로 바꾸면 23시와 0시가 이웃이 돼요.")
           + K.result("s1")
           + K.code_table([("q[\"time\"].dt.hour", "시각 열에서 시만 (<code>.dt</code>는 날짜 시각 열의 기능 모음)"),
                           ("dt.dayofweek", "요일 번호. 월요일 0, 일요일 6"),
                           ("np.sin(2 * np.pi * q[\"hour\"] / 24)", "24시간을 한 바퀴(2π)로 보고 그 각도의 sin")])
           + K.more("시간대", "여기서 시는 UTC 기준이에요. 일본 지진의 현지 시각이 궁금하면 <code>dt.tz_convert(\"Asia/Tokyo\")</code>로 바꾼 뒤에 떼어 내요. 사람의 생활(출퇴근, 주말)과 관계있는 값을 만들 때는 현지 시각이 맞아요. 시간대를 바꾸면 날짜가 달라지는 예는 <a href=\"join-tables.html\">표 잇고 요약하기</a> ⑤에 있어요.")),
    K.step(2, names[2], f"규모 종류는 번호 하나 대신 종류마다 열을 만들어요(One-hot). 지역 {q['region'].nunique()}가지는 많이 나온 다섯 곳만 열로 두고 나머지는 하나로 묶어요.",
           K.idea("종류 이름을 숫자로 바꾸는 가장 쉬운 방법은 번호를 붙이는 거예요(mb=0, mwb=1, …). 그런데 모델은 번호를 크기로 읽어요. 순서가 없는 종류에 번호를 붙이면 없던 순서와 거리가 생겨요.",
                  "<b>One-hot</b>은 종류마다 '이 종류인가?'를 묻는 열을 하나씩 만들어 0과 1로 답해요. 순서가 생기지 않는 대신 종류 수만큼 열이 늘어요. 그래서 종류가 너무 많으면 드문 것들을 하나로 묶어요.")
           + K.result("s2") + K.out("s2region")
           + K.code_table([("astype(\"category\").cat.codes", "범주 자료형으로 바꾼 뒤 각 값의 번호 (범주는 알파벳순으로 정해져요)"),
                           ("pd.get_dummies(..., prefix=\"magType\", dtype=int)", "종류마다 <code>magType_종류</code> 열, 해당하면 1"),
                           ("q[\"region\"].where(조건, \"기타\")", "조건이 <code>True</code>인 칸은 그대로, 아니면 <code>\"기타\"</code>")])
           + K.more("순서가 있는 범주", "등급(낮음, 보통, 높음)처럼 순서가 있는 범주는 번호를 붙여도 돼요. 이때는 알파벳순이 아니라 뜻의 순서로 정해 줘요: <code>pd.Categorical(s, categories=[\"낮음\", \"보통\", \"높음\"], ordered=True).codes</code>. 모델을 만들 때는 학습용 표에서 정한 종류 목록을 평가용과 실제 데이터에도 똑같이 써요. scikit-learn의 <code>OneHotEncoder(handle_unknown=\"ignore\")</code>는 학습 때 없던 종류가 오면 모든 열을 0으로 둬요.")),
    K.step(3, names[3], f"규모와 깊이를 평균 0, 표준편차 1로 맞춰요. 맞추지 않으면 거리가 깊이로만 정해져서, 규모 {q.loc[ref, 'mag']} 지진의 이웃으로 규모 {q.loc[nr, 'mag'].min()} 지진이 나와요.",
           K.idea("거리를 재는 모델(KNN, K-Means)이나 경사 하강법으로 배우는 모델은 열의 크기에 민감해요. 깊이는 수백 km씩 차이 나고 규모는 1 안팎으로 차이 나서, 그대로 더하면 규모 차이는 거의 안 보여요.",
                  "<b>Scaling</b>은 열마다 같은 자로 다시 재는 거예요. <b>표준화</b>(StandardScaler)는 평균을 빼고 표준편차로 나눠서 '평균에서 표준편차 몇 개만큼 떨어졌나'로 바꿔요. 그러면 모든 열이 비슷한 크기로 거리에 들어가요.")
           + K.result("s3")
           + K.code_table([("StandardScaler().fit_transform(X)", "열마다 평균과 표준편차를 구하고(<code>fit</code>) 그걸로 바꿔요(<code>transform</code>). 결과는 numpy 배열이라 다시 표로 감싸요"),
                           ("(X - X.loc[ref]).pow(2).sum(axis=1).pow(0.5)", "기준 행과의 유클리드 거리: 열마다 차이를 제곱해 더하고 제곱근"),
                           (".nsmallest(4).index[1:]", "가장 작은 넷 중 첫째(자기 자신, 거리 0)를 빼고 셋")])
           + K.more("다른 Scaling", "<code>MinMaxScaler</code>는 최솟값을 0, 최댓값을 1로 맞춰요. 범위가 정해진 값(픽셀 0~255)에 맞지만, 멀리 떨어진 값 하나가 있으면 나머지가 좁은 구간에 몰려요. <code>RobustScaler</code>는 중앙값과 IQR로 맞춰서 멀리 떨어진 값의 영향을 덜 받아요. 트리 모델은 값의 순서만 보고 나누어서 Scaling이 필요 없어요.")),
    K.step(4, names[4], f"규모에서 나온 에너지(J)와, 얕은 지진(70 km 미만)인지를 새 열로 만들어요. 규모 {q['mag'].min()}와 {q['mag'].max()}의 에너지는 {ratio:,.0f}배 차이예요.",
           K.idea("있는 열을 계산해 뜻이 더 잘 드러나는 열을 만드는 것을 <b>Feature Engineering</b>(파생 변수 만들기)이라고 해요. 모델이 스스로 찾기 어려운 관계를 사람이 아는 지식으로 미리 계산해 줘요.",
                  "규모는 로그 눈금이라 1 차이가 에너지로는 약 32배예요. 그리고 같은 규모라도 얕은 지진이 땅 위를 더 세게 흔들어요. 이 두 가지를 열로 만들어 두면, 모델이 '얼마나 큰 일이었나'를 더 직접 볼 수 있어요.")
           + K.result("s4")
           + K.code_table([("10 ** (1.5 * q[\"mag\"] + 4.8)", "규모 M의 지진이 낸 에너지(J). log₁₀E = 1.5M + 4.8 (Gutenberg와 Richter의 식)"),
                           ("(q[\"depth_km\"] < 70).astype(int)", "조건의 <code>True</code>/<code>False</code>를 1/0으로")])
           + "<p>70 km는 지진학에서 얕은 지진(0~70 km), 중간 깊이(70~300 km), 깊은 지진(300~700 km)을 나누는 경계예요. 경계를 데이터에서 고르지 않고 이미 쓰이는 기준을 썼어요.</p>"),
    K.step(5, names[5], f"입력마다 같은 방법으로 '규모 5.0 이상인가'를 맞혀 봐요. <code>sig</code> 하나로 {scores[k_sig]:.3f}을 맞히는데, 그건 답이 묻은 열이라서예요.",
           K.idea("<b>Data Leakage</b>(데이터 누수)는 실제로 예측할 때는 알 수 없는 정보가 학습 입력에 섞이는 거예요. 시험 문제지에 답이 적혀 있으면 점수는 높지만 실력은 없는 것과 같아요.",
                  "가려내는 질문은 하나예요. <b>'예측하는 순간에 이 값을 알 수 있나?'</b> 규모를 맞히려는 순간에는 규모로 계산한 점수(<code>sig</code>)도, 큰 지진이라 다시 잰 규모 종류(<code>magType</code>)도 아직 없어요.")
           + K.result("s5")
           + K.code_table([("train_test_split(q.index, test_size=0.3, random_state=0, stratify=y)", "행 번호를 학습용 70%, 평가용 30%로. <code>stratify=y</code>는 두 쪽의 5.0 이상 비율을 같게"),
                           ("DecisionTreeClassifier(max_depth=1)", "질문 하나(어떤 열이 어떤 값보다 큰가)로 둘로 나누는 가장 작은 나무"),
                           ("(~y[test]).mean()", "<code>~</code>는 <code>True</code>/<code>False</code>를 뒤집기. 평가용 중 5.0 미만의 비율")])
           + "<p>점수가 너무 좋으면 먼저 누수를 의심해요. 어떤 열 하나로 거의 다 맞힌다면, 그 열이 답에서 나온 건 아닌지 확인해요.</p>"
           + K.more("나누기 전에 계산하는 누수", "③의 <code>StandardScaler</code>는 표 전체로 평균과 표준편차를 구했어요. 모델을 평가할 때는 학습용으로만 <code>fit</code>하고 평가용에는 <code>transform</code>만 해야 해요. 평가용의 평균이 학습에 스며들면 평가 점수가 실제보다 좋게 나와요. 빈 칸을 평균으로 채울 때, 드문 종류를 묶을 때도 같아요. scikit-learn의 <code>Pipeline</code>으로 묶으면 나눈 뒤에 학습용으로만 계산해요(<a href=\"../model/ml-regression-classification.html\">회귀와 분류</a> ③).",
                    "시간이 있는 데이터는 무작위로 나누지 않고 시간으로 나눠요. 과거로 배우고 미래로 평가해야 실제로 쓸 때와 같아요. 무작위로 나누면 같은 날 여진들이 학습용과 평가용에 나뉘어 들어가, 모델이 그날의 사정을 미리 알게 돼요.")),
]
practice = [
    ("열마다 정의 적기", "새로 만든 열마다 이름, 계산식, 단위, 언제 알 수 있는 값인지를 표(Feature 정의서)로 적어요. ⑤의 질문 '예측하는 순간에 알 수 있나'를 열마다 답해 두면 누수를 미리 막아요."),
    ("학습 때 정한 것 저장", "One-hot의 종류 목록, Scaler의 평균과 표준편차, '기타'로 묶은 기준은 학습용 데이터로 정하고 저장해서, 실제로 예측할 때 똑같이 써요. 예측 때 다시 계산하면 같은 값이 다른 숫자로 바뀌어요."),
    ("단위 바꾸기", "단위를 바꾼 열은 이름에 단위를 붙여요(<code>depth_km</code>, <code>energy_j</code>). 같은 열에 km와 m가 섞이면 Scaling을 해도 고쳐지지 않아요."),
    ("날짜 시각 읽기", "<code>pd.to_datetime(s, format=\"%Y-%m-%d %H:%M\", errors=\"raise\")</code>처럼 형식을 적어 주면 <code>01/02</code>가 1월 2일인지 2월 1일인지 헷갈리지 않고, 형식이 다른 칸은 바로 오류가 나요."),
    ("범주가 아주 많을 때", "우편번호, 상품 번호처럼 종류가 수천 개면 One-hot 대신 빈도로 바꾸거나(종류마다 나온 횟수), 많이 나온 것만 열로 두고 나머지를 묶어요. 종류마다 정답 평균으로 바꾸는 방법(target encoding)은 누수가 생기기 쉬워서 학습용 안에서 나눠 계산해요."),
]
libs = [("①", "<code>Series.dt.hour</code>, <code>.dt.dayofweek</code>, <code>np.sin</code>, <code>np.cos</code>", "시각 조각 떼기, 원 위의 점으로 (pandas, numpy)"),
        ("②", "<code>astype(\"category\").cat.codes</code>, <code>pd.get_dummies</code>, <code>Series.where</code>", "번호 붙이기, One-hot, 드문 종류 묶기"),
        ("③", "<code>StandardScaler.fit_transform</code>, <code>nsmallest</code>", "표준화 (scikit-learn), 가장 가까운 행"),
        ("④", "<code>astype(int)</code>", "조건을 0과 1로"),
        ("⑤", "<code>train_test_split</code>, <code>DecisionTreeClassifier</code>, <code>score</code>", "나누기, 질문 하나짜리 나무, 맞힌 비율 (scikit-learn)")]
K.build(ROOT / "topics" / "backend" / "model-input.html", title="모델 입력으로 바꾸기", h1="모델 입력으로 바꾸기: 시각, 범주, Scaling, 파생 변수, 누수", track="백엔드",
        crumb="백엔드 &gt; 데이터 전처리",
        one_line="시각은 뜻 있는 숫자 조각으로, 순서 없는 범주는 <b>One-hot</b>으로, 크기가 다른 숫자는 <b>Scaling</b>으로 맞추고, 아는 지식으로 <b>파생 변수</b>를 만들어요. 예측하는 순간에 알 수 없는 열은 <b>누수</b>라서 빼요.",
        why=why, whole=whole, steps=steps, code_file="examples/features/quake_features.py", practice=practice, libs=libs,
        next_rows=[("<a href=\"join-tables.html\">표 잇고 요약하기</a>", "같은 지진 표를 잇고 붙이고 묶기"), ("<a href=\"clean-beans.html\">표 살펴보고 고치기</a>", "넣기 전에 자료형, 중복, 빈 값, 이상치"),
                   ("<a href=\"../model/ml-regression-classification.html\">회귀와 분류</a>", "전처리를 Pipeline으로 묶어 나눈 뒤에 계산하기"), ("<a href=\"../model/ml-metrics-clustering.html\">평가지표, 특성 설계, 군집</a>", "치우친 값을 로그로 펴기, 거리로 묶기")],
        sources=["다루는 범위: 2부 Day02 (2026-12-21) Structured Data Processing 중 Data Transformation과 Feature Engineering: 날짜와 시간 변환, Categorical Encoding, Scaling, 파생 변수, Data Leakage. Feature 정의서는 🛠️ 실제로 할 때에 정리했어요",
                 "데이터: USGS FDSN Event API 응답 (퍼블릭 도메인). 2024-01-01~2024-01-08, 규모 4.5 이상. <a href=\"api-collection.html\">API로 수집하기</a>의 스냅샷(2026-12-20 저장)을 <code>examples/features/data/usgs_pages/</code>로 복사했어요. <code>sig</code>의 뜻은 <a href=\"https://earthquake.usgs.gov/data/comcat/data-eventterms.php#sig\" target=\"_blank\">USGS ComCat 용어 설명</a>",
                 "결과 값: <code>tools/pages/quake_features.py</code>가 코드를 실제로 실행해 만든 <code>topics/backend/model-input-data.js</code>",
                 "공식 문서: <a href=\"https://pandas.pydata.org/docs/reference/api/pandas.get_dummies.html\" target=\"_blank\">pandas get_dummies</a>, <a href=\"https://scikit-learn.org/stable/modules/preprocessing.html\" target=\"_blank\">scikit-learn Preprocessing data</a>, <a href=\"https://scikit-learn.org/stable/common_pitfalls.html#data-leakage\" target=\"_blank\">scikit-learn Common pitfalls: Data leakage</a>, <a href=\"https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity\" target=\"_blank\">USGS Magnitude, Energy Release, and Shaking Intensity</a>"])
print("ok")
