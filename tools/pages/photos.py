"""모델 > 이미지 > 진짜 사진 분류하기 (2부 Day07 2026-12-29).
실행: practice_assignment/.venv/Scripts/python.exe tools/pages/photos.py   (CPU로 2분쯤, 처음에는 ResNet18 가중치 45MB를 받음)
핵심 질문: 사진이 몇백 장뿐일 때, 진짜 사진을 잘 맞히는 분류기를 어떻게 만들까?
데이터: examples/photos/data (Open Images V7에서 고른 CC BY 2.0 사진, 출처는 data/sources.csv)
"""
from collections import Counter
from importlib.metadata import version
from pathlib import Path
import shutil
import sys

import torch
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "photos"
IMG = ROOT / "topics" / "model" / "img" / "photos"
IMG.mkdir(parents=True, exist_ok=True)
FILE = "photo_classifier.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
work = S.workdir(EX)
ns = S.run(code, 6, work, filename=FILE)
classes, net, head, small, tuned, broken = (ns[k] for k in ("classes", "net", "head", "small", "tuned", "broken"))
X_train, y_train, X_valid, y_valid, y_test = (ns[k] for k in ("X_train", "y_train", "X_valid", "y_valid", "y_test"))
pct = lambda v: f"{v:.1%}"  # noqa: E731
count = lambda ps: sum(p.numel() for p in ps)  # noqa: E731
KO = {"bear": "곰", "cat": "고양이", "dog": "개", "frog": "개구리", "lion": "사자", "tiger": "호랑이"}
ko = [KO[c] for c in classes]
outs = {}
EXAMPLE = {"lion": 10, "cat": 5}                                  # 얼굴이 잘 보이는 사진으로


def photo(src, name):
    Image.open(src).resize((160, 160), Image.LANCZOS).save(IMG / name, quality=82)
    return f"img/photos/{name}"


files = {s: [Path(p) for p, _ in __import__("torchvision").datasets.ImageFolder(EX / "data" / s).samples] for s in ("train", "test")}
# ---------- 왜 ----------
outs["data"] = S.images("train 사진 예시", [(photo(files["train"][[i for i, y in enumerate(y_train.tolist()) if y == k][EXAMPLE.get(c, 3)]], f"ex_{c}.jpg"), KO[c]) for k, c in enumerate(classes)],
                        [f"train {len(y_train)}장(종류마다 40장), valid {len(y_valid)}장, test {len(y_test)}장(종류마다 20장)이에요. 찍은 사람과 원본 주소는 실습 파일의 <code>data/sources.csv</code>에 있어요."])

# ---------- ① ----------
raw = Image.open(files["train"][0]).convert("RGB")
px = raw.getpixel((112, 112))
prep = ns["prep"]
S.claim(tuple(X_train.shape) == (240, 3, 224, 224) and Counter(y_train.tolist()) == {k: 40 for k in range(6)}, "train 240장, 종류마다 40장")
outs["s1"] = S.box("① 실행 결과", [(f"X_train.shape → {tuple(X_train.shape)}", 1), f"classes → {classes}", (f"정규화한 뒤 값의 범위 → {X_train.min():.2f} ~ {X_train.max():.2f}", 2)],
                   ["(사진 수, 색 채널, 세로, 가로)예요. 컬러라서 채널이 빨강, 초록, 파랑 3개예요.", "0~1이던 값에서 채널마다 평균을 빼고 표준편차로 나눠서 음수도 나와요."])
outs["px"] = S.table("첫 사진 한가운데 픽셀이 바뀌는 모습", ["채널", "원래 값", "÷ 255", "평균 빼고 표준편차로 나누기"],
                     [[n, v, f"{v / 255:.3f}", f"({v / 255:.3f} − {m}) ÷ {s} = <b>{(v / 255 - m) / s:+.2f}</b>"] for n, v, m, s in zip(("빨강", "초록", "파랑"), px, prep.mean, prep.std)],
                     ["평균과 표준편차는 우리 사진에서 구한 게 아니에요. ResNet18이 배울 때 쓴 숫자라, 빌려 쓰는 쪽이 똑같이 맞춰야 해요."])

# ---------- ② ③ ----------
small_train = ns["accuracy"](small, X_train, y_train)
S.claim(ns["small_acc"] < 0.5 and small_train < 0.5, "작은 CNN은 train도 valid도 절반을 못 맞힌다")
outs["s2"] = S.box("② 작은 CNN을 10바퀴 학습", [f"배우는 숫자 → {count(small.parameters()):,}개", (f"train 정확도 → {pct(small_train)}", 1), (f"small_acc (valid) → {pct(ns['small_acc'])}", 2)],
                   ["배운 사진조차 절반도 못 맞혀요. 외운 게 아니라 아직 <b>제대로 배우지 못한</b> 상태예요.", f"여섯 중 하나를 그냥 찍으면 {pct(1 / 6)}예요. 그보다는 낫지만 쓸 수는 없어요."])
S.claim(ns["head_acc"] > 0.95, "Head만 배워도 95% 넘게")
outs["s3"] = S.box("③ 특징 512개로 마지막 층만 학습", [(f"F_train.shape → {tuple(ns['F_train'].shape)}", 1), (f"배우는 숫자 → {count(head.parameters()):,}개  (ResNet18의 나머지 {count(net.parameters()):,}개는 그대로)", 2),
                                                 (f"head_acc (valid) → {pct(ns['head_acc'])}", 3)],
                   ["사진 한 장(숫자 150,528개)이 특징 512개로 줄었어요.", "512 × 6 + 6이에요. ②의 작은 CNN보다도 적게 배워요.",
                    f"valid {len(y_valid)}장 중 {round((1 - ns['head_acc']) * len(y_valid))}장만 틀렸어요. ②와 같은 사진 {len(y_train)}장으로 배운 결과예요."])
outs["why"] = S.table(f"같은 사진 {len(y_train)}장으로 배운 두 분류기 (valid {len(y_valid)}장)", ["방법", "배우는 숫자", "정확도"],
                      [["작은 CNN을 처음부터 (②)", f"{count(small.parameters()):,}개", f"<span class=\"bad\">{pct(ns['small_acc'])}</span>"],
                       ["<b>ResNet18을 빌리고 마지막 층만 (③)</b>", f"{count(head.parameters()):,}개", f"<b>{pct(ns['head_acc'])}</b>"]],
                      ["두 방법은 신경망의 모양도 달라요. 그래서 이 차이가 전부 \"미리 배운 덕분\"이라고는 할 수 없지만, 사진이 적을 때 어느 쪽에서 시작할지는 분명해요."])

# ---------- ④ ----------
loss = lambda m: torch.nn.functional.cross_entropy(ns["scores"](m, X_valid), y_valid).item()  # noqa: E731
head_loss = torch.nn.functional.cross_entropy(ns["scores"](head, ns["F_valid"]), y_valid).item()
said = Counter(ns["scores"](broken, X_valid).argmax(1).tolist())
top, top_n = said.most_common(1)[0]
gap = round((ns["head_acc"] - ns["tuned_acc"]) * len(y_valid))
S.claim(0 <= gap <= 3, "조심스러운 미세조정은 ③과 두세 장 차이 안이고 더 낫지 않다")
S.claim(ns["broken_acc"] < 0.35 and top_n > 80, "크게 고치면 무너지고 거의 한 종류로 답한다")
n_open = count(p for p in tuned.parameters() if p.requires_grad)
outs["s4"] = S.table("④ 뒤쪽 묶음(layer4)까지 3바퀴 더 학습 (valid)", ["방법", "layer4의 학습률", "정확도", "손실"],
                     [["마지막 층만 (③)", "고정", f"<b>{pct(ns['head_acc'])}</b>", f"{head_loss:.3f}"], ["조금씩 고치기", "0.0001", pct(ns["tuned_acc"]), f"{loss(tuned):.3f}"],
                      ["새 층과 같은 폭으로 고치기", "0.001", f"<span class=\"bad\">{pct(ns['broken_acc'])}</span>", f"{loss(broken):.3f}"]],
                     [f"배우는 숫자가 {count(head.parameters()):,}개에서 {n_open:,}개로 늘었는데 정확도는 오르지 않았어요. ③보다 {gap}장 더 틀렸지만 {len(y_valid)}장 중 {gap}장이라 못하다고 단정할 수도 없어요. <b>더 고친다고 늘 좋아지지는 않는다</b>는 것까지만 알 수 있어요.",
                      f"학습률을 열 배로 키우면 무너져요. valid {len(y_valid)}장 중 {top_n}장을 {ko[top]}{K.josa(ko[top], '이라고', '라고')} 답했어요. 사진 수백 장으로 크게 고치다가 미리 배운 특징을 망가뜨린 거예요."])

# ---------- ⑤ ----------
sure, pred, wrong = ns["sure"], ns["pred"], ns["wrong"]
S.claim(ns["test_acc"] > 0.95 and 0 < len(wrong) <= 6, "test도 95% 넘고, 틀린 사진이 몇 장 있다")
right_mid = sure[pred == y_test].median().item()
S.claim(max(sure[wrong].tolist()) < 0.6 < right_mid, "틀린 사진은 확률이 낮다")
outs["s5"] = S.box(f"⑤ test {len(y_test)}장", [(f"test_acc → {pct(ns['test_acc'])}", 1), (f"맞힌 사진의 가장 큰 확률 → 가운데 값 {right_mid:.2f}", 2)],
                   [f"{len(wrong)}장 틀렸어요.", "맞힌 사진에서는 대체로 한 종류에 확률을 몰아줘요."])
outs["wrong"] = S.images("틀린 사진", [(photo(files["test"][i], f"wrong_{n}.jpg"), f"정답 {ko[y_test[i]]} → {ko[pred[i]]} ({sure[i]:.0%})") for n, i in enumerate(wrong)],
                         ["괄호는 모델이 그 답에 준 확률이에요. 틀린 사진에는 확률을 낮게 줬어요. 왜 헷갈렸는지는 사진만 봐서는 확정할 수 없어요. 배경이나 자세 같은 이유를 짐작했다면, 그런 사진을 더 모아 다시 재 봐야 해요."])

# ---------- ⑥ ----------
ans, p = ns["answer"]
S.claim(ans in classes and p > 0.4, "말 사진에도 여섯 중 하나로 답한다")
full = ns["scores"](head, ns["scores"](net, prep(Image.open(EX / "data" / "horse.jpg").convert("RGB")).unsqueeze(0))).softmax(1)[0]
outs["s6"] = S.images("⑥ 여섯 종류에 없는 말 사진", [(photo(EX / "data" / "horse.jpg", "horse.jpg"), f"answer → {KO[ans]} ({p:.0%})")],
                      [f"확률은 {', '.join(f'{KO[c]} {v:.0%}' for c, v in sorted(zip(classes, full.tolist()), key=lambda t: -t[1])[:3])} 순서예요. 여섯 개의 합이 늘 1이라 \"모르겠다\"는 칸이 없어요. 배우지 않은 동물도 여섯 중 하나로 답해요."])

flow = [[1, "읽기", "모델이 배운 모양으로", "(240, 3, 224, 224)"], [2, "처음부터", "작은 CNN", pct(ns["small_acc"])], [3, "빌려 쓰기", "마지막 층만", pct(ns["head_acc"])],
        [4, "더 고치기", "학습률 두 가지", f"{pct(ns['tuned_acc'])}, {pct(ns['broken_acc'])}"], [5, "test 한 번", "틀린 사진", pct(ns["test_acc"])], [6, "내 사진", "없는 종류", "그래도 답함"]]
S.save(ROOT / "topics" / "model" / "photo-classifier-data.js", {"code": code, "names": names, "range": [1, 6], "outs": outs, "flow": flow,
       "env": f"Python {sys.version.split()[0]}, PyTorch {torch.__version__}, torchvision {version('torchvision')}, CPU (seed 0)"})

why = f"""<p>동물 사진을 보고 여섯 종류 중 무엇인지 맞히고 싶어요. 그런데 배울 사진이 종류마다 40장뿐이에요.</p>{K.out("data")}
<p>진짜 사진은 까다로워요. 같은 곰이라도 색, 자세, 배경, 크기가 제각각이에요. 이걸 견디는 특징을 처음부터 배우려면 사진이 아주 많이 필요해요. 그래서 <b>사진 100만 장 이상으로 이미 배운 신경망</b>을 빌려 와요(<b>전이학습</b>).</p>{K.out("why")}
<p>여기서는 torchvision이 나눠 주는 <b>ResNet18</b>을 빌려요. ImageNet이라는 큰 사진 묶음으로 1,000종류를 구분하도록 배운 CNN이에요.</p>"""
whole = '<p>상자를 누르면 그 단계로 가요. ③까지가 핵심이고, ④부터는 더 나아지는지와 어디서 틀리는지를 확인해요.</p><div class="flow" id="flow"></div>'
steps = [
    K.step(1, names[1], "폴더 이름을 정답으로 읽고, 빌려 올 모델이 배울 때와 <b>똑같은 방식으로</b> 사진을 바꿔요.",
           K.idea("빌려 온 모델은 특정한 크기와 숫자 범위의 사진만 봐 왔어요. 다른 모양으로 넣으면 계산은 되지만, 배운 적 없는 입력이라 특징이 엉뚱해져요.",
                  "다행히 가중치와 함께 \"사진을 이렇게 바꿔서 넣으세요\"라는 변환도 들어 있어요. 숫자를 외워 적지 않고 그걸 그대로 꺼내 써요.")
           + K.result("s1") + K.out("px")
           + K.code_table([("ResNet18_Weights.DEFAULT", "빌려 올 가중치. 여기서는 어떤 가중치인지만 정하고, 받는 건 ③이에요"), ("weights.transforms()", "짧은 쪽을 256으로 → 가운데 224×224 → 0~1 값 → 정규화"),
                           ("ds.targets", "사진마다 정답 번호. 폴더 이름을 알파벳 순으로 세워 0부터")]), "s1"),
    K.step(2, names[2], f"비교할 기준이에요. 합성곱 두 층짜리 CNN을 우리 사진으로만 가르치면 valid 정확도가 <b>{pct(ns['small_acc'])}</b>예요.",
           K.idea("빌려 오는 게 얼마나 이득인지 알려면 빌리지 않은 쪽도 해 봐야 해요.",
                  "처음에는 모든 필터가 무작위예요. 선과 털의 결 같은 기본 무늬부터 사진 240장으로 다 배워야 해요.")
           + K.result("s2")
           + K.code_table([("nn.Conv2d(3, 32, 3, padding=1)", "빨강, 초록, 파랑 세 장을 함께 보는 3×3 필터 32개"), ("nn.AdaptiveAvgPool2d(1)", "필터마다 지도 전체를 평균 하나로. 사진 한 장이 숫자 64개가 돼요"),
                           ("fit(model, params, X, epochs)", "<code>params</code>로 받은 가중치만 고쳐요. ③④에서도 그대로 써요"), ("X.split(32)", "한꺼번에 넣으면 메모리를 많이 쓰니 32장씩 채점")]), "s2"),
    K.step(3, names[3], f"ResNet18의 마지막 층을 떼고, 그 앞에서 나오는 <b>특징 512개</b>로 여섯 종류를 고르는 층 하나만 배워요. valid 정확도가 <b>{pct(ns['head_acc'])}</b>로 올라요.",
           K.idea("ResNet18은 두 부분으로 볼 수 있어요. 사진을 특징 512개로 바꾸는 앞부분(<b>Backbone</b>)과, 그 특징으로 1,000종류를 고르는 마지막 층(<b>Head</b>)이에요.",
                  "우리는 1,000종류가 필요 없으니 Head만 떼고 여섯 종류짜리를 새로 붙여요. Backbone은 고치지 않으니 사진마다 특징을 <b>한 번만</b> 뽑아 두면 돼요. 그다음은 512열짜리 표를 배우는 것과 같아서 금방 끝나요.")
           + K.result("s3")
           + "<p><code>.eval()</code>을 꼭 붙여요. ResNet18 안에는 BatchNorm(값의 크기를 고르게 맞추는 층)이 있는데, 학습 모드에서는 사진이 지나갈 때마다 기억해 둔 평균과 분산을 바꿔요. 채점 모드로 두면 빌려 온 그대로예요.</p>"
           + K.code_table([("resnet18(weights=weights)", "모양을 만들고 가중치를 끼워요. 처음 한 번 약 45MB를 내려받아 저장해 둬요"), ("net.fc", "ResNet18의 마지막 층 이름. 원래 512 → 1,000"), ("nn.Identity()", "받은 값을 그대로 내보내는 층"),
                           ("fit(head, ..., F_train, ...)", "사진 대신 특징을 넣어 ②와 같은 함수로 학습")])
           + K.more("마지막 층을 바꿔 끼우는 방식", "<code>net.fc = nn.Linear(512, 6)</code>으로 바로 갈아 끼우고 나머지를 <code>requires_grad_(False)</code>로 잠가도 같은 생각이에요. 사진을 매번 다르게 뒤집거나 잘라서 넣을 때는(증강) 특징이 매번 달라지니 이 방식을 써요."), "s3"),
    K.step(4, names[4], "Backbone의 마지막 묶음까지 우리 사진에 맞춰 고쳐 봐요(<b>미세조정</b>). 학습률이 크면 <b>빌려 온 특징이 망가져요</b>.",
           K.idea("빌려 온 특징이 우리 사진에 꼭 맞지는 않을 수 있어요. 그럴 때 뒤쪽 층을 조금 고쳐요. 앞쪽 층은 선이나 색처럼 어디에나 쓰는 무늬라 그대로 둬요.",
                  "층마다 사정이 달라요. 새로 붙인 층은 고칠 게 많고, 이미 잘 배운 층은 조금만 움직여야 해요. 그래서 <b>학습률을 따로</b> 줘요.")
           + K.result("s4")
           + "<p>이 결과라면 ③을 골라요. 정확도가 뒤지지 않고 훨씬 단순해요. 미세조정은 사진이 더 많거나, 의료 영상처럼 빌려 온 모델이 본 사진과 많이 다를 때 다시 해 볼 만해요.</p>"
           + K.code_table([("requires_grad_(False)", "모델 전체를 한 번에 잠그기. 밑줄로 끝나면 그 자리에서 바꾼다는 뜻"), ("model.layer4", "ResNet18의 네 묶음(layer1~4) 중 마지막"),
                           ("[{\"params\": ..., \"lr\": ...}, ...]", "Optimizer에 묶음별로 다른 학습률 주기"), ("copy.deepcopy(net)", "③의 모델은 남겨 두고 복사본을 고치기")]), "s4"),
    K.step(5, names[5], "valid로 고른 ③을 test로 한 번 채점하고, 틀린 사진을 직접 봐요.",
           K.idea("③과 ④ 중 하나를 고를 때 valid를 썼으니, 그 점수는 조금 후해요. 고르는 데 쓰지 않은 test로 마지막에 한 번 재요.",
                  "정확도 숫자만으로는 무엇을 고쳐야 할지 몰라요. 틀린 사진과, 모델이 그 답을 얼마나 확신했는지를 같이 봐요.")
           + K.result("s5") + K.out("wrong")
           + K.code_table([(".softmax(1)", "사진마다 점수 6개를 합이 1인 확률로"), ("prob.max(1)", "가장 큰 값과 그 번호를 함께 돌려줘요"), ("(pred != y_test).nonzero()", "틀린 사진의 번호")]), "s5"),
    K.step(6, names[6], "사진 파일 하나를 받아 답하는 함수를 만들어요. <b>배우지 않은 동물</b>을 넣어도 여섯 중 하나로 답해요.",
           K.idea("쓸 때도 ①과 똑같은 변환을 거쳐야 해요. 그래서 <code>prep</code>을 다시 써요.",
                  "모델은 여섯 종류밖에 몰라요. 말 사진을 넣으면 어떻게 될까요?")
           + K.result("s6")
           + "<p>그래서 실제로 쓸 때는 가장 큰 확률이 기준보다 낮으면 사람에게 넘겨요. 다만 배우지 않은 사진에도 높은 확률을 줄 수 있어서, 확률만으로 다 걸러지지는 않아요.</p>"
           + K.code_table([(".convert(\"RGB\")", "흑백 사진이나 투명 배경 사진도 세 채널로"), (".unsqueeze(0)", "(3, 224, 224) → (1, 3, 224, 224). 모델은 늘 여러 장 묶음을 받아요")]), "s6"),
]
practice = [
    ("내 사진으로 바꿔 본다", "<code>data/train</code>, <code>valid</code>, <code>test</code> 아래에 종류 이름으로 폴더를 만들고 사진을 넣어요. 종류 수가 여섯이 아니면 코드의 <code>6</code>을 <code>len(classes)</code>로 바꿔요."),
    ("연달아 찍은 비슷한 사진이 있다", "같은 장면은 한 묶음(train이나 test)에만 넣어요. 양쪽에 나뉘면 외운 사진으로 점수를 얻어요."),
    ("사진이 적어 외워 버린다", "학습할 때만 좌우로 뒤집거나 조금 잘라서 넣어요(증강). valid와 test에는 하지 않아요."),
    ("정답이 틀린 사진이 섞여 있다", "공개 데이터에도 흔해요. 이 사진들도 원래 곰 폴더에 수달과 사향소가, 사자 폴더에 퓨마가 들어 있어서, 학습하기 전에 눈으로 보고 뺐어요."),
    ("종류마다 사진 수가 많이 다르다", "정확도 대신 종류별로 봐요. 적은 종류에 무게를 주는 방법은 <a href=\"transfer-learning.html\">전이학습과 오류 분석</a> ⑥⑦에 있어요."),
    ("학습이 느리다", "모델과 사진을 <code>.to(\"cuda\")</code>로 GPU에 올려요. 둘 다 같은 장치에 있어야 해요."),
    ("저장했다가 다시 쓴다", "가중치와 함께 <b>종류 이름의 순서</b>와 <b>어떤 변환을 썼는지</b>를 남겨요. 방법은 <a href=\"bean-net.html\">표 데이터로 신경망 만들고 저장하기</a> ⑥과 같아요."),
]
libs = [("①", "<code>ResNet18_Weights.DEFAULT.transforms()</code>, <code>datasets.ImageFolder</code>", "모델에 맞는 변환, 폴더째 읽기 (torchvision)"), ("②", "<code>nn.Conv2d</code>, <code>nn.AdaptiveAvgPool2d</code>, <code>nn.functional.cross_entropy</code>", "작은 CNN과 손실 (torch)"),
        ("③", "<code>resnet18(weights=)</code>, <code>nn.Identity</code>, <code>.eval()</code>", "빌려 오기, 마지막 층 떼기"), ("④", "<code>requires_grad_</code>, Optimizer의 묶음별 <code>lr</code>", "일부만 열어 고치기"),
        ("⑤⑥", "<code>softmax</code>, <code>Tensor.max(1)</code>, <code>Image.open().convert(\"RGB\")</code>", "확률, 사진 파일 읽기 (torch, Pillow)")]
K.build(ROOT / "topics" / "model" / "photo-classifier.html", title="진짜 사진 분류하기", h1="진짜 사진 분류하기: ResNet18 빌려 쓰기", track="모델", crumb="모델 &gt; 이미지",
        one_line="사진이 몇백 장뿐이면 처음부터 배우지 말고, <b>큰 사진 묶음으로 미리 배운 모델</b>을 빌려 <b>마지막 층만</b> 새로 배워요. 사진은 그 모델이 배울 때와 <b>같은 방식으로</b> 바꿔 넣고, 더 고칠 때는 학습률을 아주 작게 해요.",
        why=why, whole=whole, steps=steps, code_file="examples/photos/photo_classifier.py", practice=practice, libs=libs,
        libs_note="<code>load</code>, <code>fit</code>, <code>scores</code>, <code>accuracy</code>, <code>finetune</code>, <code>name_photo</code>는 이 파일 안에서 정의한 함수예요.",
        next_rows=[("<a href=\"transfer-learning.html\">전이학습과 오류 분석</a>", "종류마다 사진 수가 다를 때, precision과 recall"), ("<a href=\"cnn.html\">CNN과 이미지 분류</a>", "합성곱, 풀링, 잔차 연결이 하는 일"),
                   ("<a href=\"object-detection.html\">객체 탐지</a>", "무엇인지뿐 아니라 어디 있는지까지")],
        sources=["다루는 범위: 2부 Day07 (2026-12-29) AI Core CNN과 Vision 중 사진 전처리, 작은 CNN 학습, 사전학습 ResNet18, 동결, 미세조정, 학습률 나누기, 오답 분석. 합성곱 계산과 잔차 연결은 <a href=\"cnn.html\">CNN과 이미지 분류</a>에 있어요",
                 "데이터: <a href=\"https://storage.googleapis.com/openimages/web/index.html\" target=\"_blank\">Open Images V7</a>에서 고른 사진 481장. 모두 <a href=\"https://creativecommons.org/licenses/by/2.0/\" target=\"_blank\">CC BY 2.0</a>이고, 짧은 쪽을 224픽셀로 줄여 가운데를 잘랐어요. 사진마다 찍은 사람, 원본 주소, 바꾼 내용은 <a href=\"../../examples/photos/data/sources.csv\">sources.csv</a>에 있어요. 정답이 틀린 사진과 사람 얼굴이 보이는 사진은 미리 뺐어요",
                 "결과 값: <code>tools/pages/photos.py</code>가 단계별로 실제 실행한 결과 (seed 0)",
                 "공식 문서: <a href=\"https://docs.pytorch.org/vision/stable/models.html\" target=\"_blank\">torchvision 모델과 가중치</a>, <a href=\"https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html\" target=\"_blank\">Transfer Learning for Computer Vision</a>, <a href=\"https://docs.pytorch.org/docs/stable/optim.html\" target=\"_blank\">torch.optim (묶음별 학습률)</a>"])
shutil.rmtree(work)
for k in outs:
    print(k, outs[k].get("lines") or outs[k].get("rows") or outs[k].get("images"), outs[k]["notes"])
