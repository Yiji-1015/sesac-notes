# 사진 한 장과 그 정답(라벨)을 모델이 받는 크기와 모양으로 함께 맞추는 코드 (OpenCV, NumPy).
# 노트 '사진과 라벨을 입력 크기로'의 단계 번호(①~④)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: data/flower.jpg (scikit-learn 예제 사진, CC BY 2.0). 출처는 data/source.md에 있어요.
# 실행: python fit_image.py
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path
import cv2
import numpy as np

HERE = Path(__file__).resolve().parent

# ① 정답을 적는 세 가지 단위
img = cv2.cvtColor(cv2.imread(str(HERE / "data" / "flower.jpg")), cv2.COLOR_BGR2RGB)
hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV)
orange = cv2.inRange(hsv, (3, 70, 140), (35, 255, 255))          # 주황, 노랑 칸만 255
brush = np.ones((9, 9), np.uint8)
orange = cv2.morphologyEx(cv2.morphologyEx(orange, cv2.MORPH_CLOSE, brush), cv2.MORPH_OPEN, brush)
n, mask = cv2.connectedComponents(orange)                        # 칸마다 물체 번호 (0은 배경)
def box_of(m):
    ys, xs = np.nonzero(m)
    return [int(v) for v in (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)]   # x0, y0, x1, y1
boxes = [box_of(mask == k) for k in range(1, n)]
label = "꽃"                                                      # 사진 전체에 하나

# ② 세 가지 방법으로 크기 맞추기
SIZE = 224
h, w = img.shape[:2]
def fit(image, how, interp):
    """맞춘 그림과, 원본 좌표를 옮길 (가로 배율, 세로 배율, 가로 이동, 세로 이동)"""
    if how == "resize":                                          # 가로세로를 따로 줄이기
        return cv2.resize(image, (SIZE, SIZE), interpolation=interp), (SIZE / w, SIZE / h, 0, 0)
    if how == "crop":                                            # 가운데 정사각형만 남기고 줄이기
        side = min(h, w)
        x, y = (w - side) // 2, (h - side) // 2
        s = SIZE / side
        return cv2.resize(image[y:y + side, x:x + side], (SIZE, SIZE), interpolation=interp), (s, s, -x * s, -y * s)
    s = SIZE / max(h, w)                                         # pad: 비율대로 줄이고 남는 곳은 0
    nw, nh = round(w * s), round(h * s)
    x, y = (SIZE - nw) // 2, (SIZE - nh) // 2
    canvas = np.zeros((SIZE, SIZE, *image.shape[2:]), image.dtype)
    canvas[y:y + nh, x:x + nw] = cv2.resize(image, (nw, nh), interpolation=interp)
    return canvas, (nw / w, nh / h, x, y)
HOWS = ["resize", "pad", "crop"]
fitted = {how: fit(img, how, cv2.INTER_AREA) for how in HOWS}

# ③ 라벨도 같은 계산으로 옮기기
def move(box, t):
    sx, sy, dx, dy = t
    moved = [box[0] * sx + dx, box[1] * sy + dy, box[2] * sx + dx, box[3] * sy + dy]
    x0, y0, x1, y1 = np.clip(moved, 0, SIZE)                     # 그림 밖으로 나간 부분은 자르기
    return [round(float(v), 1) for v in (x0, y0, x1, y1)] if x1 > x0 and y1 > y0 else None   # 남은 게 없으면 None
moved = {how: [move(b, fitted[how][1]) for b in boxes] for how in HOWS}
small_mask = {how: fit(mask.astype(np.uint8), how, cv2.INTER_NEAREST)[0] for how in HOWS}   # 물체 번호는 섞지 않게

# ④ 모델이 받는 배열로
x = fitted["pad"][0].astype(np.float32) / 255                    # 0~255 정수 → 0~1 실수
x = x.transpose(2, 0, 1)                                         # (세로, 가로, 채널) → (채널, 세로, 가로)
batch = x[None]                                                  # 맨 앞에 장 수 축

print(boxes, moved, batch.shape, batch.dtype)
