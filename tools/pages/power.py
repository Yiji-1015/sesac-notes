"""모델 > 순서 모델과 Transformer > 내일 전력 소비량 예측하기 (2부 Day08 2026-12-30).
실행: practice_assignment/.venv/Scripts/python.exe tools/pages/power.py   (CPU로 30초쯤)
핵심 질문: 지난 기록으로 내일의 값을 맞히고, 그 예측이 쓸 만한지 어떻게 확인할까?
데이터: examples/power/data/power.csv (Open Power System Data를 하루 단위로 모은 jenfly/opsd, MIT License)
"""
from importlib.metadata import version
from pathlib import Path
import shutil
import sys

import matplotlib
import numpy as np
import pandas as pd
import torch

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
plt.rcParams["font.family"] = ["Malgun Gothic", "DejaVu Sans"]
ROOT = K.ROOT
EX = ROOT / "examples" / "power"
IMG = ROOT / "topics" / "model" / "img" / "power"
IMG.mkdir(parents=True, exist_ok=True)
FILE = "power_forecast.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
work = S.workdir(EX)
ns = S.run(code, 6, work, filename=FILE)
df, gwh, train, valid, test, mae, X, X2, pred, pred2, holiday, error, worst = (ns[k] for k in ("df", "gwh", "train", "valid", "test", "mae", "X", "X2", "pred", "pred2", "holiday", "error", "worst"))
date = df["date"]
at = {d.strftime("%Y-%m-%d"): i for i, d in enumerate(date)}
WD = "월화수목금토일"
day = lambda d: f"{d:%Y-%m-%d} ({WD[d.dayofweek]})"  # noqa: E731
outs = {}


def save(fig, name):
    fig.tight_layout()
    fig.savefig(IMG / name, dpi=130)
    plt.close(fig)
    return f"img/power/{name}"


# ---------- 왜 ----------
a, b = at["2016-04-04"], at["2016-05-15"] + 1
fig, ax = plt.subplots(figsize=(9, 3.4))
ax.plot(date[a:b], gwh[a:b], color="#6d3bea", marker="o", ms=4)
we = [i for i in range(a, b) if date[i].dayofweek >= 5]
ax.scatter(date[we], gwh[we], color="#f97316", zorder=3, s=34, label="토요일, 일요일")
asc = at["2016-05-05"]
ax.annotate("5월 5일 (목)", (date[asc], gwh[asc]), xytext=(0, -24), textcoords="offset points", ha="center", fontsize=9)
ax.set_ylabel("하루 소비량 (GWh)")
ax.grid(alpha=.25)
ax.legend(fontsize=9)
S.claim(gwh[asc] < gwh[asc - 1] - 200 and date[asc].dayofweek == 3, "5월 5일은 목요일인데도 크게 줄었다")
outs["data"] = S.images("독일의 하루 전력 소비량, 2016년 봄 6주", [(save(fig, "weeks.png"), "주황 점은 주말")],
                        [f"전체 기록은 {date.iloc[0]:%Y-%m-%d}부터 {date.iloc[-1]:%Y-%m-%d}까지 {len(df):,}일이에요.",
                         "평일에는 높고 주말에는 낮은 모양이 매주 되풀이돼요. 그런데 5월 5일은 목요일인데도 일요일만큼 낮아요. 이 날은 ⑤에서 다시 나와요."])

# ---------- ① ----------
outs["s1"] = S.box("① 나눈 날짜와 기준선", [f"train → 2006~2014년, {train.sum():,}일", f"valid → 2015~2016년, {valid.sum()}일", f"test → 2017년, {test.sum()}일", (f"base_mae (valid) → {ns['base_mae']:.1f}", 1)],
                   [f"7일 전 값을 그대로 답하면 하루에 평균 {ns['base_mae']:.1f} GWh 틀려요. 하루 소비량이 평균 {ns['mean']:,.0f} GWh쯤이니 {ns['base_mae'] / ns['mean']:.1%}예요. <b>앞으로 만드는 모델은 이보다 나아야 해요.</b>"])
yesterday = df["gwh"].shift(1).to_numpy()
S.claim(mae(yesterday, valid) > 1.8 * ns["base_mae"], "어제 값은 지난주 값보다 두 배쯤 틀린다")
outs["t1"] = S.table("무엇을 그대로 답할까 (valid)", ["답", "평균 오차 (GWh)"], [["어제 값", f"{mae(yesterday, valid):.1f}"], ["<b>7일 전 값</b>", f"<b>{ns['base_mae']:.1f}</b>"]],
                     ["어제 값은 월요일과 토요일마다 크게 틀려요. 일요일 값으로 월요일을, 금요일 값으로 토요일을 답하니까요. 요일이 같은 7일 전이 훨씬 나아요."])

# ---------- ② ----------
t0 = 28
S.claim(X.shape == (len(df), 28, 3) and np.allclose(X[t0], ns["days"][0:28]), "X[28]은 0~27일")
outs["s2"] = S.box("② 입력 한 묶음", [(f"X.shape → {X.shape}", 1), (f"X[28] → {date[0]:%Y-%m-%d} ~ {date[27]:%Y-%m-%d} (28일)", 2), f"맞힐 값 gwh[28] → {date[28]:%Y-%m-%d}의 {gwh[28]:,.0f}", f"fit_days.sum() → {ns['fit_days'].sum():,}"],
                   ["(날 수, 28일, 하루마다 숫자 3개)예요. 숫자 3개는 표준화한 소비량, 요일의 사인, 요일의 코사인이에요.", "입력의 마지막 날 바로 다음 날이 정답이에요. 정답인 1월 29일 값은 입력에 없어요."])
outs["dow"] = S.table("요일을 원 위의 자리로", ["요일", "번호", "사인", "코사인"], [[WD[i], i, f"{np.sin(2 * np.pi * i / 7):.2f}", f"{np.cos(2 * np.pi * i / 7):.2f}"] for i in (0, 1, 5, 6)],
                      ["번호로만 쓰면 일요일(6)과 월요일(0)이 가장 멀어요. 원 위에 놓으면 일요일과 월요일이 월요일과 화요일만큼 가까워져요."])

# ---------- ③ ④ ----------
S.claim(ns["trees_mae"] < ns["ridge_mae"] < ns["base_mae"], "트리 < Ridge < 기준선")
outs["s3"] = S.box("③ valid 평균 오차 (GWh)", [f"기준선 → {ns['base_mae']:.1f}", f"ridge_mae → {ns['ridge_mae']:.1f}", (f"trees_mae → {ns['trees_mae']:.1f}", 1)],
                   ["숫자 84개를 한 줄로 펼쳐 주기만 했는데 기준선의 절반으로 줄었어요. 신경망이 이겨야 할 상대는 기준선이 아니라 이 트리 모델이에요."])
S.claim(ns["trees_mae"] < 0.55 * ns["base_mae"], "트리는 기준선의 절반")
h = ns["history"]
lstm_runs, lstm2_runs, t_runs, t2_runs = [ns["lstm_mae"]], [ns["lstm2_mae"]], [mae(pred, test)], [mae(pred2, test)]
for sd in (1, 2, 3):
    p1, p2 = ns["predict"](ns["fit"](X, seed=sd)[0], X), ns["predict"](ns["fit"](X2, seed=sd)[0], X2)
    lstm_runs.append(mae(p1, valid)); lstm2_runs.append(mae(p2, valid)); t_runs.append(mae(p1, test)); t2_runs.append(mae(p2, test))  # noqa: E702
S.claim(all(abs(v - ns["trees_mae"]) < 1.2 for v in lstm_runs), "④ LSTM은 네 번 모두 트리와 1.2 GWh 안쪽 차이")
best = int(np.argmin(h)) + 1
outs["s4"] = S.box("④ LSTM 20바퀴 (valid 평균 오차)", [f"1바퀴 → {h[0]:.1f}", f"5바퀴 → {h[4]:.1f}", (f"{best}바퀴 → {h[best - 1]:.1f}  ← 가장 좋음", 1), f"20바퀴 → {h[-1]:.1f}", (f"lstm_mae → {ns['lstm_mae']:.1f}   (trees_mae → {ns['trees_mae']:.1f})", 2)],
                   ["바퀴마다 오르내려서, 마지막이 아니라 valid가 가장 좋았던 때의 모델을 남겼어요.",
                    f"<b>트리 모델과 거의 같아요.</b> seed를 바꿔 네 번 해 봐도 {min(lstm_runs):.1f}~{max(lstm_runs):.1f}{K.josa(f'{max(lstm_runs):.1f}', '이에요', '예요')}. 순서를 읽는 신경망이라고 저절로 이기지는 않아요."])

# ---------- ⑤ ----------
S.claim(all(holiday[at[f"{d:%Y-%m-%d}"]] for d in worst.index), "⑤ 가장 크게 틀린 열 날이 모두 공휴일")
WHY = {(1, 1): "새해", (5, 1): "노동절", (10, 3): "독일 통일의 날", (12, 25): "성탄절", (12, 26): "성탄절 다음 날"}
EAST = {-2: "성금요일", 1: "부활절 월요일", 39: "예수 승천일", 50: "성령 강림절 월요일"}


def why_day(d):
    return WHY.get((d.month, d.day)) or EAST[(d.date() - ns["easter"](d.year)).days]


outs["worst"] = S.table("④의 LSTM이 가장 크게 틀린 날 (valid 731일 중)", ["날짜", "예측", "실제", "무슨 날"], [[day(d), f"{pred[at[f'{d:%Y-%m-%d}']]:,.0f}", f"{gwh[at[f'{d:%Y-%m-%d}']]:,.0f}", why_day(d)] for d in worst.index[:6]],
                        ["모두 실제보다 <b>높게</b> 예측했어요. 표에는 여섯 날만 옮겼지만, 가장 크게 틀린 <b>열 날이 전부 공휴일</b>이에요.",
                         "입력에는 소비량과 요일뿐이라, 모델은 내일이 쉬는 날인지 알 길이 없었어요."])
S.claim(all(pred[at[f"{d:%Y-%m-%d}"]] > gwh[at[f"{d:%Y-%m-%d}"]] for d in worst.index), "⑤ 모두 높게 예측")
vh, vn = valid & holiday, valid & ~holiday
S.claim(mae(pred2, vh) < 0.5 * mae(pred, vh) and max(lstm2_runs) < min(lstm_runs) - 3, "⑤ 공휴일을 넣으면 네 번 모두 크게 낫다")
outs["s5"] = S.table("⑤ 내일이 공휴일인지 알려 주면 (valid 평균 오차, GWh)", ["입력", f"공휴일 {vh.sum()}일", f"나머지 {vn.sum()}일", "전체"],
                     [["소비량 + 요일 (④)", f"<span class=\"bad\">{mae(pred, vh):.1f}</span>", f"{mae(pred, vn):.1f}", f"{ns['lstm_mae']:.1f}"], ["<b>+ 내일이 공휴일인지</b>", f"<b>{mae(pred2, vh):.1f}</b>", f"<b>{mae(pred2, vn):.1f}</b>", f"<b>{ns['lstm2_mae']:.1f}</b>"]],
                     [f"모델은 그대로 두고 입력에 0과 1 한 칸만 더했어요. seed를 바꿔 네 번 해도 {min(lstm2_runs):.1f}~{max(lstm2_runs):.1f} 사이라, 넣기 전({min(lstm_runs):.1f}~{max(lstm_runs):.1f})보다 늘 나아요.",
                      "모델을 트리에서 LSTM으로 바꿨을 때는 거의 그대로였는데, <b>빠진 정보를 넣으니 크게 줄었어요.</b>"])
f2 = X2.reshape(len(X2), -1)
trees2 = ns["HistGradientBoostingRegressor"](random_state=0).fit(f2[ns["fit_days"]], gwh[ns["fit_days"]]).predict(f2)
outs["t5"] = S.table("트리 모델에도 공휴일을 넣으면 (valid)", ["모델", "넣기 전", "넣은 뒤"], [["트리", f"{ns['trees_mae']:.1f}", f"<b>{mae(trees2, valid):.1f}</b>"], ["LSTM", f"{ns['lstm_mae']:.1f}", f"<b>{ns['lstm2_mae']:.1f}</b>"]],
                     ["트리도 똑같이 좋아져요. 좋아진 까닭이 LSTM이 아니라 공휴일 정보라는 뜻이에요."])
S.claim(mae(trees2, valid) < ns["trees_mae"] - 3 and mae(trees2, valid) > ns["lstm2_mae"], "트리도 좋아지지만 LSTM이 조금 낫다")

# ---------- ⑥ ----------
tm = ns["test_mae"]
S.claim(max(t2_runs) < min(t_runs) and tm["LSTM + 공휴일"] < 0.4 * tm["지난주 같은 요일"], "⑥ test에서도 기준선의 40% 아래, 네 번 모두 공휴일 쪽이 낫다")
left = pd.Series(np.abs(pred2 - gwh), index=date)[test].nlargest(2)
S.claim([f"{d:%m-%d}" for d in left.index] == ["01-01", "10-31"], "⑥ 남은 큰 오차는 1월 1일과 10월 31일")
outs["s6"] = S.box(f"⑥ 2017년 {test.sum()}일 (평균 오차, GWh)", [f"지난주 같은 요일 → {tm['지난주 같은 요일']:.1f}", (f"LSTM + 공휴일 → {tm['LSTM + 공휴일']:.1f}", 1), (f"가장 크게 틀린 날 → {', '.join(day(d) for d in left.index)}", 2)],
                   ["고르는 데 쓰지 않은 2017년에서도 기준선의 3분의 1 남짓이에요.",
                    "10월 31일은 종교개혁 500주년이라 <b>2017년에만</b> 독일 전체가 쉬었어요. 우리 규칙에는 없는 날이에요. 1월 1일은 규칙에 있는데도 많이 틀려서, 0과 1 한 칸으로 다 풀리지는 않아요. 이걸 보고 규칙을 고쳤다면, 다음 점수는 새로운 해로 재야 해요."])
a, b = at["2017-04-03"], at["2017-05-14"] + 1
fig, ax = plt.subplots(figsize=(9, 3.4))
ax.plot(date[a:b], gwh[a:b], color="#475569", marker="o", ms=4, label="실제")
ax.plot(date[a:b], pred2[a:b], color="#6d3bea", ls="--", lw=2, label="LSTM + 공휴일")
hol = [i for i in range(a, b) if holiday[i]]
ax.scatter(date[hol], gwh[hol], s=90, facecolors="none", edgecolors="#f97316", linewidths=2, zorder=3, label="공휴일")
ax.set_ylabel("하루 소비량 (GWh)")
ax.grid(alpha=.25)
ax.legend(fontsize=9)
outs["f6"] = S.images("2017년 봄 6주의 예측", [(save(fig, "test_weeks.png"), "하루씩, 전날까지의 실제 값을 넣어 다음 날을 맞힌 결과")])
outs["why"] = S.table("하루 평균 오차 (valid, GWh)", ["방법", "오차"], [["지난주 같은 요일 값 그대로 (①)", f"<span class=\"bad\">{ns['base_mae']:.1f}</span>"], ["트리 모델 (③)", f"{ns['trees_mae']:.1f}"], ["LSTM (④)", f"{ns['lstm_mae']:.1f}"], ["<b>LSTM + 공휴일 (⑤)</b>", f"<b>{ns['lstm2_mae']:.1f}</b>"]],
                      ["트리 모델을 LSTM으로 바꾼 것만으로는 줄지 않았고, <b>틀린 날을 보고 빠진 정보를 넣으니</b> 줄었어요. 이 쪽은 그 순서를 그대로 따라가요."])

for k in ("data", "f6"):
    outs[k]["chart"] = True                                      # 그래프는 칸 전체 너비로
flow = [[1, "기준선", "지난주 값", f"{ns['base_mae']:.1f}"], [2, "창 만들기", "28일 → 다음 날", "정답은 빼고"], [3, "쉬운 모델", "Ridge, 트리", f"{ns['trees_mae']:.1f}"], [4, "LSTM", "차례로 읽기", f"{ns['lstm_mae']:.1f}"],
        [5, "틀린 날", "공휴일 넣기", f"{ns['lstm2_mae']:.1f}"], [6, "test 한 번", "2017년", f"{tm['LSTM + 공휴일']:.1f}"]]
S.save(ROOT / "topics" / "model" / "power-forecast-data.js", {"code": code, "names": names, "range": [1, 6], "outs": outs, "flow": flow,
                                                             "env": f"Python {sys.version.split()[0]}, PyTorch {torch.__version__}, scikit-learn {version('scikit-learn')}, CPU (seed 0)"})
why = f"""<p>내일 전기를 얼마나 쓸지 알면 발전량을 미리 맞출 수 있어요. 가진 건 지난 기록뿐이에요.</p>{K.out("data")}
<p>예측은 그럴듯해 보이기 쉬워요. 그래서 <b>아주 단순한 방법보다 얼마나 나은지</b>, <b>어떤 날 틀리는지</b>를 같이 봐야 해요.</p>{K.out("why")}"""
whole = '<p>단순한 답으로 기준을 세우고 → 모델로 줄이고 → 크게 틀린 날을 보고 고친 뒤 → 안 본 해로 확인해요. 아래 숫자는 평균 오차(GWh)이고, 상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>'
steps = [
    K.step(1, names[1], "2015년보다 앞은 배우고, 2015~2016년으로 고르고, 2017년은 끝까지 아껴 둬요. 첫 답은 <b>7일 전 값</b>이에요.",
           K.idea("날짜를 섞어서 나누면 6월 10일을 맞힐 때 6월 11일의 값을 보고 배운 셈이 돼요. 실제로 쓸 때는 미래를 볼 수 없으니, <b>앞쪽 해로 배우고 뒤쪽 해로 확인</b>해요.",
                  "모델을 만들기 전에 가장 단순한 답부터 재요. 이번 주 화요일은 지난주 화요일과 비슷할 테니 그 값을 그대로 써 봐요. 이걸 못 이기는 모델은 만들 필요가 없어요.")
           + K.result("s1")
           + K.code_table([("year <= 2014", "날마다 True 또는 False. 배열에서 그 날들만 골라낼 때 써요"), ("df[\"gwh\"].shift(7)", "일곱 칸 아래로 밀기. 오늘 자리에 7일 전 값이 와요"), ("np.abs(pred[days] - gwh[days]).mean()", "평균 절대 오차(MAE). 단위가 GWh 그대로라 읽기 쉬워요")])
           + K.try_("7일 전 대신 어제 값을 쓰면?", "t1"), "s1"),
    K.step(2, names[2], "날마다 바로 앞 28일을 잘라 입력으로 만들어요. <b>맞힐 날의 값은 입력에 넣지 않아요.</b>",
           K.idea("달력 위에 28칸짜리 창틀을 올려놓고 한 칸씩 밀어요. 창 안의 28일이 입력, 창 바로 다음 날이 정답이에요.",
                  "소비량은 1,300쯤이고 요일은 0~6이라 크기가 많이 달라요. 소비량에서 평균을 빼고 표준편차로 나눠 0 근처로 맞춰요. 이때 평균에 2015년 뒤의 값이 섞이면 미래를 엿본 것이라, <b>train에서만</b> 구해요.")
           + K.result("s2") + K.out("dow")
           + K.code_table([("days[t - N:t]", "t−28일부터 t−1일까지. 끝 번호 t는 들어가지 않아요"), ("np.stack([...], axis=1)", "한 줄이 하루, 한 칸이 숫자 하나인 표로"), ("np.arange(len(df)) >= N", "맨 앞 28일은 앞에 28일이 없어서 학습에서 빼요")])
           + "<p>2015년 1월 1일을 맞힐 때 입력에 2014년 12월이 들어가는 건 괜찮아요. 그날 아침에 이미 알고 있던 값이니까요.</p>", "s2"),
    K.step(3, names[3], "신경망 전에, 표를 다루는 모델 두 개로 어디까지 줄어드는지 봐요.",
           K.idea("28일 × 숫자 3개를 옆으로 펼치면 숫자 84개짜리 표 한 줄이에요. 그러면 보통의 회귀 모델을 그대로 쓸 수 있어요.",
                  "<b>Ridge</b>는 84개에 무게를 곱해 더하는 선형 모델이고, <b>트리 모델</b>은 \"토요일이고 어제가 낮았으면\"처럼 조건을 이어 붙여요.")
           + K.result("s3")
           + K.code_table([("X.reshape(len(X), -1)", "(날 수, 28, 3) → (날 수, 84)"), ("HistGradientBoostingRegressor", "작은 트리를 차례로 더해 앞의 오차를 줄이는 모델. 표준화를 안 해도 돼요")]), "s3"),
    K.step(4, names[4], "LSTM은 28일을 하루씩 읽으며 기억을 고치고, 마지막 기억으로 내일을 답해요. 결과는 <b>트리 모델과 비슷해요.</b>",
           K.idea("84개를 한꺼번에 보는 대신, 첫날부터 하루씩 읽으며 메모를 고쳐 써요. 날마다 같은 가중치를 쓰니 28일을 읽어도 배울 숫자가 28배로 늘지 않아요. LSTM 안에서 무슨 계산이 일어나는지는 <a href=\"sequence-models.html\">순서 모델</a> ④에 있어요.",
                  "학습은 바퀴마다 valid로 재고, 가장 좋았던 때의 모델을 복사해 둬요.")
           + K.result("s4")
           + K.code_table([("h[:, -1]", "28일 중 마지막 날까지 읽은 기억"), ("torch.randperm(len(x)).split(128)", "창의 순서를 섞어 128개씩. 창 하나 안의 28일은 순서 그대로예요"), ("l1_loss", "평균 절대 오차. 재는 점수(MAE)와 같은 것을 줄여요"),
                         ("clip_grad_norm_(..., 1.0)", "기울기 전체 크기가 1을 넘으면 1로 줄이기. 갑자기 크게 고치는 걸 막아요"), ("copy.deepcopy(model)", "그때의 가중치를 통째로 복사. 그냥 <code>best = model</code>이면 뒤에 같이 바뀌어요"), ("* std + mean", "표준화한 값을 다시 GWh로")]), "s4"),
    K.step(5, names[5], "평균 오차 하나로는 무엇을 고칠지 몰라요. <b>가장 크게 틀린 날</b>을 꺼내 보면 빠진 정보가 보여요.",
           K.idea("모델을 더 크게 만들기 전에, 틀린 날의 날짜를 달력과 나란히 놓아 봐요.") + K.out("worst")
           + "<p>짐작이 맞는지는 넣어 봐야 알아요. 공휴일은 달력에 미리 정해져 있어서, 내일이 쉬는 날인지 오늘 알 수 있어요. 미래의 <b>소비량</b>을 넣는 것과는 달라요.</p>"
           + K.result("s5")
           + K.code_table([("error[valid].nlargest(10)", "값이 큰 순서로 10개"), ("easter(day.year)", "그해 부활절 날짜(dateutil). 해마다 바뀌는 공휴일을 부활절에서 며칠 떨어졌는지로 찾아요"), ("np.append(holiday[1:], False)", "한 칸 당기기. 오늘 자리에 \"내일이 공휴일인지\"가 와요"), ("fit(X2)", "④와 같은 함수. 하루의 숫자만 3개에서 4개로 늘었어요")])
           + K.try_("트리 모델에도 넣으면?", "t5"), "s5"),
    K.step(6, names[6], "고르기가 다 끝난 뒤, 아껴 둔 2017년으로 한 번 재요.",
           K.idea("valid를 보며 바퀴 수를 고르고 공휴일도 넣었으니, valid 점수는 조금 후해요. 한 번도 안 쓴 해가 진짜 점수에 가까워요.")
           + K.result("s6") + K.out("f6")
           + "<p>이 점수는 <b>날마다 전날까지의 실제 값을 받아 하루 앞만</b> 맞힌 결과예요. 1년을 한꺼번에 내다본 점수가 아니에요.</p>", "s6"),
]
practice = [
    ("일주일 앞까지 맞혀야 한다", "마지막 층을 숫자 7개로 바꾸거나, 며칠 앞인지마다 모델을 따로 둬요. 멀수록 오차가 커지니 <b>며칠 앞인지별로</b> 재요."),
    ("기준선을 고른다", "되풀이되는 주기에 맞춰요. 하루 단위면 7일 전, 한 시간 단위면 24시간이나 168시간 전 값이 흔한 출발점이에요."),
    ("기온을 넣고 싶다", "내일 기온은 오늘 알 수 없어요. 실제로 쓸 때는 <b>예보 값</b>이 들어가니, 배울 때도 그때의 예보를 써야 점수가 부풀지 않아요."),
    ("중간에 빠진 날이 있다", "28줄이 28일이 아니게 돼요. 날짜 간격이 하루인지 먼저 확인해요. 이 자료는 빠진 날이 없어요."),
    ("시간이 지나며 점수가 나빠진다", "쓰는 방식이 바뀐 거예요. 최근 기록으로 다시 배우고, 기준선과의 차이를 계속 재요."),
    ("트리와 LSTM 중 고른다", "점수가 비슷하면 빨리 배우고 다루기 쉬운 쪽을 먼저 써요. 이 자료에서는 트리도 충분한 후보예요."),
]
S.claim((date.diff().dropna().dt.days == 1).all(), "빠진 날이 없다")
libs = [("①", "<code>Series.shift</code>, <code>Series.dt</code>", "날짜 밀기, 해와 요일 꺼내기 (pandas)"), ("②", "<code>np.stack</code>, <code>np.sin</code>", "숫자 묶기 (numpy)"), ("③", "<code>Ridge</code>, <code>HistGradientBoostingRegressor</code>", "선형 모델, 트리 모델 (scikit-learn)"),
        ("④", "<code>nn.LSTM</code>, <code>l1_loss</code>, <code>clip_grad_norm_</code>", "순서 모델과 학습 (torch)"), ("⑤", "<code>easter</code>, <code>Series.nlargest</code>", "부활절 날짜 (dateutil), 큰 값부터 (pandas)")]
K.build(ROOT / "topics" / "model" / "power-forecast.html", title="내일 전력 소비량 예측하기", h1="내일 전력 소비량 예측하기: 시계열과 LSTM", track="모델", crumb="모델 &gt; 순서 모델과 Transformer",
        one_line="지난 28일로 다음 날을 맞혀요. <b>날짜 순서로 나누고</b>, 지난주 값 같은 <b>단순한 답보다 나은지</b> 먼저 확인한 다음, <b>크게 틀린 날</b>에서 빠진 정보를 찾아 넣어요.",
        why=why, whole=whole, steps=steps, code_file=f"examples/power/{FILE}", practice=practice, libs=libs,
        libs_note="<code>mae</code>, <code>windows</code>, <code>Forecast</code>, <code>predict</code>, <code>fit</code>, <code>is_holiday</code>는 이 파일 안에서 정의했어요.",
        next_rows=[("<a href=\"sequence-models.html\">순서 모델</a>", "RNN과 LSTM 안의 계산, Attention"), ("<a href=\"llm-principles.html\">Transformer 구조</a>", "차례로 읽지 않고 한꺼번에 보는 모델"), ("<a href=\"ml-metrics-clustering.html\">평가지표와 특성 설계</a>", "점수를 고르고 정보를 더하는 법")],
        sources=["다루는 범위: 2부 Day08 (2026-12-30) AI Core Sequence 중 시계열 표본, 날짜 순서 분할, 기준선, LSTM 학습, 오차 분석. LSTM의 게이트 계산은 <a href=\"sequence-models.html\">순서 모델</a>에 있어요",
                 "데이터: 독일의 하루 전력 소비량 2006~2017년. <a href=\"https://open-power-system-data.org/\" target=\"_blank\">Open Power System Data</a>를 하루 단위로 모은 <a href=\"https://github.com/jenfly/opsd\" target=\"_blank\">jenfly/opsd</a>(MIT License, Copyright (c) 2018 Jennifer Walker)에서 날짜와 소비량만 가져와 소수 셋째 자리로 반올림했어요",
                 "결과 값: <code>tools/pages/power.py</code>가 단계별로 실제 실행한 결과",
                 "공식 문서: <a href=\"https://docs.pytorch.org/docs/stable/generated/torch.nn.LSTM.html\" target=\"_blank\">nn.LSTM</a>, <a href=\"https://scikit-learn.org/stable/auto_examples/applications/plot_cyclical_feature_engineering.html\" target=\"_blank\">scikit-learn 시간 관련 특성 만들기</a>"])
shutil.rmtree(work)
for k in outs:
    print(k, outs[k].get("lines") or outs[k].get("rows") or outs[k].get("images"), outs[k]["notes"])
