"""모델 > 딥러닝 기초 > 표 데이터로 신경망 만들고 저장하기 (2부 Day06 2026-12-28).
실행: practice_assignment/.venv/Scripts/python.exe tools/pages/bean_net.py   (CPU로 1분쯤)
핵심 질문: 표 한 줄로 여러 종류 중 하나를 맞히는 신경망을 만들고, 나중에 다시 쓰려면?
데이터: examples/clean/data/dry_bean.csv (UCI Dry Bean, CC BY 4.0)
"""
from html import escape
from importlib.metadata import version
from pathlib import Path
import math
import shutil
import subprocess
import sys
import tempfile

import numpy as np
import torch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "visuals"))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402
from vstyle import plt, C, setup  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
setup()
ROOT = K.ROOT
FILE = "bean_net.py"
code = S.parse((ROOT / "examples" / "bean_net" / FILE).read_text(encoding="utf-8"))
names = S.names(code)
tmp = Path(tempfile.mkdtemp(prefix="bean_"))                     # 저장소와 같은 폴더 모양을 임시로
(tmp / "bean_net").mkdir()
(tmp / "clean" / "data").mkdir(parents=True)
shutil.copy(ROOT / "examples" / "clean" / "data" / "dry_bean.csv", tmp / "clean" / "data")
ns = S.run(code, 6, tmp / "bean_net", filename=FILE)
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
f3 = lambda x: f"{float(x):.3f}"  # noqa: E731
df, train, valid, test, columns, classes = (ns[k] for k in ("df", "train", "valid", "test", "columns", "classes"))
net, raw_net, scale, predict, macro_f1 = (ns[k] for k in ("net", "raw_net", "scale", "predict", "macro_f1"))
X_train, y_train, X_valid, y_valid, X_test, y_test = (ns[k] for k in ("X_train", "y_train", "X_valid", "y_valid", "X_test", "y_test"))
mean, std = ns["mean"], ns["std"]
ce = torch.nn.functional.cross_entropy
short = [k[:3] for k in classes]                                 # 표가 옆으로 넘치지 않게 열 이름은 앞 세 글자
assert len(set(short)) == 7
outs = {}

# ---------- 왜 ----------
show = ["Area", "Perimeter", "AspectRation", "roundness", "ShapeFactor2", "Class"]
one_each = df.groupby("Class").head(1)
outs["data"] = S.table("dry_bean.csv에서 품종마다 한 알씩 (열은 17개 중 6개만)", show,
                       [[f"{r[k]:,.0f}" if k in ("Area", "Perimeter") else (r[k] if k == "Class" else f"{r[k]:.4f}") for k in show] for _, r in one_each.iterrows()],
                       ["앞의 측정값 16개가 입력이고, 마지막 <code>Class</code>(품종)가 맞힐 답이에요. <code>AspectRation</code>은 긴 쪽 ÷ 짧은 쪽, <code>roundness</code>는 얼마나 동그란지예요. 열 이름은 원본에 적힌 그대로예요.",
                        f"열마다 숫자의 크기가 많이 달라요. {c('Area')}는 수만인데 {c('ShapeFactor2')}는 0.002쯤이에요. 이 차이가 ②에서 사고를 내요."])

# ---------- ① ----------
cnt = df["Class"].value_counts()
S.claim(len(df) == 13543 and (len(train), len(valid), len(test)) == (8125, 2709, 2709), "나눈 행 수")
outs["s1"] = S.box("① 실행 결과", [(f"len(df) → {len(df):,}", 1), (f"train, valid, test → {len(train):,}, {len(valid):,}, {len(test):,}", 2),
                                  (f"classes → {classes}", 3), (f"X_train.shape → {tuple(X_train.shape)},  y_train[:5] → {y_train[:5].tolist()}", 4)],
                   ["똑같은 행 68개를 지운 뒤의 콩 수예요. 같은 콩이 train과 test에 함께 들어가면 외운 답으로 점수를 얻어요.", "배우는 콩, 방법을 고르는 콩, 마지막에 한 번 채점할 콩이에요.",
                    "이 순서가 품종 번호가 돼요. BARBUNYA가 0번, SIRA가 6번이에요.", "콩 8,125알의 측정값 16개와, 콩마다 품종 번호 하나예요."])
outs["count"] = S.table("품종별 콩 수", ["품종", "콩 수", "비율"], [[k, f"{v:,}", f"{v / len(df):.1%}"] for k, v in cnt.items()],
                        [f"가장 많은 {cnt.index[0]}이 가장 적은 {cnt.index[-1]}의 {cnt.iloc[0] / cnt.iloc[-1]:.1f}배예요. 그냥 나누면 적은 품종이 한쪽에 몰릴 수 있어서, 세 묶음의 품종 비율을 같게 맞춰 나눠요(<code>stratify</code>)."])

# ---------- ② ----------
torch.manual_seed(0)
fresh = ns["make_net"](16, 7)
start_raw, start_scaled = ce(fresh(X_train), y_train).item(), ce(fresh(scale(X_train)), y_train).item()
end_raw, end_scaled = ce(raw_net(X_train), y_train).item(), ce(net(scale(X_train)), y_train).item()
raw_pred = predict(raw_net, X_valid)
raw_acc = (raw_pred == y_valid).float().mean().item()
S.claim(raw_pred.unique().numel() == 1 and classes[raw_pred[0]] == "DERMASON", "그대로 넣은 모델은 모두 DERMASON이라고 답한다")
S.claim(ns["raw_f1"] < 0.1 and 0.2 < raw_acc < 0.3, "정확도 26%쯤, F1은 0.1 아래")
with torch.no_grad():
    dead = raw_net[:4](X_valid)                                  # 마지막 층에 들어가는 16칸
S.claim(bool((dead == 0).all()), "그대로 넣은 모델은 두 번째 은닉층이 모든 콩에서 0")
n_par = sum(p.numel() for p in net.parameters())
S.claim(n_par == 1191 == (16 * 32 + 32) + (32 * 16 + 16) + (16 * 7 + 7), "가중치 수")
raw_out = [ns["macro_f1"](y_valid, predict(ns["fit"](X_train, y_train, 2), X_valid))]
S.claim(raw_out[0] < 0.6, "seed를 바꿔도 그대로 넣으면 나쁘다")
outs["s2"] = S.box("② 측정값을 그대로 넣고 30바퀴 학습한 결과", [(f"valid에서 답한 품종 → {sorted({classes[i] for i in raw_pred})}", 1), (f"raw_f1 → {ns['raw_f1']:.3f}   (정확도 {raw_acc:.3f})", 2)],
                   ["콩 2,709알을 <b>모두 DERMASON</b>이라고 답해요. 오류 메시지는 하나도 없었어요.",
                    f"DERMASON이 제일 많아서 정확도는 {raw_acc:.0%}가 나오지만, 나머지 여섯 품종은 한 알도 못 찾았어요. Macro F1은 이걸 드러내요. seed를 2로 바꾸면 {raw_out[0]:.2f}{K.josa(f'{raw_out[0]:.2f}', '으로', '로')}, 시작 가중치에 따라 결과가 크게 달라지지만 여전히 나빠요."])

# ---------- ③ ----------
order = [columns.index(k) for k in ("Area", "Perimeter", "roundness", "ShapeFactor2")]
i = next(j for j in range(len(X_valid)) if predict(net, scale(X_valid[j:j + 1]))[0] == y_valid[j])
bean, sbean = X_valid[i], scale(X_valid[i:i + 1])[0]
outs["scale"] = S.table("콩 한 알의 값이 바뀌는 모습 (열 네 개만)", ["열", "train 평균", "train 표준편차", "이 콩의 값", "맞춘 값"],
                        [[columns[k], f"{mean[k]:,.4g}" if mean[k] < 1000 else f"{mean[k]:,.0f}", f"{std[k]:,.4g}" if std[k] < 1000 else f"{std[k]:,.0f}", f"{bean[k]:,.4g}" if bean[k] < 1000 else f"{bean[k]:,.0f}", f"{sbean[k]:+.2f}"] for k in order],
                        ["맞춘 값은 \"평균에서 표준편차 몇 개만큼 떨어졌나\"예요. 수만이던 값도 0.002이던 값도 비슷한 크기의 숫자가 돼요."])
S.claim(start_raw > 100 and start_scaled < 2.5 and ns["net_f1"] > 0.93, "처음 손실은 100 넘게, 맞추면 2 근처. F1은 0.93 넘게")
outs["s3"] = S.table("③ 같은 신경망, 같은 학습, 입력의 크기만 다르게", ["입력", "학습 전 손실", "학습 후 손실 (train)", "valid Macro F1"],
                     [["그대로 (②)", f"{start_raw:,.1f}", f3(end_raw), f3(ns["raw_f1"])], ["<b>크기 맞춤 (③)</b>", f3(start_scaled), f3(end_scaled), f"<b>{f3(ns['net_f1'])}</b>"]],
                     [f"일곱 품종에 똑같이 1/7씩 주면 손실이 log 7 = {math.log(7):.3f}이에요. 크기를 맞추면 이 근처에서 시작해 차근차근 줄어요. 그대로 넣으면 {start_raw:,.0f}에서 시작해요. 엉뚱하게 큰 점수를 고치느라 가중치가 크게 움직였고, 학습이 끝난 신경망에서는 두 번째 은닉층 16칸이 <b>모든 콩에서 0</b>이었어요(ReLU가 전부 꺼짐). 어떤 콩을 넣어도 점수가 같으니 답도 하나뿐이에요."])
with torch.no_grad():
    logit = net(scale(X_valid[i:i + 1]))[0]
prob = logit.softmax(0)
S.claim(int(prob.argmax()) == int(y_valid[i]), "고른 콩은 맞힌 콩")
outs["score"] = S.table(f"valid의 콩 한 알이 받은 점수 (정답 {classes[y_valid[i]]}, 열 이름은 품종의 앞 세 글자)", ["", *short],
                        [["점수", *[f"{v:.2f}" for v in logit]], ["확률", *[f"{v:.3f}" for v in prob]]],
                        [f"가장 큰 점수를 받은 {classes[int(prob.argmax())]} 쪽이 답이에요. 이 콩의 손실은 정답 확률의 −log, 곧 −log({prob[y_valid[i]]:.3f}) = {-math.log(prob[y_valid[i]]):.3f}이에요."])

# ---------- ④ ----------
sd = ns["seed_f1"]
gap = abs(ns["simple_f1"] - np.mean(sd))
S.claim(gap < 0.01, "신경망과 로지스틱 회귀의 차이는 0.01보다 작다")
S.claim(min(sd) > ns["raw_f1"] + 0.8, "seed를 바꿔도 크기를 맞추면 좋다")
outs["s4"] = S.table("④ valid Macro F1", ["모델", "배우는 숫자", "Macro F1"],
                     [["로지스틱 회귀", f"{16 * 7 + 7}개", f"{ns['simple_f1']:.4f}"], *[[f"신경망, seed {k}" + (" (③의 모델)" if k == 0 else ""), f"{n_par:,}개", f"{v:.4f}"] for k, v in enumerate(sd)]],
                     [f"신경망 세 번의 평균은 {np.mean(sd):.4f}, 로지스틱 회귀는 {ns['simple_f1']:.4f}이에요. 차이는 {gap:.4f}이고, seed만 바꿔도 신경망 점수가 {max(sd) - min(sd):.4f}만큼 움직여요. 이 표에서는 신경망이 더 낫다고 말할 근거가 없어요."])

# ---------- ⑤ ----------
M = ns["matrix"]
off = M.where(~np.eye(7, dtype=bool)).stack().sort_values(ascending=False)
(a1, p1), (a2, p2) = off.index[:2]
S.claim({a1, p1} == {a2, p2} == {"DERMASON", "SIRA"}, "가장 많이 헷갈리는 짝은 DERMASON과 SIRA")
S.claim(M.loc["BOMBAY", "BOMBAY"] == M.loc["BOMBAY"].sum(), "BOMBAY는 모두 맞힌다")
wrong, pair = int(off.sum()), int(off.iloc[0] + off.iloc[1])
tacc = 1 - wrong / len(test)
outs["s5"] = S.table(f"⑤ test {len(test):,}알의 혼동 행렬 (행: 실제, 열: 예측, 열 이름은 앞 세 글자)", ["실제", *short],
                     [[f"<b>{r}</b>", *[f"<b>{v}</b>" if r == k else (f"<b style='color:#e03131'>{v}</b>" if {r, k} == {"DERMASON", "SIRA"} else (v if v else "")) for k, v in M.loc[r].items()]] for r in classes],
                     [f"Macro F1 {ns['test_f1']:.3f}, 정확도 {tacc:.3f}{K.josa(f'{tacc:.3f}', '이에요', '예요')}. 대각선이 맞힌 수예요.",
                      f"틀린 {wrong}알 중 {pair}알({pair / wrong:.0%})이 DERMASON과 SIRA를 서로 바꿔 답한 거예요. BOMBAY는 {M.loc['BOMBAY'].sum()}알을 모두 맞혔어요."])
IMG = ROOT / "topics" / "model" / "img" / "bean_net"
IMG.mkdir(parents=True, exist_ok=True)
fig, ax = plt.subplots(figsize=(8.5, 4.2))
pred = ns["pred"].numpy()
truth = y_test.numpy()
x1, x2 = test["Area"].values, test["AspectRation"].values
for name, col in (("DERMASON", C["purple"]), ("SIRA", C["orange"]), ("BOMBAY", C["mint"])):
    m = truth == classes.index(name)
    ax.scatter(x1[m], x2[m], s=9, color=col, alpha=.5, label=name)
d, s_ = classes.index("DERMASON"), classes.index("SIRA")
m = ((truth == d) & (pred == s_)) | ((truth == s_) & (pred == d))
ax.scatter(x1[m], x2[m], s=34, facecolors="none", edgecolors=C["red"], linewidths=1, label="둘을 바꿔 답한 콩")
ax.set(xlabel="Area (넓이, 로그 눈금)", ylabel="AspectRation (긴 쪽 ÷ 짧은 쪽)", xscale="log")
ticks = [25000, 50000, 100000, 200000]
ax.set_xticks(ticks, [f"{t:,}" for t in ticks])
ax.minorticks_off()
ax.legend(fontsize=9)
fig.tight_layout()
fig.savefig(IMG / "confused.png", facecolor="white", bbox_inches="tight")
plt.close(fig)
S.claim(test.loc[test.Class == "BOMBAY", "Area"].min() > test.loc[test.Class.isin(["DERMASON", "SIRA"]), "Area"].max(), "BOMBAY는 두 품종보다 언제나 크다")
outs["fig"] = {**S.images("세 품종만 골라 두 열로 그리면", [("img/bean_net/confused.png", "test의 콩. 점 하나가 콩 한 알")],
                          ["BOMBAY는 혼자 훨씬 커서 헷갈릴 일이 없어요. DERMASON과 SIRA는 두 무리가 맞닿아 있고, 바꿔 답한 콩은 그 경계에 모여 있어요.",
                           "그림은 두 열만 본 거라 이유를 확정하지는 못해요. 모델은 16열을 다 써요."]), "chart": True}

# ---------- ⑥ ----------
pt = tmp / "bean_net" / "out" / "bean_net.pt"
beans_csv = tmp / "new_beans.csv"
ns["new_beans"].to_csv(beans_csv, index=False)
# 정말로 파일만 있으면 되는지: 학습한 적 없는 새 Python 에서 불러오는 함수만 가지고 실행
src = "\n".join(k["t"] for k in code)
part = lambda a, b: src[src.index(a):src.index(b, src.index(a))]  # noqa: E731
fresh_src = "import pandas as pd\nimport torch\nfrom torch import nn\n" + part("def make_net", "def fit") + part("def predict", "def macro_f1") + part("def load", "new_beans =") \
    + f"\nprint(name_beans({str(pt)!r}, pd.read_csv({str(beans_csv)!r})))"
again = subprocess.run([sys.executable, "-c", fresh_src], capture_output=True, text=True, check=True).stdout.strip()
S.claim(again == str(ns["answers"]), "새 Python에서도 같은 답")
real = test["Class"].head(5).tolist()
hit = sum(a == b for a, b in zip(real, ns["answers"]))
outs["s6"] = S.box("⑥ 학습한 적 없는 새 Python에서 파일만 읽어 답하기", [(f"answers → {ns['answers']}", 1), f"실제 품종 → {real}", (f"bean_net.pt → {pt.stat().st_size / 1024:.1f}KB", 2)],
                   [f"다섯 알 중 맞힌 콩은 {hit}알이에요. 학습하던 Python에서 낸 답과 똑같아요.", "가중치 1,191개와 열 이름, 품종 이름, 평균, 표준편차가 들어 있어요."])
bad_scale = predict(net, X_test)
shuffled = test[sorted(columns, reverse=True)]                   # 열 순서만 다른 같은 표
bad_order = predict(net, scale(torch.tensor(shuffled.values, dtype=torch.float32)))
good = ns["name_beans"](pt, shuffled)
S.claim([classes.index(g) for g in good] == ns["pred"].tolist(), "열 순서가 달라도 name_beans의 답은 그대로")
S.claim(macro_f1(y_test, bad_scale) < 0.1 and macro_f1(y_test, bad_order) < 0.3 and bad_scale.unique().numel() == 1, "크기 맞춤을 빼거나 열 순서가 다르면 무너진다")
outs["lost"] = S.table("가중치는 그대로인데 함께 저장하지 않은 것이 있으면 (test)", ["새 콩을 넣을 때", "Macro F1", "오류 메시지"],
                       [["평균과 표준편차를 몰라서 그대로 넣음", f3(macro_f1(y_test, bad_scale)), "없음"], ["열 순서가 다른 표를 이름 확인 없이 넣음", f3(macro_f1(y_test, bad_order)), "없음"],
                        ["<b>파일에 적힌 열 이름, 평균, 표준편차를 씀 (⑥)</b>", f"<b>{f3(ns['test_f1'])}</b>", ""]],
                       [f"첫 줄은 모든 콩을 {classes[bad_scale[0]]}{K.josa(classes[bad_scale[0]], '이라고', '라고')} 답했어요. 16칸짜리 숫자이기만 하면 계산은 되니, 신경망은 잘못된 입력인지 알지 못해요."])

flow = [[1, "나누기", "train, valid, test", f"콩 {len(df):,}알"], [2, "학습", "16 → 32 → 16 → 7", f"F1 {ns['raw_f1']:.2f}"], [3, "크기 맞추기", "평균과 표준편차", f"F1 {ns['net_f1']:.2f}"],
        [4, "비교", "로지스틱 회귀", f"F1 {ns['simple_f1']:.2f}"], [5, "test 한 번", "혼동 행렬", f"F1 {ns['test_f1']:.2f}"], [6, "저장", "새 Python에서 읽기", "같은 답"]]
ENV = f"Python {sys.version.split()[0]}, PyTorch {torch.__version__}, scikit-learn {version('scikit-learn')}, CPU 학습"
S.save(ROOT / "topics" / "model" / "bean-net-data.js", {"code": code, "names": names, "range": [1, 6], "outs": outs, "flow": flow, "env": ENV})

why = f"""<p>마른 콩을 사진으로 찍어 크기와 모양을 잰 표가 있어요. 콩 한 알이 한 줄이에요. 이 줄만 보고 일곱 품종 중 무엇인지 맞히고 싶어요.</p>{K.out("data")}
<p>신경망이 배우는 원리는 <a href="dl-tensor-training.html">Tensor와 신경망 학습</a>에서 점 두 무리로 봤어요. 실제 표로 넘어오면 새로 정할 것이 생겨요. 답이 일곱 가지면 마지막 층은 어떤 모양일까, 열마다 크기가 다르면 어떻게 될까, 신경망이 단순한 모델보다 정말 나을까, 학습이 끝난 모델은 어떻게 남겨서 내일 다시 쓸까.</p>
<p>이 쪽은 콩 표 하나로 학습부터 <b>파일로 저장해 새로 켠 Python에서 답을 내는 것</b>까지 해요.</p>"""
whole = '<p>상자를 누르면 그 단계로 가요. ②는 일부러 실패하는 단계예요.</p><div class="flow" id="flow"></div>'
steps = [
    K.step(1, names[1], "콩을 배우는 묶음, 고르는 묶음, 마지막에 채점하는 묶음으로 나누고, 품종 이름을 번호로 바꿔요.",
           K.idea("시험에 나올 문제를 미리 보고 공부하면 점수를 믿을 수 없어요. 그래서 콩을 셋으로 나눠요. <b>train</b>으로 배우고, <b>valid</b>로 어떤 방법이 나은지 고르고, <b>test</b>는 다 정한 뒤 딱 한 번 열어요.",
                  "신경망은 숫자만 다루니 품종 이름도 0~6 번호로 바꿔요. 번호는 이름표일 뿐이에요. 6번이 1번보다 크다는 뜻은 없어요.")
           + K.result("s1") + K.out("count")
           + K.code_table([("stratify=df[\"Class\"]", "나눈 묶음마다 품종 비율을 원래 표와 같게"), ("test_size=0.25", "남은 80%의 1/4이라 전체의 20%. 그래서 6 : 2 : 2가 돼요"),
                           ("classes.index(c)", "품종 이름이 <code>classes</code>의 몇 번째인지")]), "s1"),
    K.step(2, names[2], "품종마다 점수 하나씩, 점수 일곱 개를 내는 신경망을 만들어요. 측정값을 그대로 넣으면 <b>학습에 실패해요</b>.",
           K.idea("답이 둘 중 하나면 점수 하나로 충분해요. 일곱 중 하나면 <b>품종마다 점수를 하나씩</b> 내고 가장 큰 쪽을 답으로 골라요. 그래서 마지막 층이 7칸이에요.",
                  "손실은 <b>교차 엔트로피</b>를 써요. 점수 일곱 개를 합이 1인 확률로 바꾼 다음, 정답 품종이 받은 확률이 낮을수록 큰 벌점을 줘요. 학습은 정답의 점수는 올리고 나머지는 내리는 쪽으로 가중치를 고쳐요.",
                  "먼저 가장 간단하게, 표의 숫자를 그대로 넣어 봐요.")
           + K.result("s2")
           + "<p>점수는 정확도 대신 <b>Macro F1</b>로 봐요. 품종마다 F1(콕 집은 게 맞았나와 빠뜨리지 않았나를 합친 점수)을 구해 그냥 평균한 값이라, 콩 수가 적은 품종을 못 맞혀도 점수가 크게 떨어져요. 자세한 계산은 <a href=\"ml-metrics-clustering.html\">평가지표</a>에 있어요.</p>"
           + K.code_table([("nn.Linear(16, n_out)", "품종마다 점수 하나. 뒤에 softmax를 붙이지 않아요. <code>cross_entropy</code>가 안에서 계산해요"), ("torch.randperm(len(X)).split(128)", "0부터 끝까지의 번호를 섞어 128개씩 끊기. <code>DataLoader</code>가 하는 일을 한 줄로 쓴 거예요"),
                           ("net(X).argmax(dim=1)", "콩마다(가로로) 가장 큰 점수의 칸 번호"), ("average=\"macro\"", "품종별 F1을 같은 무게로 평균")]), "s2"),
    K.step(3, names[3], f"열마다 평균을 빼고 표준편차로 나눠 넣어요. 신경망도 학습 방법도 그대로인데 Macro F1이 {ns['raw_f1']:.2f}에서 <b>{ns['net_f1']:.2f}</b>로 올라요.",
           K.idea("첫 층은 열마다 가중치를 곱해 더해요. 넓이가 53,000이고 어떤 모양 값이 0.002면, 더한 결과는 사실상 넓이 하나로 정해져요. 점수도 엄청나게 커져서 첫 벌점이 터무니없이 크고, 그걸 고치려다 학습이 엉망이 돼요.",
                  "그래서 열마다 눈금을 맞춰요(<b>표준화</b>). 평균이면 0, 평균보다 표준편차 하나만큼 크면 1이 돼요.",
                  "평균과 표준편차는 <b>train에서만</b> 구해요. valid나 test까지 넣어 구하면 채점할 콩의 정보가 학습에 새어 들어가요(<b>누수</b>).")
           + K.out("scale") + K.result("s3") + K.out("score")
           + K.code_table([("X_train.mean(dim=0)", "세로로 평균. 열마다 하나씩 16개"), ("(X - mean) / std", "콩마다 16칸을 같은 자리끼리 계산")])
           + K.more("신경망 안에서 크기를 맞추는 층", "입력만 맞춰도 층을 지나며 값의 크기가 다시 흐트러질 수 있어요. 층 사이에서 묶음마다 크기를 맞추는 층이 BatchNorm이에요. 깊은 신경망에서 입력을 그대로 더해 주는 잔차 연결과 함께 쓰는 모습은 <a href=\"cnn.html\">CNN</a> ⑦에 있어요.")),
    K.step(4, names[4], "같은 콩, 같은 점수로 로지스틱 회귀와 비교해요. 이 표에서는 <b>신경망이 더 낫지 않아요</b>.",
           K.idea("신경망 점수 0.95만 보면 좋아 보여요. 하지만 훨씬 단순한 모델도 0.95라면 신경망을 쓸 이유가 약해요. 그래서 단순한 모델을 기준으로 옆에 둬요.",
                  "신경망은 시작 가중치와 섞는 순서가 무작위라 다시 학습하면 점수가 조금씩 달라요. 그 출발점을 정하는 숫자가 <b>seed</b>예요. 한 번의 점수 차이가 실력인지 운인지 보려면 seed를 바꿔 여러 번 학습해요.")
           + K.result("s4")
           + "<p>왜 그럴까요? 사람이 이미 모양을 잘 나타내는 열 16개를 만들어 뒀어요. 그 열을 곱해 더하는 것만으로 품종이 거의 갈려요. 신경망의 장점은 사진이나 글처럼 <b>좋은 열을 사람이 만들기 어려울 때</b> 크게 드러나요.</p>"
           "<p>여기서 하나를 고른다면 더 작고 빠른 로지스틱 회귀예요. 이 쪽은 신경망을 저장하는 방법까지 보려고 신경망으로 계속 가요.</p>"
           + K.code_table([("LogisticRegression(max_iter=2000)", "선형 점수로 나누는 분류 모델. 품종마다 가중치 16개와 편향 하나"), ("fit(..., seed)", "seed만 바꿔 처음부터 다시 학습")]), "s4"),
    K.step(5, names[5], "방법을 다 정했으니 test를 한 번 열어요. 가장 많이 틀린 건 <b>DERMASON과 SIRA를 서로 바꿔 답한</b> 콩이에요.",
           K.idea("점수 하나로는 무엇을 틀리는지 알 수 없어요. 실제 품종을 행에, 모델의 답을 열에 놓고 콩 수를 세면(<b>혼동 행렬</b>) 어떤 품종끼리 헷갈리는지 보여요.",
                  "test 점수를 보고 모델을 다시 고르면 test도 고르는 데 쓴 셈이라, 처음 보는 콩에서의 점수라고 말할 수 없어요.")
           + K.result("s5") + K.out("fig")
           + K.code_table([("confusion_matrix(y_test, pred)", "행이 실제, 열이 예측인 개수 표. scikit-learn의 약속이에요")]), "s5"),
    K.step(6, names[6], "가중치와 함께 <b>열 이름, 품종 이름, 평균, 표준편차</b>를 한 파일에 저장해요. 새로 켠 Python에서도 같은 답이 나와요.",
           K.idea("학습한 모델은 Python을 끄면 사라져요. 가중치를 파일로 남기면 다시 학습하지 않고 쓸 수 있어요.",
                  "그런데 가중치만으로는 부족해요. ③에서 봤듯 이 신경망은 <b>맞춘 값</b>만 알아들어요. 새 콩의 넓이 28,395를 무엇으로 빼고 나눌지, 16칸이 어떤 순서였는지, 5번이 어떤 품종인지도 같이 있어야 답이 돼요.")
           + K.result("s6") + K.out("lost")
           + "<p>그래서 <code>name_beans</code>는 받은 표에서 <b>파일에 적힌 이름과 순서대로</b> 열을 꺼내고, <b>파일에 적힌 평균과 표준편차</b>로 맞춰요. 열이 하나라도 없으면 pandas가 바로 오류를 내요.</p>"
           + K.code_table([("net.state_dict()", "층 이름 → 가중치 Tensor를 담은 dict"), ("load_state_dict(...)", "같은 모양의 신경망에 가중치를 끼우기. 가중치 파일에는 모양을 만드는 코드가 없어서 <code>make_net</code>을 먼저 불러요"),
                           ("weights_only=True", "Tensor, 글자, 숫자, 리스트 같은 값만 읽어요. 이 설정이 없으면 파일 속 코드가 실행될 수 있어요"), (".eval()", "채점 모드. 이 신경망에는 달라지는 층이 없지만 Dropout이나 BatchNorm이 있으면 꼭 필요해요"),
                           ("beans[saved[\"columns\"]]", "이름으로 열을 골라 순서까지 맞추기")]), "s6"),
]
practice = [
    ("scikit-learn 모델과 함께 쓴다", "<code>StandardScaler</code>와 모델을 <code>Pipeline</code>으로 묶으면 크기 맞추기까지 한 덩어리로 저장돼요. 묶는 방법은 <a href=\"ml-regression-classification.html\">회귀와 분류</a> ③에 있어요."),
    ("학습이 길다", "바퀴마다 valid 손실을 재고, 가장 좋았던 때의 가중치를 저장해 둬요. 여기서는 30바퀴로 고정했어요. 조기 종료는 <a href=\"dl-training-stability.html\">학습을 안정시키기</a> ⑩에 있어요."),
    ("학습을 이어서 하고 싶다", "가중치 말고도 Optimizer의 상태(<code>opt.state_dict()</code>)와 몇 바퀴째인지를 같이 저장해요. Adam은 지금까지의 기울기를 기억하고 있어서, 빼면 처음부터 다시 적응해요."),
    ("GPU에서 학습하고 CPU에서 읽는다", "<code>torch.load(path, map_location=\"cpu\")</code>로 읽어요."),
    ("다시 읽은 모델이 맞는지 확인하고 싶다", "저장할 때 콩 몇 알의 점수도 남겨 두고, 읽은 모델이 같은 점수를 내는지 <code>torch.allclose</code>로 대 봐요. PC나 버전이 다르면 끝자리가 조금 다를 수 있어요."),
    ("출처를 모르는 모델 파일", "읽지 않는 게 안전해요. 읽어야 하면 <code>weights_only=True</code>를 꼭 켜요."),
    ("서비스에서 쓴다", "요청마다 파일을 읽지 않고, 앱이 켜질 때 한 번 읽어 둬요. 함수를 주소로 여는 방법은 <a href=\"../backend/fastapi.html\">FastAPI</a>에 있어요."),
]
libs = [("①", "<code>train_test_split(stratify=)</code>, <code>drop_duplicates()</code>", "비율을 지켜 나누기 (scikit-learn), 똑같은 행 지우기 (pandas)"),
        ("②", "<code>nn.Sequential</code>, <code>nn.functional.cross_entropy</code>, <code>torch.optim.Adam</code>, <code>torch.manual_seed</code>", "모델, 손실, 학습 (torch)"),
        ("②⑤", "<code>f1_score</code>, <code>confusion_matrix</code>", "채점 (scikit-learn)"), ("③", "<code>Tensor.mean(dim=0)</code>, <code>Tensor.std(dim=0)</code>", "열마다 평균과 표준편차"),
        ("④", "<code>LogisticRegression</code>", "비교할 단순한 모델 (scikit-learn)"), ("⑥", "<code>torch.save</code>, <code>torch.load</code>, <code>state_dict</code>, <code>load_state_dict</code>", "저장하고 읽기 (torch)")]
K.build(ROOT / "topics" / "model" / "bean-net.html", title="표 데이터로 신경망 만들고 저장하기", h1="표 데이터로 신경망 만들고 저장하기: 콩 품종 맞히기", track="모델",
        crumb="모델 &gt; 딥러닝 기초",
        one_line="표로 여러 종류 중 하나를 맞히려면 <b>종류마다 점수 하나</b>를 내는 신경망을 만들고, <b>열마다 크기를 맞춰</b> 넣어요. 저장할 때는 가중치뿐 아니라 <b>열 이름, 평균, 표준편차, 종류 이름</b>을 함께 남겨야 다시 쓸 수 있어요.",
        why=why, whole=whole, steps=steps, code_file="examples/bean_net/bean_net.py", practice=practice, libs=libs,
        libs_note="<code>tensors</code>, <code>make_net</code>, <code>fit</code>, <code>predict</code>, <code>macro_f1</code>, <code>scale</code>, <code>load</code>, <code>name_beans</code>는 이 파일 안에서 정의한 함수예요.",
        next_rows=[("<a href=\"dl-training-stability.html\">학습을 안정시키기</a>", "학습률, 과적합, 가장 좋던 때로 되돌리기"), ("<a href=\"ml-metrics-clustering.html\">평가지표</a>", "Precision, Recall, F1 계산"),
                   ("<a href=\"../backend/clean-beans.html\">표 살펴보고 고치기</a>", "같은 콩 표에서 중복과 오류 찾기"), ("<a href=\"cnn.html\">CNN</a>", "사진을 바로 넣는 신경망, 잔차 연결과 BatchNorm")],
        sources=["다루는 범위: 2부 Day06 (2026-12-28) AI Core 인공신경망 중 다중 분류, 데이터 나누기, 표준화, 기준 모델 비교, 혼동 행렬, 모델 저장과 복원. 뉴런, XOR, 역전파는 <a href=\"dl-tensor-training.html\">Tensor와 신경망 학습</a>에, 잔차 연결은 <a href=\"cnn.html\">CNN</a>에 있어요",
                 "데이터: <a href=\"https://archive.ics.uci.edu/dataset/602/dry+bean+dataset\" target=\"_blank\">UCI Dry Bean Dataset</a> (CC BY 4.0). Koklu, M. and Ozkan, I.A. (2020). Multiclass Classification of Dry Beans Using Computer Vision and Machine Learning Techniques. Computers and Electronics in Agriculture, 174, 105507. 똑같은 행 68개를 지우고 썼어요",
                 "결과 값과 그림: <code>tools/pages/bean_net.py</code>가 단계별로 실제 실행한 결과. ⑥은 새 Python을 따로 켜서 확인했어요",
                 "공식 문서: <a href=\"https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html\" target=\"_blank\">PyTorch 모델 저장하고 불러오기</a>, <a href=\"https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html\" target=\"_blank\">CrossEntropyLoss</a>, <a href=\"https://docs.pytorch.org/docs/stable/generated/torch.load.html\" target=\"_blank\">torch.load</a>, <a href=\"https://scikit-learn.org/stable/modules/preprocessing.html\" target=\"_blank\">scikit-learn 전처리</a>"])
shutil.rmtree(tmp)
for k in ("s2", "s3", "score", "s4", "s5", "s6", "lost", "scale"):
    print(k, outs[k].get("lines") or outs[k].get("rows"), outs[k]["notes"])
