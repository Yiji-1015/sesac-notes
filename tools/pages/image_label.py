"""모델 > 이미지 > 사진과 라벨을 입력 크기로 (2부 Day03 2026-12-22). 그림은 topics/model/img/fit/ 에 저장한다.
실행: practice_assignment/.venv/Scripts/python.exe tools/pages/image_label.py   (몇 초)
핵심 질문: 사진을 모델이 받는 크기로 바꿀 때, 정답(라벨)은 어떻게 함께 바꾸나?
데이터: examples/image_label/data/flower.jpg (CC BY 2.0, 출처는 같은 폴더의 source.md)
"""
from importlib.metadata import version
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

import cv2  # noqa: E402
import numpy as np  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "image_label"
IMG = ROOT / "topics" / "model" / "img" / "fit"
IMG.mkdir(parents=True, exist_ok=True)
FILE = "fit_image.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
ns = S.run(code, 4, S.workdir(EX), filename=FILE)
img, mask, boxes, fitted, moved, small, SIZE, HOWS = (ns[k] for k in ("img", "mask", "boxes", "fitted", "moved", "small_mask", "SIZE", "HOWS"))
KO = {"resize": "그대로 줄이기 (Resize)", "pad": "여백 넣기 (Padding)", "crop": "가운데 자르기 (Center Crop)"}
COLORS = [(230, 40, 40), (40, 90, 240), (20, 160, 60)]
outs = {}


def save(a, name, bs=(), colors=COLORS):
    a = a.copy()
    for b, col in zip(bs, colors):
        if b:
            cv2.rectangle(a, (round(b[0]), round(b[1])), (round(b[2]) - 1, round(b[3]) - 1), col, 2)
    cv2.imwrite(str(IMG / name), cv2.cvtColor(a, cv2.COLOR_RGB2BGR))
    return f"img/fit/{name}"


paint = np.zeros_like(img)
for k, col in enumerate(COLORS, 1):
    paint[mask == k] = col
h, w = img.shape[:2]
S.claim((w, h) == (640, 427) and len(boxes) == 3, "사진 640x427, 물체 3개")

# ---------- 왜 ----------
outs["why"] = S.images("같은 사진, 정답을 적는 세 가지 방법", [
    (save(img, "class.png"), f"사진 전체에 하나: '{ns['label']}'"), (save(img, "boxes.png", boxes), "물체마다 네모: 큰 꽃, 잘린 꽃, 오른쪽 아래 봉오리"), (save(paint, "mask.png"), "칸(픽셀)마다 물체 번호")])
stale = boxes[0]
right = moved["resize"][0]


def iou(a, b):
    ix = max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])  # noqa: E731
    return ix / (area(a) + area(b) - ix)


clip = [min(v, SIZE) for v in stale]
S.claim(iou(clip, right) < 0.2, "왜: 옛 박스는 꽃과 거의 겹치지 않는다")
outs["why_stale"] = S.images(f"사진만 {SIZE}x{SIZE}로 줄이고 네모는 그대로 두면", [(save(fitted["resize"][0], "stale.png", [clip, right], [(230, 40, 40), (40, 200, 80)]), "빨강: 원본 좌표 그대로(그림 밖은 잘림), 초록: 함께 옮긴 네모")],
                             [f"빨간 네모가 꽃과 겹치는 정도(IoU, 1이면 완전히 같음)는 {iou(clip, right):.2f}예요. 오류는 안 나고, 모델은 이 틀린 정답으로 배워요."])

# ---------- ① ----------
px = int((mask == 1).sum())
b = boxes[0]
fill = px / ((b[2] - b[0]) * (b[3] - b[1]))
outs["s1"] = S.box("① 같은 큰 꽃을 세 단위로", [
    (f"label → '{ns['label']}'", 1), (f"boxes[0] → {b}", 2), (f"(mask == 1).sum() → {px}칸", 3)],
    ["사진 한 장에 값 하나예요. <b>분류</b>(Classification) 모델의 정답이에요. 꽃이 몇 송이인지, 어디인지는 알 수 없어요.",
     "왼쪽 위 (x0, y0)와 오른쪽 아래 (x1, y1), 네 숫자예요. <b>탐지</b>(Detection)의 정답이에요.",
     f"꽃에 속하는 칸을 모두 표시해요. <b>분할</b>(Segmentation)의 정답이에요. 네모 넓이의 {fill:.0%}만 꽃이라, 네모 모서리에는 배경이 들어 있어요."])

# ---------- ② ----------
aspect = lambda box: (box[2] - box[0]) / (box[3] - box[1])  # noqa: E731
side = min(h, w)
S.claim(aspect(moved["resize"][0]) < 0.75 and abs(aspect(moved["pad"][0]) - aspect(b)) < 0.01 and abs(aspect(moved["crop"][0]) - aspect(b)) < 0.02, "② resize만 비율이 바뀐다")
S.claim(moved["crop"][2] is None and moved["pad"][2] is not None, "② crop에서만 봉오리가 사라진다")
pad_black = 1 - (round(h * SIZE / w)) / SIZE
outs["s2img"] = S.images(f"② {w}x{h} 사진을 {SIZE}x{SIZE}로", [(save(fitted[k][0], f"{k}.png"), KO[k]) for k in HOWS])
outs["s2"] = S.table("② 무엇을 얻고 무엇을 잃나", ["방법", "큰 꽃의 가로 ÷ 세로", "잃는 것"], [
    [KO["resize"], f"<span class=\"bad\">{aspect(moved['resize'][0]):.2f}</span>", "모양. 가로와 세로가 다른 배율로 줄어 홀쭉해져요"],
    [KO["pad"], f"{aspect(moved['pad'][0]):.2f}", f"칸. 그림의 {pad_black:.0%}가 검은 여백이에요"],
    [KO["crop"], f"{aspect(moved['crop'][0]):.2f}", f"가장자리. 원본 가로의 {1 - side / w:.0%}가 잘리고, 봉오리가 사라졌어요"]],
    [f"원본에서 큰 꽃의 가로 ÷ 세로는 {aspect(b):.2f}예요."])

# ---------- ③ ----------
gaps = []
for how in HOWS:
    for k in range(1, 4):
        m = small[how] == k
        assert m.any() == (moved[how][k - 1] is not None)
        if m.any():
            gaps.append(max(abs(p - q) for p, q in zip(ns["box_of"](m), moved[how][k - 1])))
S.claim(max(gaps) <= 1.0, "③ 계산한 네모와 줄인 마스크에서 다시 잰 네모가 1칸 안")
f = lambda x: "없음" if x is None else str(x)  # noqa: E731
outs["s3img"] = S.images("③ 함께 옮긴 네모", [(save(fitted[k][0], f"{k}_boxes.png", moved[k]), KO[k]) for k in HOWS])
outs["s3"] = S.table("③ 옮긴 네모 (moved)", ["방법", "큰 꽃", "봉오리"], [[KO[k], f"<code>{moved[k][0]}</code>", "<span class=\"bad\">None</span>" if moved[k][2] is None else f"<code>{moved[k][2]}</code>"] for k in HOWS],
                     [f"맞게 옮겼는지 다른 길로 확인했어요. 줄인 마스크에서 네모를 다시 재면 계산한 네모와 가장 많이 다른 곳도 {max(gaps):.1f}칸 차이예요.",
                      "가운데 자르기에서는 봉오리가 그림 밖으로 나가 네모가 <code>None</code>이에요. 이 정답은 지워야 해요. 남겨 두면 없는 물체를 찾으라고 가르치게 돼요."])
lin = cv2.resize(mask.astype(np.uint8), (SIZE, SIZE), interpolation=cv2.INTER_LINEAR)
two = np.where(mask == 3, 3, 0).astype(np.uint8)
lin3 = cv2.resize(two, (SIZE, SIZE), interpolation=cv2.INTER_LINEAR)
fake = int(((lin3 > 0) & (lin3 < 3)).sum())
S.claim(fake > 0 and set(np.unique(small["resize"])) == {0, 1, 2, 3}, "③ 부드럽게 줄이면 없는 번호가 생긴다")
outs["try_interp"] = S.box("봉오리(3번)와 배경(0번)만 있는 마스크를 줄이면", [
    (f"INTER_LINEAR  → 나온 번호 {[int(v) for v in np.unique(lin3)]}", 1, "bad"), (f"INTER_NEAREST → 나온 번호 {[int(v) for v in np.unique(cv2.resize(two, (SIZE, SIZE), interpolation=cv2.INTER_NEAREST))]}", 2)],
    [f"경계에서 0과 3을 섞어 1과 2가 생겼어요. {fake}칸이 봉오리도 배경도 아닌 다른 꽃의 번호를 갖게 됐어요.", "가장 가까운 칸의 번호를 그대로 가져와서 0과 3뿐이에요. 번호는 크기가 아니라 이름이라 중간값에 뜻이 없어요."])

# ---------- ④ ----------
pad, x, batch = fitted["pad"][0], ns["x"], ns["batch"]
S.claim(batch.shape == (1, 3, SIZE, SIZE) and 0 <= x.min() and x.max() <= 1, "④ 모양과 범위")
outs["s4"] = S.table("④ 단계마다 배열의 모양", ["단계", "모양", "자료형", "값의 범위"], [
    ["줄인 사진", f"<code>{pad.shape}</code>", f"<code>{pad.dtype}</code>", f"{pad.min()}~{pad.max()}"],
    ["255로 나누고 축을 바꾼 뒤 (x)", f"<span class=\"newf\"><code>{x.shape}</code></span>", f"<span class=\"newf\"><code>{x.dtype}</code></span>", f"{x.min():.0f}~{x.max():.2f}"],
    ["장 수 축을 붙인 뒤 (batch)", f"<span class=\"newf\"><code>{batch.shape}</code></span>", f"<code>{batch.dtype}</code>", "같음"]],
    ["(세로, 가로, 채널)을 <b>HWC</b>, (채널, 세로, 가로)를 <b>CHW</b>라고 해요. OpenCV와 Pillow는 HWC, PyTorch의 합성곱 층은 앞에 장 수가 붙은 (장 수, 채널, 세로, 가로)를 받아요."])
bad = pad.reshape(3, SIZE, SIZE).transpose(1, 2, 0)
outs["try_reshape"] = S.images("transpose 대신 reshape(3, 224, 224)를 쓰면", [(save(bad, "reshape.png"), "모양은 (3, 224, 224)로 같지만 그림이 깨졌어요")],
                               ["<code>reshape</code>는 숫자를 순서대로 다시 끊기만 해서 빨강, 초록, 파랑이 뒤섞여요. <code>transpose</code>는 축을 바꿔 같은 칸의 색을 제자리에 둬요. 모양만 확인하면 이 실수를 못 잡아요."])

flow = [[1, "정답의 단위", "사진, 네모, 칸", "큰 단위로만 바꿀 수 있음"], [2, "크기 맞추기", "줄이기, 여백, 자르기", "잃는 것이 다름"], [3, "라벨 옮기기", "같은 배율과 이동", "나간 것은 지우기"], [4, "배열로", "0~1, CHW", "모델 입력"]]
outs["final"] = S.table("모든 단계를 실행한 뒤 (여백 넣기)", ["무엇", "전", "후"], [
    ["사진", f"{w}x{h}, 0~255 정수", f"<code>{batch.shape}</code>, 0~1 실수"], ["큰 꽃의 네모", f"<code>{b}</code>", f"<code>{moved['pad'][0]}</code>"], ["물체 수", len(boxes), sum(v is not None for v in moved["pad"])]])
env = ", ".join([f"Python {sys.version.split()[0]}", f"OpenCV {cv2.__version__}", f"NumPy {version('numpy')}"])
S.save(ROOT / "topics" / "model" / "image-label-data.js", {"code": code, "names": names, "range": [1, 4], "outs": outs, "flow": flow, "env": env})

why = f"""<p>이미지 모델은 보통 정해진 크기의 입력을 받아요. 사진은 크기가 제각각이라 줄이거나 잘라야 해요. 그런데 학습용 사진에는 <b>정답(라벨)</b>이 붙어 있어요. 정답이 사진 속 위치라면 사진을 바꿀 때 정답도 같이 바꿔야 해요.</p>
<p>이 쪽의 예제는 {w}x{h} 크기의 꽃 사진 한 장이에요. 모델 입력은 {SIZE}x{SIZE}로 정했어요. 사진 분류 모델에서 흔히 쓰는 크기예요.</p>
{K.out("why")}
<p>사진만 줄이고 네모를 그대로 두면 이렇게 돼요.</p>
{K.out("why_stale")}"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "정답은 사진 전체, 물체마다 네모, 칸마다 번호로 적을 수 있어요. 자세할수록 만들기 힘들어요.",
           K.idea("사진에 정답을 적는 일을 <b>Annotation</b>(라벨링)이라고 해요. '꽃 사진'이라고 이름표를 붙이는 건 몇 초면 되지만, 꽃의 테두리를 칸마다 칠하는 건 훨씬 오래 걸려요.",
                  "자세한 정답에서 간단한 정답은 만들 수 있어요. 칠한 칸의 가장 왼쪽, 위, 오른쪽, 아래를 재면 네모가 돼요. 거꾸로 네모에서 테두리는 알 수 없어요. 그래서 <b>모델이 무엇을 답해야 하는지</b>를 먼저 정하고 그만큼만 자세히 적어요.")
           + K.result("s1")
           + K.code_table([("cv2.connectedComponents(orange)", "이어진 칸끼리 묶어 1번부터 번호를 붙여요. 첫 값은 배경까지 센 개수"),
                           ("np.nonzero(m)", "참인 칸의 (세로 번호들, 가로 번호들)"), ("xs.max() + 1", "끝은 포함하지 않게 적어요. 그래야 x1 - x0이 폭이에요")])
           + "<p>여기서는 색으로 칸을 골라 정답을 대신 만들었어요. 배경이 초록이라 되는 방법이고, 보통은 사람이 도구로 그려요. 색으로 고르기와 다듬기는 <a href=\"opencv-preprocessing.html\">OpenCV 전처리</a> ②와 ⑤에 있어요.</p>"
           + K.more("그 밖의 단위", "<b>Keypoint</b>는 관절이나 눈처럼 점의 위치를 적어요(사람 자세 추정). <b>Polygon</b>은 테두리를 꼭짓점 몇 개로 적는 방법으로, 칸마다 칠하는 것보다 빨라서 분할의 정답을 만들 때 많이 써요. 소리나 센서 기록에는 '몇 초부터 몇 초까지'처럼 시간 구간으로 적어요.")),
    K.step(2, names[2], "그대로 줄이면 모양이 찌그러지고, 여백을 넣으면 칸을 낭비하고, 자르면 가장자리가 사라져요.",
           K.idea("긴 사진을 정사각형 액자에 넣는 방법은 셋이에요. 억지로 눌러 맞추거나(Resize), 비율대로 줄이고 남는 곳을 비워 두거나(Padding), 넘치는 양옆을 잘라 내요(Center Crop).",
                  "잃는 것이 모두 다르니 <b>정답에 무엇이 중요한지</b>로 골라요. 가장자리의 물체도 찾아야 하면 자르기는 안 되고, 모양이 중요하면(원인지 타원인지) 그대로 줄이기는 안 돼요.")
           + K.result("s2img") + K.out("s2")
           + K.code_table([("image[y:y + side, x:x + side]", "가운데 정사각형 잘라 내기. 세로가 먼저예요"), ("(SIZE, SIZE, *image.shape[2:])", "색이 있으면 뒤에 3을, 마스크처럼 2차원이면 아무것도 붙이지 않아요"),
                           ("cv2.INTER_AREA", "줄일 때 합쳐지는 칸들의 평균을 써요. 줄이기에 알맞은 방법")])
           + "<p>이미 학습된 모델을 쓸 때는 고르지 않고 <b>그 모델이 배울 때 쓴 방법</b>을 따라요. 학습 때와 실제로 쓸 때의 방법이 다르면 점수가 떨어질 수 있어요.</p>"),
    K.step(3, names[3], "사진에 쓴 배율과 이동을 네모에도 똑같이 써요. 그림 밖으로 나간 물체의 정답은 지워요.",
           K.idea("사진 위에 투명 종이를 겹치고 네모를 그렸다고 생각하면 돼요. 사진을 줄이고 옮길 때 투명 종이도 같이 줄이고 옮기면 네모는 늘 꽃 위에 있어요.",
                  "그래서 <code>fit</code>은 그림만 돌려주지 않고 <b>어떻게 바꿨는지</b>(배율과 이동)도 함께 돌려줘요. 새 좌표 = 원래 좌표 × 배율 + 이동이에요.")
           + K.result("s3img") + K.out("s3")
           + K.code_table([("np.clip(moved, 0, SIZE)", "0보다 작으면 0, 224보다 크면 224로"), ("x1 > x0 and y1 > y0", "자른 뒤에도 폭과 높이가 남았는지")])
           + K.try_("마스크를 사진처럼 부드럽게 줄이면?", "try_interp", hint="0과 3만 있는 마스크에서 어떤 번호가 나올지 먼저 생각해 보고 펼쳐 보세요.")
           + "<p>모델이 답한 네모를 원본 사진에 그릴 때는 거꾸로 해요. 이동을 빼고 배율로 나누면 원본 좌표가 돼요.</p>"),
    K.step(4, names[4], "0~255 정수를 0~1 실수로 바꾸고, 축을 (채널, 세로, 가로) 순서로 바꿔요.",
           K.idea("사진 파일은 칸마다 (빨강, 초록, 파랑)을 묶어 두지만, PyTorch 모델은 빨강 판, 초록 판, 파랑 판을 따로 겹친 모양을 받아요. 같은 숫자를 다른 순서로 쌓는 거예요.",
                  "값을 작은 범위로 맞추는 이유는 학습이 안정되기 때문이에요(<a href=\"dl-training-stability.html\">학습을 안정시키기</a>).")
           + K.result("s4")
           + K.code_table([("x.transpose(2, 0, 1)", "원래 2번 축(채널)을 맨 앞으로, 0번(세로)과 1번(가로)을 그 뒤로"), ("x[None]", "맨 앞에 크기 1인 축을 더해요")])
           + K.try_("transpose 대신 reshape를 쓰면?", "try_reshape")
           + "<p>줄인 사진을 파일로 저장할 때는 0~255 정수로 둬요. 실수로 바꾸는 건 모델에 넣기 직전에 해요.</p>"),
]
practice = [
    ("라벨 기준을 글로 적기", "라벨을 붙이기 전에 종류마다 정의, 단위(사진, 네모, 칸), 애매한 경우를 적어요. 이 사진이라면 '반쯤 잘린 꽃도 표시하나?', '봉오리도 꽃인가?'예요. 기준이 없으면 사람마다 다르게 붙이고, 모델은 그 차이까지 배워요."),
    ("종류 번호 고정", "이름을 번호로 바꾼 표를 파일로 두고 끝까지 그대로 써요. 일부 종류만 다시 라벨링할 때 0부터 새로 매기면 앞에서 만든 라벨과 뜻이 달라져요."),
    ("라벨 검수", "라벨마다 상태(확인 전, 확인함)와 고친 이유를 남기고, 일부는 두 사람이 따로 붙여 얼마나 일치하는지 재요. 일치도(kappa)는 <a href=\"../backend/llm-judge.html\">LLM-as-a-Judge</a>에서 다뤄요."),
    ("같은 사진 찾기", "파일의 지문(SHA-256)이 같으면 같은 사진이에요. 크기만 바꿔 다시 저장한 사진은 지문이 달라져서 이 방법으로 못 찾아요."),
    ("나눈 다음에 늘리기", "train, valid, test를 먼저 나누고 train만 증강해요. 늘린 뒤에 나누면 같은 사진에서 나온 그림이 양쪽에 들어가 점수가 부풀어요. 크기 맞추기는 셋 모두에 똑같이 해요."),
    ("원본 보존", "줄인 사진은 다른 폴더에 저장해요. 줄이면서 사라진 칸은 되돌릴 수 없고, 다음 모델은 입력 크기가 다를 수 있어요."),
]
libs = [("①", "<code>cv2.inRange</code>, <code>cv2.connectedComponents</code>, <code>np.nonzero</code>", "색으로 고르기, 덩어리마다 번호, 네모 재기 (OpenCV, NumPy)"), ("②", "<code>cv2.resize(interpolation=)</code>, <code>np.zeros</code>", "크기 바꾸기, 빈 바탕"),
        ("③", "<code>np.clip</code>, <code>cv2.INTER_NEAREST</code>", "범위 안으로 자르기, 번호를 섞지 않고 줄이기"), ("④", "<code>ndarray.astype</code>, <code>ndarray.transpose</code>", "실수로, 축 순서 바꾸기")]
K.build(ROOT / "topics" / "model" / "image-label.html", title="사진과 라벨을 입력 크기로", h1="사진과 라벨을 입력 크기로: Resize, Padding, Crop", track="모델", crumb="모델 &gt; 이미지",
        one_line="사진을 모델 입력 크기로 맞추는 방법은 <b>줄이기, 여백 넣기, 자르기</b>이고 잃는 것이 서로 달라요. 정답이 위치라면 <b>라벨도 같은 계산으로</b> 옮겨야 해요.",
        why=why, whole=whole, steps=steps, code_file="examples/image_label/fit_image.py", practice=practice, libs=libs, libs_note="<code>box_of</code>, <code>fit</code>, <code>move</code>는 이 파일 안에서 정의한 함수예요.",
        next_rows=[("<a href=\"opencv-preprocessing.html\">OpenCV 이미지 전처리</a>", "잡음, 이진화, 증강"), ("<a href=\"object-detection.html\">객체 탐지</a>", "네모 정답으로 배우고 IoU로 채점하기"), ("<a href=\"transfer-learning.html\">전이학습</a>", "이미 배운 모델의 입력 방식 따르기")],
        sources=["다루는 범위: 2부 Day03 (2026-12-22) Unstructured Data Processing 중 이미지와 라벨: Resize, Padding, Center Crop, Pixel Scaling, HWC와 CHW, Annotation 단위, 라벨링 기준서와 검수, 전처리와 증강의 구분",
                 "사진: <a href=\"https://www.flickr.com/photos/vultilion/6056698931/\" target=\"_blank\">vultilion, Flickr</a>, <a href=\"https://creativecommons.org/licenses/by/2.0/\" target=\"_blank\">CC BY 2.0</a>. scikit-learn에 들어 있는 <code>flower.jpg</code>예요. 이 쪽의 그림은 이 사진의 크기를 바꾸고 네모를 그린 것이에요",
                 "결과 값: <code>tools/pages/image_label.py</code>가 코드를 실제로 실행해 만든 <code>topics/model/image-label-data.js</code>",
                 "공식 문서: <a href=\"https://docs.opencv.org/4.x/da/d54/group__imgproc__transform.html\" target=\"_blank\">OpenCV Geometric Image Transformations</a>, <a href=\"https://docs.pytorch.org/docs/stable/generated/torch.nn.Conv2d.html\" target=\"_blank\">PyTorch Conv2d</a>"])
print("ok")
