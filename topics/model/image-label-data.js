window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import cv2",
   "s": 1
  },
  {
   "t": "import numpy as np",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "HERE = Path(__file__).resolve().parent",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 정답을 적는 세 가지 단위",
   "s": 1
  },
  {
   "t": "img = cv2.cvtColor(cv2.imread(str(HERE / \"data\" / \"flower.jpg\")), cv2.COLOR_BGR2RGB)",
   "s": 1
  },
  {
   "t": "hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV)",
   "s": 1
  },
  {
   "t": "orange = cv2.inRange(hsv, (3, 70, 140), (35, 255, 255))  # 주황, 노랑 칸만 255",
   "s": 1
  },
  {
   "t": "brush = np.ones((9, 9), np.uint8)",
   "s": 1
  },
  {
   "t": "orange = cv2.morphologyEx(cv2.morphologyEx(orange, cv2.MORPH_CLOSE, brush), cv2.MORPH_OPEN, brush)",
   "s": 1
  },
  {
   "t": "n, mask = cv2.connectedComponents(orange)  # 칸마다 물체 번호 (0은 배경)",
   "s": 1
  },
  {
   "t": "def box_of(m):",
   "s": 1
  },
  {
   "t": "    ys, xs = np.nonzero(m)",
   "s": 1
  },
  {
   "t": "    return [int(v) for v in (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)]  # x0, y0, x1, y1",
   "s": 1
  },
  {
   "t": "boxes = [box_of(mask == k) for k in range(1, n)]",
   "s": 1
  },
  {
   "t": "label = \"꽃\"  # 사진 전체에 하나",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 세 가지 방법으로 크기 맞추기",
   "s": 2
  },
  {
   "t": "SIZE = 224",
   "s": 2
  },
  {
   "t": "h, w = img.shape[:2]",
   "s": 2
  },
  {
   "t": "def fit(image, how, interp):",
   "s": 2
  },
  {
   "t": "    \"\"\"맞춘 그림과, 원본 좌표를 옮길 (가로 배율, 세로 배율, 가로 이동, 세로 이동)\"\"\"",
   "s": 2
  },
  {
   "t": "    if how == \"resize\":  # 가로세로를 따로 줄이기",
   "s": 2
  },
  {
   "t": "        return cv2.resize(image, (SIZE, SIZE), interpolation=interp), (SIZE / w, SIZE / h, 0, 0)",
   "s": 2
  },
  {
   "t": "    if how == \"crop\":  # 가운데 정사각형만 남기고 줄이기",
   "s": 2
  },
  {
   "t": "        side = min(h, w)",
   "s": 2
  },
  {
   "t": "        x, y = (w - side) // 2, (h - side) // 2",
   "s": 2
  },
  {
   "t": "        s = SIZE / side",
   "s": 2
  },
  {
   "t": "        return cv2.resize(image[y:y + side, x:x + side], (SIZE, SIZE), interpolation=interp), (s, s, -x * s, -y * s)",
   "s": 2
  },
  {
   "t": "    s = SIZE / max(h, w)  # pad: 비율대로 줄이고 남는 곳은 0",
   "s": 2
  },
  {
   "t": "    nw, nh = round(w * s), round(h * s)",
   "s": 2
  },
  {
   "t": "    x, y = (SIZE - nw) // 2, (SIZE - nh) // 2",
   "s": 2
  },
  {
   "t": "    canvas = np.zeros((SIZE, SIZE, *image.shape[2:]), image.dtype)",
   "s": 2
  },
  {
   "t": "    canvas[y:y + nh, x:x + nw] = cv2.resize(image, (nw, nh), interpolation=interp)",
   "s": 2
  },
  {
   "t": "    return canvas, (nw / w, nh / h, x, y)",
   "s": 2
  },
  {
   "t": "HOWS = [\"resize\", \"pad\", \"crop\"]",
   "s": 2
  },
  {
   "t": "fitted = {how: fit(img, how, cv2.INTER_AREA) for how in HOWS}",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 라벨도 같은 계산으로 옮기기",
   "s": 3
  },
  {
   "t": "def move(box, t):",
   "s": 3
  },
  {
   "t": "    sx, sy, dx, dy = t",
   "s": 3
  },
  {
   "t": "    moved = [box[0] * sx + dx, box[1] * sy + dy, box[2] * sx + dx, box[3] * sy + dy]",
   "s": 3
  },
  {
   "t": "    x0, y0, x1, y1 = np.clip(moved, 0, SIZE)  # 그림 밖으로 나간 부분은 자르기",
   "s": 3
  },
  {
   "t": "    return [round(float(v), 1) for v in (x0, y0, x1, y1)] if x1 > x0 and y1 > y0 else None  # 남은 게 없으면 None",
   "s": 3
  },
  {
   "t": "moved = {how: [move(b, fitted[how][1]) for b in boxes] for how in HOWS}",
   "s": 3
  },
  {
   "t": "small_mask = {how: fit(mask.astype(np.uint8), how, cv2.INTER_NEAREST)[0] for how in HOWS}  # 물체 번호는 섞지 않게",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 모델이 받는 배열로",
   "s": 4
  },
  {
   "t": "x = fitted[\"pad\"][0].astype(np.float32) / 255  # 0~255 정수 → 0~1 실수",
   "s": 4
  },
  {
   "t": "x = x.transpose(2, 0, 1)  # (세로, 가로, 채널) → (채널, 세로, 가로)",
   "s": 4
  },
  {
   "t": "batch = x[None]  # 맨 앞에 장 수 축",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "print(boxes, moved, batch.shape, batch.dtype)",
   "s": 4
  }
 ],
 "names": {
  "1": "정답을 적는 세 가지 단위",
  "2": "세 가지 방법으로 크기 맞추기",
  "3": "라벨도 같은 계산으로 옮기기",
  "4": "모델이 받는 배열로"
 },
 "range": [
  1,
  4
 ],
 "outs": {
  "why": {
   "title": "같은 사진, 정답을 적는 세 가지 방법",
   "images": [
    [
     "img/fit/class.png",
     "사진 전체에 하나: '꽃'"
    ],
    [
     "img/fit/boxes.png",
     "물체마다 네모: 큰 꽃, 잘린 꽃, 오른쪽 아래 봉오리"
    ],
    [
     "img/fit/mask.png",
     "칸(픽셀)마다 물체 번호"
    ]
   ],
   "notes": []
  },
  "why_stale": {
   "title": "사진만 224x224로 줄이고 네모는 그대로 두면",
   "images": [
    [
     "img/fit/stale.png",
     "빨강: 원본 좌표 그대로(그림 밖은 잘림), 초록: 함께 옮긴 네모"
    ]
   ],
   "notes": [
    "빨간 네모가 꽃과 겹치는 정도(IoU, 1이면 완전히 같음)는 0.00예요. 오류는 안 나고, 모델은 이 틀린 정답으로 배워요."
   ]
  },
  "s1": {
   "title": "① 같은 큰 꽃을 세 단위로",
   "lines": [
    [
     "label → '꽃'",
     1
    ],
    [
     "boxes[0] → [170, 86, 446, 359]",
     2
    ],
    [
     "(mask == 1).sum() → 58771칸",
     3
    ]
   ],
   "notes": [
    "사진 한 장에 값 하나예요. <b>분류</b>(Classification) 모델의 정답이에요. 꽃이 몇 송이인지, 어디인지는 알 수 없어요.",
    "왼쪽 위 (x0, y0)와 오른쪽 아래 (x1, y1), 네 숫자예요. <b>탐지</b>(Detection)의 정답이에요.",
    "꽃에 속하는 칸을 모두 표시해요. <b>분할</b>(Segmentation)의 정답이에요. 네모 넓이의 78%만 꽃이라, 네모 모서리에는 배경이 들어 있어요."
   ]
  },
  "s2img": {
   "title": "② 640x427 사진을 224x224로",
   "images": [
    [
     "img/fit/resize.png",
     "그대로 줄이기 (Resize)"
    ],
    [
     "img/fit/pad.png",
     "여백 넣기 (Padding)"
    ],
    [
     "img/fit/crop.png",
     "가운데 자르기 (Center Crop)"
    ]
   ],
   "notes": []
  },
  "s2": {
   "title": "② 무엇을 얻고 무엇을 잃나",
   "cols": [
    "방법",
    "큰 꽃의 가로 ÷ 세로",
    "잃는 것"
   ],
   "rows": [
    [
     "그대로 줄이기 (Resize)",
     "<span class=\"bad\">0.67</span>",
     "모양. 가로와 세로가 다른 배율로 줄어 홀쭉해져요"
    ],
    [
     "여백 넣기 (Padding)",
     "1.01",
     "칸. 그림의 33%가 검은 여백이에요"
    ],
    [
     "가운데 자르기 (Center Crop)",
     "1.01",
     "가장자리. 원본 가로의 33%가 잘리고, 봉오리가 사라졌어요"
    ]
   ],
   "notes": [
    "원본에서 큰 꽃의 가로 ÷ 세로는 1.01예요."
   ]
  },
  "s3img": {
   "title": "③ 함께 옮긴 네모",
   "images": [
    [
     "img/fit/resize_boxes.png",
     "그대로 줄이기 (Resize)"
    ],
    [
     "img/fit/pad_boxes.png",
     "여백 넣기 (Padding)"
    ],
    [
     "img/fit/crop_boxes.png",
     "가운데 자르기 (Center Crop)"
    ]
   ],
   "notes": []
  },
  "s3": {
   "title": "③ 옮긴 네모 (moved)",
   "cols": [
    "방법",
    "큰 꽃",
    "봉오리"
   ],
   "rows": [
    [
     "그대로 줄이기 (Resize)",
     "<code>[59.5, 45.1, 156.1, 188.3]</code>",
     "<code>[206.1, 209.3, 214.5, 224.0]</code>"
    ],
    [
     "여백 넣기 (Padding)",
     "<code>[59.5, 67.0, 156.1, 162.3]</code>",
     "<code>[206.1, 176.2, 214.5, 186.0]</code>"
    ],
    [
     "가운데 자르기 (Center Crop)",
     "<code>[33.6, 45.1, 178.4, 188.3]</code>",
     "<span class=\"bad\">None</span>"
    ]
   ],
   "notes": [
    "맞게 옮겼는지 다른 길로 확인했어요. 줄인 마스크에서 네모를 다시 재면 계산한 네모와 가장 많이 다른 곳도 1.0칸 차이예요.",
    "가운데 자르기에서는 봉오리가 그림 밖으로 나가 네모가 <code>None</code>이에요. 이 정답은 지워야 해요. 남겨 두면 없는 물체를 찾으라고 가르치게 돼요."
   ]
  },
  "try_interp": {
   "title": "봉오리(3번)와 배경(0번)만 있는 마스크를 줄이면",
   "lines": [
    [
     "INTER_LINEAR  → 나온 번호 [0, 1, 2, 3]",
     1,
     "bad"
    ],
    [
     "INTER_NEAREST → 나온 번호 [0, 3]",
     2
    ]
   ],
   "notes": [
    "경계에서 0과 3을 섞어 1과 2가 생겼어요. 22칸이 봉오리도 배경도 아닌 다른 꽃의 번호를 갖게 됐어요.",
    "가장 가까운 칸의 번호를 그대로 가져와서 0과 3뿐이에요. 번호는 크기가 아니라 이름이라 중간값에 뜻이 없어요."
   ]
  },
  "s4": {
   "title": "④ 단계마다 배열의 모양",
   "cols": [
    "단계",
    "모양",
    "자료형",
    "값의 범위"
   ],
   "rows": [
    [
     "줄인 사진",
     "<code>(224, 224, 3)</code>",
     "<code>uint8</code>",
     "0~248"
    ],
    [
     "255로 나누고 축을 바꾼 뒤 (x)",
     "<span class=\"newf\"><code>(3, 224, 224)</code></span>",
     "<span class=\"newf\"><code>float32</code></span>",
     "0~0.97"
    ],
    [
     "장 수 축을 붙인 뒤 (batch)",
     "<span class=\"newf\"><code>(1, 3, 224, 224)</code></span>",
     "<code>float32</code>",
     "같음"
    ]
   ],
   "notes": [
    "(세로, 가로, 채널)을 <b>HWC</b>, (채널, 세로, 가로)를 <b>CHW</b>라고 해요. OpenCV와 Pillow는 HWC, PyTorch의 합성곱 층은 앞에 장 수가 붙은 (장 수, 채널, 세로, 가로)를 받아요."
   ]
  },
  "try_reshape": {
   "title": "transpose 대신 reshape(3, 224, 224)를 쓰면",
   "images": [
    [
     "img/fit/reshape.png",
     "모양은 (3, 224, 224)로 같지만 그림이 깨졌어요"
    ]
   ],
   "notes": [
    "<code>reshape</code>는 숫자를 순서대로 다시 끊기만 해서 빨강, 초록, 파랑이 뒤섞여요. <code>transpose</code>는 축을 바꿔 같은 칸의 색을 제자리에 둬요. 모양만 확인하면 이 실수를 못 잡아요."
   ]
  },
  "final": {
   "title": "모든 단계를 실행한 뒤 (여백 넣기)",
   "cols": [
    "무엇",
    "전",
    "후"
   ],
   "rows": [
    [
     "사진",
     "640x427, 0~255 정수",
     "<code>(1, 3, 224, 224)</code>, 0~1 실수"
    ],
    [
     "큰 꽃의 네모",
     "<code>[170, 86, 446, 359]</code>",
     "<code>[59.5, 67.0, 156.1, 162.3]</code>"
    ],
    [
     "물체 수",
     3,
     3
    ]
   ],
   "notes": []
  }
 },
 "flow": [
  [
   1,
   "정답의 단위",
   "사진, 네모, 칸",
   "큰 단위로만 바꿀 수 있음"
  ],
  [
   2,
   "크기 맞추기",
   "줄이기, 여백, 자르기",
   "잃는 것이 다름"
  ],
  [
   3,
   "라벨 옮기기",
   "같은 배율과 이동",
   "나간 것은 지우기"
  ],
  [
   4,
   "배열로",
   "0~1, CHW",
   "모델 입력"
  ]
 ],
 "env": "Python 3.13.16, OpenCV 4.13.0, NumPy 2.3.5"
};
