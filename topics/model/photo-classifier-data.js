window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import copy",
   "s": 4
  },
  {
   "t": "import torch",
   "s": 1
  },
  {
   "t": "from PIL import Image",
   "s": 6
  },
  {
   "t": "from torch import nn",
   "s": 2
  },
  {
   "t": "from torchvision import datasets",
   "s": 1
  },
  {
   "t": "from torchvision.models import resnet18, ResNet18_Weights",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "DATA = Path(__file__).resolve().parent / \"data\"",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 사진을 모델이 배운 모양으로 읽기",
   "s": 1
  },
  {
   "t": "weights = ResNet18_Weights.DEFAULT",
   "s": 1
  },
  {
   "t": "prep = weights.transforms()  # 크기, 0~1 값, 정규화까지 한 번에",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def load(split):",
   "s": 1
  },
  {
   "t": "    ds = datasets.ImageFolder(DATA / split, transform=prep)",
   "s": 1
  },
  {
   "t": "    return torch.stack([x for x, _ in ds]), torch.tensor(ds.targets), ds.classes",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "X_train, y_train, classes = load(\"train\")",
   "s": 1
  },
  {
   "t": "X_valid, y_valid, _ = load(\"valid\")",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 처음부터 배우는 작은 CNN",
   "s": 2
  },
  {
   "t": "def fit(model, params, X, epochs):",
   "s": 2
  },
  {
   "t": "    opt = torch.optim.Adam(params)",
   "s": 2
  },
  {
   "t": "    order = torch.Generator().manual_seed(0)",
   "s": 2
  },
  {
   "t": "    for _ in range(epochs):",
   "s": 2
  },
  {
   "t": "        for i in torch.randperm(len(X), generator=order).split(16):",
   "s": 2
  },
  {
   "t": "            loss = nn.functional.cross_entropy(model(X[i]), y_train[i])",
   "s": 2
  },
  {
   "t": "            opt.zero_grad()",
   "s": 2
  },
  {
   "t": "            loss.backward()",
   "s": 2
  },
  {
   "t": "            opt.step()",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def scores(model, X):",
   "s": 2
  },
  {
   "t": "    with torch.no_grad():",
   "s": 2
  },
  {
   "t": "        return torch.cat([model(x) for x in X.split(32)])  # 사진마다 점수 6개",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def accuracy(model, X, y):",
   "s": 2
  },
  {
   "t": "    return (scores(model, X).argmax(1) == y).float().mean().item()",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "torch.manual_seed(0)",
   "s": 2
  },
  {
   "t": "small = nn.Sequential(nn.Conv2d(3, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),",
   "s": 2
  },
  {
   "t": "                      nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),",
   "s": 2
  },
  {
   "t": "                      nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(64, 6))",
   "s": 2
  },
  {
   "t": "fit(small, small.parameters(), X_train, epochs=10)",
   "s": 2
  },
  {
   "t": "small_acc = accuracy(small, X_valid, y_valid)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ ResNet18을 빌려 마지막 층만 배우기",
   "s": 3
  },
  {
   "t": "net = resnet18(weights=weights).eval()  # 채점 모드로 두고 특징 뽑기에만 써요",
   "s": 3
  },
  {
   "t": "net.fc = nn.Identity()  # 1,000종류를 고르던 마지막 층을 떼면 특징 512개가 나와요",
   "s": 3
  },
  {
   "t": "F_train, F_valid = scores(net, X_train), scores(net, X_valid)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "torch.manual_seed(0)",
   "s": 3
  },
  {
   "t": "head = nn.Linear(512, 6)",
   "s": 3
  },
  {
   "t": "fit(head, head.parameters(), F_train, epochs=20)",
   "s": 3
  },
  {
   "t": "head_acc = accuracy(head, F_valid, y_valid)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 뒤쪽 층까지 조금 고치기",
   "s": 4
  },
  {
   "t": "def finetune(lr_old, lr_new=0.001, epochs=3):",
   "s": 4
  },
  {
   "t": "    model = copy.deepcopy(net)",
   "s": 4
  },
  {
   "t": "    model.fc = copy.deepcopy(head)",
   "s": 4
  },
  {
   "t": "    model.requires_grad_(False)  # 전부 잠그고",
   "s": 4
  },
  {
   "t": "    model.layer4.requires_grad_(True)  # 마지막 묶음과",
   "s": 4
  },
  {
   "t": "    model.fc.requires_grad_(True)  # 새 층만 열어요",
   "s": 4
  },
  {
   "t": "    fit(model, [{\"params\": model.layer4.parameters(), \"lr\": lr_old},",
   "s": 4
  },
  {
   "t": "                {\"params\": model.fc.parameters(), \"lr\": lr_new}], X_train, epochs)",
   "s": 4
  },
  {
   "t": "    return model",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "tuned = finetune(lr_old=0.0001)",
   "s": 4
  },
  {
   "t": "tuned_acc = accuracy(tuned, X_valid, y_valid)",
   "s": 4
  },
  {
   "t": "broken = finetune(lr_old=0.001)  # 이미 배운 층도 새 층과 같은 폭으로",
   "s": 4
  },
  {
   "t": "broken_acc = accuracy(broken, X_valid, y_valid)",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 고른 모델로 test 한 번, 틀린 사진 보기",
   "s": 5
  },
  {
   "t": "X_test, y_test, _ = load(\"test\")",
   "s": 5
  },
  {
   "t": "prob = scores(head, scores(net, X_test)).softmax(1)  # ③의 모델: 사진 → 특징 512개 → 점수 6개",
   "s": 5
  },
  {
   "t": "sure, pred = prob.max(1)  # 가장 큰 확률과 그 번호",
   "s": 5
  },
  {
   "t": "test_acc = (pred == y_test).float().mean().item()",
   "s": 5
  },
  {
   "t": "wrong = (pred != y_test).nonzero().flatten().tolist()",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "# ⑥ 내 사진 한 장 넣기",
   "s": 6
  },
  {
   "t": "def name_photo(path):",
   "s": 6
  },
  {
   "t": "    photo = Image.open(path).convert(\"RGB\")  # 흑백이나 투명 사진도 세 채널로",
   "s": 6
  },
  {
   "t": "    p = scores(head, scores(net, prep(photo).unsqueeze(0))).softmax(1)[0]  # unsqueeze: 한 장짜리 묶음",
   "s": 6
  },
  {
   "t": "    return classes[p.argmax()], p.max().item()",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "answer = name_photo(DATA / \"horse.jpg\")  # 여섯 종류에 없는 말 사진",
   "s": 6
  }
 ],
 "names": {
  "1": "사진을 모델이 배운 모양으로 읽기",
  "2": "처음부터 배우는 작은 CNN",
  "3": "ResNet18을 빌려 마지막 층만 배우기",
  "4": "뒤쪽 층까지 조금 고치기",
  "5": "고른 모델로 test 한 번, 틀린 사진 보기",
  "6": "내 사진 한 장 넣기"
 },
 "range": [
  1,
  6
 ],
 "outs": {
  "data": {
   "title": "train 사진 예시",
   "images": [
    [
     "img/photos/ex_bear.jpg",
     "곰"
    ],
    [
     "img/photos/ex_cat.jpg",
     "고양이"
    ],
    [
     "img/photos/ex_dog.jpg",
     "개"
    ],
    [
     "img/photos/ex_frog.jpg",
     "개구리"
    ],
    [
     "img/photos/ex_lion.jpg",
     "사자"
    ],
    [
     "img/photos/ex_tiger.jpg",
     "호랑이"
    ]
   ],
   "notes": [
    "train 240장(종류마다 40장), valid 120장, test 120장(종류마다 20장)이에요. 찍은 사람과 원본 주소는 실습 파일의 <code>data/sources.csv</code>에 있어요."
   ]
  },
  "s1": {
   "title": "① 실행 결과",
   "lines": [
    [
     "X_train.shape → (240, 3, 224, 224)",
     1
    ],
    "classes → ['bear', 'cat', 'dog', 'frog', 'lion', 'tiger']",
    [
     "정규화한 뒤 값의 범위 → -2.12 ~ 2.64",
     2
    ]
   ],
   "notes": [
    "(사진 수, 색 채널, 세로, 가로)예요. 컬러라서 채널이 빨강, 초록, 파랑 3개예요.",
    "0~1이던 값에서 채널마다 평균을 빼고 표준편차로 나눠서 음수도 나와요."
   ]
  },
  "px": {
   "title": "첫 사진 한가운데 픽셀이 바뀌는 모습",
   "cols": [
    "채널",
    "원래 값",
    "÷ 255",
    "평균 빼고 표준편차로 나누기"
   ],
   "rows": [
    [
     "빨강",
     108,
     "0.424",
     "(0.424 − 0.485) ÷ 0.229 = <b>-0.27</b>"
    ],
    [
     "초록",
     101,
     "0.396",
     "(0.396 − 0.456) ÷ 0.224 = <b>-0.27</b>"
    ],
    [
     "파랑",
     75,
     "0.294",
     "(0.294 − 0.406) ÷ 0.225 = <b>-0.50</b>"
    ]
   ],
   "notes": [
    "평균과 표준편차는 우리 사진에서 구한 게 아니에요. ResNet18이 배울 때 쓴 숫자라, 빌려 쓰는 쪽이 똑같이 맞춰야 해요."
   ]
  },
  "s2": {
   "title": "② 작은 CNN을 10바퀴 학습",
   "lines": [
    "배우는 숫자 → 19,782개",
    [
     "train 정확도 → 37.5%",
     1
    ],
    [
     "small_acc (valid) → 39.2%",
     2
    ]
   ],
   "notes": [
    "배운 사진조차 절반도 못 맞혀요. 외운 게 아니라 아직 <b>제대로 배우지 못한</b> 상태예요.",
    "여섯 중 하나를 그냥 찍으면 16.7%예요. 그보다는 낫지만 쓸 수는 없어요."
   ]
  },
  "s3": {
   "title": "③ 특징 512개로 마지막 층만 학습",
   "lines": [
    [
     "F_train.shape → (240, 512)",
     1
    ],
    [
     "배우는 숫자 → 3,078개  (ResNet18의 나머지 11,176,512개는 그대로)",
     2
    ],
    [
     "head_acc (valid) → 97.5%",
     3
    ]
   ],
   "notes": [
    "사진 한 장(숫자 150,528개)이 특징 512개로 줄었어요.",
    "512 × 6 + 6이에요. ②의 작은 CNN보다도 적게 배워요.",
    "valid 120장 중 3장만 틀렸어요. ②와 같은 사진 240장으로 배운 결과예요."
   ]
  },
  "why": {
   "title": "같은 사진 240장으로 배운 두 분류기 (valid 120장)",
   "cols": [
    "방법",
    "배우는 숫자",
    "정확도"
   ],
   "rows": [
    [
     "작은 CNN을 처음부터 (②)",
     "19,782개",
     "<span class=\"bad\">39.2%</span>"
    ],
    [
     "<b>ResNet18을 빌리고 마지막 층만 (③)</b>",
     "3,078개",
     "<b>97.5%</b>"
    ]
   ],
   "notes": [
    "두 방법은 신경망의 모양도 달라요. 그래서 이 차이가 전부 \"미리 배운 덕분\"이라고는 할 수 없지만, 사진이 적을 때 어느 쪽에서 시작할지는 분명해요."
   ]
  },
  "s4": {
   "title": "④ 뒤쪽 묶음(layer4)까지 3바퀴 더 학습 (valid)",
   "cols": [
    "방법",
    "layer4의 학습률",
    "정확도",
    "손실"
   ],
   "rows": [
    [
     "마지막 층만 (③)",
     "고정",
     "<b>97.5%</b>",
     "0.111"
    ],
    [
     "조금씩 고치기",
     "0.0001",
     "95.8%",
     "0.106"
    ],
    [
     "새 층과 같은 폭으로 고치기",
     "0.001",
     "<span class=\"bad\">24.2%</span>",
     "1.725"
    ]
   ],
   "notes": [
    "배우는 숫자가 3,078개에서 8,396,806개로 늘었는데 정확도는 오르지 않았어요. ③보다 2장 더 틀렸지만 120장 중 2장이라 못하다고 단정할 수도 없어요. <b>더 고친다고 늘 좋아지지는 않는다</b>는 것까지만 알 수 있어요.",
    "학습률을 열 배로 키우면 무너져요. valid 120장 중 101장을 호랑이라고 답했어요. 사진 수백 장으로 크게 고치다가 미리 배운 특징을 망가뜨린 거예요."
   ]
  },
  "s5": {
   "title": "⑤ test 120장",
   "lines": [
    [
     "test_acc → 98.3%",
     1
    ],
    [
     "맞힌 사진의 가장 큰 확률 → 가운데 값 0.98",
     2
    ]
   ],
   "notes": [
    "2장 틀렸어요.",
    "맞힌 사진에서는 대체로 한 종류에 확률을 몰아줘요."
   ]
  },
  "wrong": {
   "title": "틀린 사진",
   "images": [
    [
     "img/photos/wrong_0.jpg",
     "정답 곰 → 개 (47%)"
    ],
    [
     "img/photos/wrong_1.jpg",
     "정답 호랑이 → 개구리 (36%)"
    ]
   ],
   "notes": [
    "괄호는 모델이 그 답에 준 확률이에요. 틀린 사진에는 확률을 낮게 줬어요. 왜 헷갈렸는지는 사진만 봐서는 확정할 수 없어요. 배경이나 자세 같은 이유를 짐작했다면, 그런 사진을 더 모아 다시 재 봐야 해요."
   ]
  },
  "s6": {
   "title": "⑥ 여섯 종류에 없는 말 사진",
   "images": [
    [
     "img/photos/horse.jpg",
     "answer → 사자 (54%)"
    ]
   ],
   "notes": [
    "확률은 사자 54%, 개 26%, 호랑이 12% 순서예요. 여섯 개의 합이 늘 1이라 \"모르겠다\"는 칸이 없어요. 배우지 않은 동물도 여섯 중 하나로 답해요."
   ]
  }
 },
 "flow": [
  [
   1,
   "읽기",
   "모델이 배운 모양으로",
   "(240, 3, 224, 224)"
  ],
  [
   2,
   "처음부터",
   "작은 CNN",
   "39.2%"
  ],
  [
   3,
   "빌려 쓰기",
   "마지막 층만",
   "97.5%"
  ],
  [
   4,
   "더 고치기",
   "학습률 두 가지",
   "95.8%, 24.2%"
  ],
  [
   5,
   "test 한 번",
   "틀린 사진",
   "98.3%"
  ],
  [
   6,
   "내 사진",
   "없는 종류",
   "그래도 답함"
  ]
 ],
 "env": "Python 3.13.16, PyTorch 2.14.1+cu130, torchvision 0.29.2, CPU (seed 0)"
};
