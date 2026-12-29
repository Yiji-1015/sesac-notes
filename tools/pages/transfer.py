"""모델 > 이미지 > 전이학습과 오류 분석.
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/pages/transfer.py
"""
import sys
import warnings
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

import torch  # noqa: E402
from PIL import Image  # noqa: E402

warnings.filterwarnings("ignore")
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "transfer"
IMG = ROOT / "topics" / "model" / "img" / "transfer"
IMG.mkdir(parents=True, exist_ok=True)
code = S.parse((EX / "shapes_transfer.py").read_text(encoding="utf-8"))
run = lambda k, patch=None: S.run(code, k, S.workdir(EX), patch, filename="shapes_transfer.py")  # noqa: E731


def save(t, name):
    a = (t.permute(1, 2, 0).clamp(0, 1) * 255).byte().numpy()
    Image.fromarray(a).resize((96, 96), Image.NEAREST).save(IMG / name)
    return f"img/transfer/{name}"


n2, n4, ns = run(2), run(4), run(8)
cl = ns["classes"]
r2, r4, r5 = n2["report"](n2["scratch"]), n4["report"](n4["frozen"]), ns["report"](ns["finetuned"])
outs = {}
Xt, yt = ns["X_train"], ns["y_train"]
_cnt = ns["counts"]
big_small = max(_cnt.values()) / min(_cnt.values())   # 가장 많은 종류 ÷ 가장 적은 종류
S.claim(max(_cnt, key=_cnt.get) == "circle" and min(_cnt, key=_cnt.get) == "triangle", "원이 가장 많고 세모가 가장 적다")
S.claim(r4["macro_f1"] > 0.95 and r4["macro_f1"] > r2["macro_f1"] + 0.2, "④ Head만 배워도 거의 다 맞히고, ②보다 훨씬 낫다")
outs["data"] = S.images("train 그림 예시 (32×32로 맞춤)", [(save(Xt[yt == c][i], f"ex{c}{i}.png"), cl[c]) for c in range(3) for i in range(2)],
                        [f"train 개수: {', '.join(f'{k} {v}장' for k, v in ns['counts'].items())}. 원이 세모의 {big_small:.0f}배예요. valid는 종류마다 30장씩이에요."])
outs["why"] = S.table("같은 구조, 같은 학습 횟수(5번)로 비교 (valid 90장)", ["방법", "정확도", "macro F1"],
                      [["처음부터 학습 (②)", f"{r2['accuracy']:.3f}", f"<span class=\"bad\">{r2['macro_f1']:.3f}</span>"], ["미리 배운 Backbone + Head만 학습 (④)", f"{r4['accuracy']:.3f}", f"<b>{r4['macro_f1']:.3f}</b>"]],
                      ["그림 180장, 5번 학습으로는 처음부터 배우기 어려워요. 다른 도형 그림으로 <b>이미 배운 특징 뽑기 부분</b>을 빌려 오면, 분류하는 마지막 층만 배워도 거의 다 맞혀요."])
outs["s1"] = S.box("① 실행 결과", [(f"X_train.shape → {tuple(Xt.shape)}", 1), f"classes → {cl}", (f"counts → {ns['counts']}", 2)],
                   ["40×40 그림을 32×32로 줄였어요. 빌려 올 모델이 그 크기로 배웠기 때문이에요. 입력 모양은 빌려 온 모델과 맞춰야 해요.", "종류마다 개수가 크게 달라요 (불균형). ⑥, ⑦에서 다시 봐요."])
outs["s2"] = S.box("② 처음부터 5번 학습", [f"가중치 수 → {sum(p.numel() for p in n2['make_model']().parameters()):,}개", (f"valid → 정확도 {r2['accuracy']:.3f}, macro F1 {r2['macro_f1']:.3f}", 1)],
                   ["무작위 가중치에서 시작해서, 선과 모서리 같은 기본 특징부터 배워야 해요. 데이터와 학습 횟수가 적으면 거기까지 가지 못해요."])
src = ns["source"]
outs["s3"] = S.box("③ source_backbone.npz", [f"{k} → {tuple(src[k].shape)}" for k in src.files if not k.endswith("num_batches_tracked")][:6] + [("load_state_dict → 성공 (이름과 모양이 모두 맞음)", 1)],
                   ["다른 도형 그림 300장으로 미리 학습해 둔 Backbone의 가중치예요 (이 그림들은 우리 train에 없어요). 층 번호와 모양이 우리 <code>make_backbone()</code>과 똑같아서 그대로 끼울 수 있어요."])
n_all = sum(p_.numel() for p_ in n4["frozen"].parameters())
outs["s4"] = S.box("④ Backbone 고정, Head만 5번 학습", [(f"학습하는 가중치 → {n4['trainable']:,}개 / 전체 {sum(p.numel() for p in n4['frozen'].parameters()):,}개", 1), (f"valid → 정확도 {r4['accuracy']:.3f}, macro F1 {r4['macro_f1']:.3f}", 2)],
                   [f"Head(256 → 3)만 배우니 학습할 게 {round(n_all / n4['trainable'])}분의 1로 줄었어요.", "그런데도 ②보다 훨씬 잘 맞혀요. 빌려 온 Backbone이 이미 \"도형을 구분하는 특징\"을 뽑아 주니까요."])
# 고정했는데 eval()을 빠뜨리면: BatchNorm이 기억한 평균과 분산이 바뀐다
leak = run(4, [("model[0].eval()", "pass")])["frozen"][0].state_dict()
kept, before = n4["frozen"][0].state_dict(), n4["pretrained"].state_dict()
S.claim(all(torch.equal(kept[k], before[k]) for k in before), "eval()로 두면 Backbone이 하나도 바뀌지 않는다")
moved = {k for k in before if not torch.equal(leak[k], before[k])}
S.claim(moved == {f"{i}.{n}" for i in (1, 5) for n in ("running_mean", "running_var", "num_batches_tracked")}, "eval()이 없으면 가중치는 그대로고 BatchNorm의 통계만 바뀐다")
_vec = lambda d, k: ", ".join(f"{v:.3f}" for v in d[k][:3].tolist())  # noqa: E731
outs["bn"] = S.table("④에서 model[0].eval()을 빼면 (첫 BatchNorm, 앞의 세 채널)", ["Backbone 안의 값", "빌려 온 값", "eval() 있음", "eval() 없음"],
                     [["합성곱 가중치", _vec({"w": before["0.weight"].flatten()}, "w"), "그대로", "그대로"],
                      ["기억한 평균", _vec(before, "1.running_mean"), "그대로", f"<span class=\"bad\">{_vec(leak, '1.running_mean')}</span>"],
                      ["기억한 분산", _vec(before, "1.running_var"), "그대로", f"<span class=\"bad\">{_vec(leak, '1.running_var')}</span>"]],
                     ["<code>requires_grad = False</code>는 <b>기울기로 고치는 것</b>만 막아요. BatchNorm의 평균과 분산은 기울기가 아니라 지나가는 그림을 보고 바뀌어서, 따로 <code>eval()</code>로 막아야 해요. 오류 메시지는 없어요."])
outs["s5"] = S.box("⑤ 전체를 작은 학습률(0.001)로 5번 더", [(f"valid → 정확도 {r5['accuracy']:.3f}, macro F1 {r5['macro_f1']:.3f}", 1)],
                   [(f"④({r4['macro_f1']:.3f})보다 오히려 조금 떨어졌어요. 그림 180장으로 Backbone까지 고치면, 빌려 온 좋은 특징이 우리 데이터에 맞춰 흐트러질 수 있어요. 데이터가 적을 때는 Head만 배우는 게 나을 때가 많아요. " if r5['macro_f1'] < r4['macro_f1'] else "④와 거의 같아요. 빌려 온 특징이 이미 잘 맞아서 더 고칠 게 없었어요. ")
                    + "원래 데이터와 우리 데이터가 많이 다르고 데이터가 넉넉할수록 미세조정의 효과가 커요."])
pc = ns["per_class"]
_wrong = (ns["pred"] != ns["y_valid"]).nonzero().flatten().tolist()
S.claim(len(_wrong) > 10 and all(cl[int(ns["pred"][i])] == "circle" for i in _wrong), "⑥ ②의 모델이 틀린 그림은 모두 원으로 답했다")
S.claim(pc["circle"]["recall"] == 1 and pc["square"]["recall"] < 0.7 and pc["triangle"]["recall"] < 0.9, "⑥ 원은 다 찾고 네모와 세모는 놓친다")
outs["s6"] = S.table("⑥ ②의 모델을 종류별로 보면 (valid)", ["종류", "train 장수", "precision", "recall"], [[c, _cnt[c], f"{pc[c]['precision']:.2f}", f"{pc[c]['recall']:.2f}"] for c in cl],
                     [f"혼동 행렬 (행: 실제, 열: 예측) → {ns['cm'].tolist()}",
                      f"틀린 {len(_wrong)}장을 <b>모두 \"원\"</b>으로 답했어요. train에 원이 가장 많아서 애매하면 원 쪽으로 기울어요. 원의 recall은 {pc['circle']['recall']:.2f}인데 네모는 {pc['square']['recall']:.2f}예요. 정확도 {r2['accuracy']:.2f} 하나로는 이 치우침이 안 보여요.",
                      "macro F1은 종류마다 F1을 구해 <b>똑같은 무게로</b> 평균 낸 값이라, 적은 종류를 놓치면 바로 떨어져요."])
_show = [i for c in (1, 2) for i in [j for j in _wrong if int(ns["y_valid"][j]) == c][:3]]
outs["s6img"] = S.images(f"틀린 {len(_wrong)}장 중 여섯 장", [(save(ns["X_valid"][i], f"wrong{k}.png"), f"정답 {cl[int(ns['y_valid'][i])]} → 예측 {cl[int(ns['pred'][i])]}") for k, i in enumerate(_show)],
                         ["틀린 그림을 직접 보면 원인을 짐작할 수 있어요. 모양이 작거나, 모서리가 뭉개졌거나, 다른 종류와 닮았는지요."])
_w = dict(zip(cl, [float(w_) for w_ in ns["weight"]]))
rows7 = []
for sd in range(4):                                              # 무게의 효과가 운인지, 시작 가중치를 바꿔 가며
    found = []
    for w_ in (None, ns["weight"]):
        torch.manual_seed(sd)
        m_ = ns["fit"](ns["make_model"](), epochs=5, weight=w_)
        cm_ = ns["confusion_matrix"](ns["y_valid"], ns["predict"](m_, ns["X_valid"]))
        found.append((int(cm_[2, 2]), int(cm_[0, 0]), ns["report"](m_)["macro_f1"]))
    rows7.append(found)
S.claim(all(b_[0] > a_[0] and b_[1] < a_[1] for a_, b_ in rows7), "⑦ 무게를 주면 네 번 모두 세모를 더 찾고 원을 덜 찾는다")
up = sum(b_[2] > a_[2] for a_, b_ in rows7)
S.claim(0 < up < 4, "⑦ macro F1은 오르기도 내리기도 한다")
outs["s7"] = S.table("⑦ 무게 없이 → 무게를 주고 (valid, 종류마다 30장, seed만 바꿔 네 번)", ["seed", "찾은 세모 (가장 적은 종류)", "찾은 원 (가장 많은 종류)", "macro F1"],
                     [[sd, f"{a_[0]} → <b>{b_[0]}</b>", f"{a_[1]} → {b_[1]}", f"{a_[2]:.2f} → {b_[2]:.2f}"] for sd, (a_, b_) in enumerate(rows7)],
                     [f"무게는 {', '.join(f'{k} {v:.1f}' for k, v in _w.items())}이에요. 세모 하나를 틀리면 원 하나를 틀린 것의 {_w['triangle'] / _w['circle']:.0f}배로 쳐요.",
                      "네 번 모두 <b>세모를 더 찾았고, 대신 원을 더 놓쳤어요</b>. 무게는 공짜가 아니라 어느 쪽 실수를 줄일지 고르는 거예요.",
                      f"macro F1은 네 번 중 {up}번만 올랐어요. 무게를 줬다고 전체 성적이 늘 좋아지지는 않아요."])
ts = ns["test_scores"]
S.claim(min(ts["Head만"], ts["미세조정"]) > max(ts["처음부터"], ts["처음부터 + 무게"]) + 0.2 and abs(ts["Head만"] - ts["미세조정"]) <= 2 / 30 + 1e-9, "⑧ 빌려 온 방법들이 크게 낫고, 그 둘의 차이는 30장 중 한두 장")
outs["s8"] = S.table("⑧ test 30장 macro F1 (처음 사용)", ["방법", "macro F1"], [[k, f"{v:.3f}"] for k, v in ts.items()],
                     ["빌려 온 Backbone을 쓴 두 방법이 처음부터 배운 쪽보다 크게 나아요. 무게로 치우침을 달래는 것보다 좋은 특징을 빌려 오는 쪽이 이 그림에서는 훨씬 효과가 컸어요.",
                      "test가 30장뿐이라, Head만 배운 것과 미세조정 중 무엇이 나은지는 이 표로 말할 수 없어요."])
flow = [[1, "데이터", "180장", "불균형"], [2, "처음부터", "5번 학습", "부족함"], [3, "빌려 오기", "npz → Backbone", "모양이 같아야"], [4, "Head만", "Backbone 고정", f"가중치 1/{round(n_all / n4['trainable'])}"], [5, "미세조정", "작은 학습률", "전체 조금"], [6, "종류별", "macro F1", "틀린 그림"], [7, "무게", "적은 종류 ↑", "손실 무게"], [8, "test", "한 번", "비교"]]
S.save(ROOT / "topics" / "model" / "transfer-learning-data.js", {"code": code, "names": S.names(code), "range": [1, 8], "outs": outs, "flow": flow, "env": f"Python {sys.version.split()[0]}, PyTorch {torch.__version__}, CPU (seed 0)"})
why = f"""<p>세 가지 도형(원, 네모, 세모)을 구분하려고 해요. 그런데 그림이 180장뿐이고, 종류마다 개수도 달라요.</p>{K.out("data")}
<p>사람은 처음 보는 물건도 "모서리가 있고 둥글지 않다" 같은 이미 아는 특징으로 알아봐요. 모델도 마찬가지로, <b>다른 데이터로 미리 배운 특징 뽑기 부분</b>을 빌려 쓸 수 있어요. 이걸 <b>전이학습</b>이라고 해요. 실제로 비교하면:</p>{K.out("why")}
<p>CNN은 보통 두 부분이에요. 그림에서 특징을 뽑는 <b>Backbone</b>(합성곱 층들)과, 특징으로 종류를 정하는 <b>Head</b>(마지막 Linear)예요. 전이학습은 Backbone을 빌려 오고 Head는 우리 종류에 맞게 새로 만들어요.</p>"""
whole = """<p>데이터 보기 → 처음부터 학습(기준선) → Backbone 빌려 오기 → Head만 학습 → 전체 미세조정 → 종류별로 보기 → 적은 종류에 무게 → test. 상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>"""
steps = [
    K.step(1, "데이터 읽고 개수 세기", "그림을 빌려 올 모델과 같은 32×32로 맞춰 읽고, 종류마다 몇 장인지 세요.",K.idea("다른 사람이 큰 그림 묶음으로 미리 학습해 둔 모델을 빌려 오려면, 그림을 그 모델이 배울 때와 같은 모양(32×32)으로 맞춰야 해요. 입력 크기가 다르면 빌려 온 가중치가 맞지 않아요.", "종류마다 개수도 먼저 세요. 어떤 종류가 적은지 알아야 ⑥⑦에서 그 종류를 따로 챙길 수 있어요.")
           + 
           K.result("s1")
           + K.code_table([("transforms.Resize((32, 32))", "크기 맞추기"), ("ds.targets", "그림마다 정답 번호 (폴더 순서대로 0, 1, 2)"), ("Counter(y_train.tolist())", "번호별 개수")]), "s1"),
    K.step(2, "처음부터 학습하기", "같은 구조를 무작위 가중치에서 시작해 5번 학습해요. 기준선이에요.",K.idea("빌려 오는 게 얼마나 이득인지 알려면 비교할 기준이 필요해요. 같은 구조를 아무것도 모르는 상태(무작위 가중치)에서 우리 그림만으로 가르쳐 봐요.", "그림이 적으면 모델이 선, 모서리, 무늬 같은 기본기부터 배워야 해서, 몇 번 학습해서는 잘 못 맞혀요.")
           + 
           K.result("s2")
           + K.code_table([("make_backbone()", "합성곱 두 번 + 평균 풀링으로 특징 256개를 뽑는 부분"), ("nn.Sequential(make_backbone(), nn.Linear(256, 3))", "[0] Backbone, [1] Head"), ("fit(model, epochs, lr)", "32장씩 섞어 학습. <code>requires_grad</code>가 켜진 가중치만 고쳐요."), ("f1_score(..., average=\"macro\")", "종류별 F1의 평균")]), "s2"),
    K.step(3, "미리 배운 Backbone 빌려 오기", "저장된 가중치 배열을 읽어 같은 구조의 Backbone에 끼워요.",K.idea("CNN의 앞쪽 층(<b>Backbone</b>)은 선, 모서리, 질감처럼 어떤 그림에나 쓰이는 기본 무늬를 찾는 법을 배워요. 이건 다른 그림 묶음에서 배운 것도 그대로 쓸 수 있어요.", "그래서 큰 그림 묶음으로 미리 학습한 Backbone의 가중치를 저장된 파일에서 읽어, 같은 구조의 우리 모델에 끼워요. 요리사로 치면 칼질과 불 조절은 이미 배운 사람을 데려오는 셈이에요.")
           + 
           K.result("s3")
           + K.code_table([("np.load(\"source_backbone.npz\")", "이름별 가중치 배열 묶음"), ("load_state_dict({이름: Tensor})", "이름과 모양이 모두 맞아야 끼워져요. 하나라도 다르면 오류")]), "s3"),
    K.step(4, "Backbone 고정하고 Head만 학습하기", "빌려 온 가중치는 그대로 두고, 우리 종류를 고르는 Head만 배워요 (특징 추출).",K.idea("빌려 온 Backbone은 그대로 얼려 두고(가중치를 바꾸지 않고), 맨 끝에서 \"그래서 어떤 종류인가\"를 고르는 작은 층(<b>Head</b>)만 새로 배워요.", "배울 가중치가 적어서 그림이 적어도 빨리, 안정적으로 배워요. Backbone은 그림을 좋은 특징 벡터로 바꿔 주는 도구로만 쓰는 거라 <b>특징 추출</b>이라고 불러요.")
           + 
           K.result("s4")
           + K.code_table([("frozen[0].load_state_dict(pretrained.state_dict())", "새 모델의 Backbone 자리에 빌려 온 가중치"), ("p.requires_grad = False", "이 가중치는 학습하지 않음"), ("if p.requires_grad", "학습할 가중치만 세기"), ("model[0].eval()", "고정한 Backbone은 학습 중에도 채점 모드로. BatchNorm이 기억한 값을 지켜요")])
           + "<p><b>고정했는데도 바뀌는 값이 있어요.</b> BatchNorm은 학습 모드일 때 지나가는 그림의 평균과 분산을 조금씩 섞어 기억해요. 가중치만 잠그면 이 값은 계속 바뀌어요.</p>" + K.out("bn"), "s4"),
    K.step(5, "전체를 조금씩 고치기 (미세조정)", "고정을 풀고, 작은 학습률로 Backbone까지 우리 데이터에 맞게 살짝 고쳐요.",K.idea("④에서는 Backbone을 얼려 뒀어요. 그런데 빌려 온 무늬가 우리 그림과 꼭 맞지는 않을 수 있어요.", "<b>미세조정</b>은 얼림을 풀고 Backbone까지 같이 배우되, 아주 작은 학습률로 살짝만 고쳐요. 학습률이 크면 미리 배운 기본기를 지워 버리기 때문이에요. 데려온 요리사에게 우리 가게 메뉴에 맞게 손맛만 조금 바꾸게 하는 셈이에요.")
           + 
           K.result("s5")
           + K.code_table([("p.requires_grad = True", "다시 학습 대상으로"), ("lr=0.001", "이미 좋은 가중치를 크게 망가뜨리지 않게 작게")]), "s5"),
    K.step(6, "종류별로 보기", "정확도 하나 대신 종류마다 precision, recall을 보고, 틀린 그림을 직접 봐요. ④⑤는 거의 다 맞혀서 <b>많이 틀린 ②의 모델</b>로 봐요.",K.idea("정확도 하나는 \"전체에서 몇 개 맞혔나\"라서, 많은 종류를 잘 맞히면 적은 종류를 다 틀려도 높게 나올 수 있어요.", "그래서 종류마다 따로 봐요. <b>precision</b>은 \"이 종류라고 한 것 중 진짜 이 종류인 비율\", <b>recall</b>은 \"진짜 이 종류 중 찾아낸 비율\"이에요. 틀린 그림을 직접 보면 왜 헷갈렸는지도 보여요.")
           + 
           K.result("s6")
           + K.code_table([("classification_report(..., output_dict=True)", "종류별 precision, recall, F1, 장수를 dict로"), ("confusion_matrix(y, pred)", "실제 × 예측 표")]) + K.out("s6img"), "s6"),
    K.step(7, "적은 종류에 무게 주기", "②와 똑같이 처음부터 배우되, 개수가 적은 종류를 틀리면 손실을 더 크게 쳐요. 많은 종류 쪽으로 기우는 걸 줄여요.",K.idea("학습은 틀린 만큼(손실) 고쳐요. 많은 종류가 손실의 대부분을 차지하니, 모델은 자연히 많은 종류를 맞히는 쪽으로 기울어요.", "그래서 적은 종류를 틀렸을 때 손실에 더 큰 무게를 곱해요. 적은 종류 하나를 틀리면 많은 종류 여러 개를 틀린 만큼 아프게 하는 거예요. 대신 많은 종류의 정확도가 조금 내려갈 수 있어요.")
           + 
           K.result("s7")
           + K.code_table([("len(y_train) / (3 * n)", "종류 수가 고르면 모두 1, 적은 종류일수록 커요."), ("F.cross_entropy(..., weight=weight)", "정답 종류의 무게만큼 손실을 곱해요.")]), "s7"),
    K.step(8, "마지막 한 번: test", "아껴 둔 test 30장으로 네 방법을 한 번 채점해요.", K.idea("지금까지 방법을 고를 때는 valid 그림만 봤어요. 고르는 데 쓴 그림으로 채점하면 점수가 실제보다 좋게 나와요.", "그래서 한 번도 보지 않은 test 그림으로 마지막에 딱 한 번 채점해요. 이 점수가 새 그림에서 기대할 수 있는 실력이에요.")
           + K.result("s8")
           + K.code_table([("load(\"test\")", "①의 함수로 test 읽기")]), "s8"),
]
practice = [("진짜 사진", "ImageNet 같은 큰 사진 데이터로 배운 ResNet, EfficientNet 등을 <code>torchvision.models</code>에서 불러와요 (처음 한 번 가중치를 내려받아요). 그 모델이 배운 크기와 정규화(평균, 표준편차)를 그대로 맞춰요. 해 보는 쪽은 <a href=\"photo-classifier.html\">진짜 사진 분류하기</a>예요."),
            ("얼마나 풀어서 고칠까", "데이터가 적고 원래 데이터와 비슷하면 Head만, 데이터가 많거나 많이 다르면 뒤쪽 층부터 조금씩 풀어서 고쳐요."),
            ("모델이 어디를 봤나", "Grad-CAM은 마지막 합성곱 층의 기울기로 \"판단에 영향을 준 자리\"를 그림 위에 칠해 보여 줘요. 배경을 보고 맞힌 건 아닌지 확인할 때 써요 (<a href=\"../../notes/day14.html\">옛 Day14 노트</a>)."),
            ("불균형이 심하다", "무게 주기 말고도, 적은 종류를 더 자주 뽑아 학습하거나(oversampling), 증강으로 늘리는 방법이 있어요. 효과는 꼭 종류별 지표로 확인해요.")]
libs = [("①", "<code>datasets.ImageFolder</code>, <code>transforms.Resize</code>, <code>collections.Counter</code>", "읽기, 세기"), ("②", "<code>nn.Conv2d</code>, <code>nn.BatchNorm2d</code>, <code>nn.AdaptiveAvgPool2d</code>, <code>F.cross_entropy</code>", "모델과 학습"),
        ("③④⑤", "<code>np.load</code>, <code>load_state_dict</code>, <code>state_dict</code>, <code>requires_grad</code>", "가중치 빌려 오기, 고정"), ("⑥⑦", "<code>classification_report</code>, <code>confusion_matrix</code>, <code>f1_score(average=\"macro\")</code>, <code>weight=</code>", "종류별 평가, 무게 (scikit-learn, torch)")]
K.build(ROOT / "topics" / "model" / "transfer-learning.html", title="전이학습과 오류 분석", h1="전이학습과 오류 분석: 미리 배운 특징을 빌려 쓰기", track="모델", crumb="모델 &gt; 이미지",
        one_line="데이터가 적으면 처음부터 배우기 어려워요. <b>다른 데이터로 미리 배운 Backbone</b>을 빌려 오고 <b>Head만 새로</b> 배우면 적은 데이터로도 잘 맞혀요. 결과는 <b>종류별로</b> 보고, 틀린 그림을 직접 봐요.",
        why=why, whole=whole, steps=steps, code_file="examples/transfer/shapes_transfer.py", practice=practice, libs=libs, libs_note="<code>load</code>, <code>make_backbone</code>, <code>make_model</code>, <code>fit</code>, <code>predict</code>, <code>report</code>는 이 파일 안에서 정의한 함수예요.",
        next_rows=[("<a href=\"photo-classifier.html\">진짜 사진 분류하기</a>", "ResNet18을 빌려 동물 사진 맞히기"), ("<a href=\"cnn.html\">CNN과 이미지 분류</a>", "Backbone이 하는 일, 합성곱"), ("<a href=\"object-detection.html\">객체 탐지</a>", "종류뿐 아니라 위치까지 찾기")],
        sources=["다루는 범위: Day14 (2026-11-05) 데이터셋 설계, 전이학습, Fine-tuning, 불균형 평가, 오류 분석. 고정한 Backbone의 BatchNorm은 2부 Day07 (2026-12-29)", "데이터: <code>examples/transfer/data/</code> (합성 도형 그림과 미리 학습한 작은 Backbone. 기존 노트와 같은 실습 데이터)", "결과 값: <code>tools/pages/transfer.py</code> (seed 0)",
                 "공식 문서: <a href=\"https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html\" target=\"_blank\">Transfer Learning for Computer Vision</a>, <a href=\"https://scikit-learn.org/stable/modules/generated/sklearn.metrics.classification_report.html\" target=\"_blank\">classification_report</a>"])
print("ok")
