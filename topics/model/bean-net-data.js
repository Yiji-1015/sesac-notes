window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import pandas as pd",
   "s": 1
  },
  {
   "t": "import torch",
   "s": 1
  },
  {
   "t": "from torch import nn",
   "s": 2
  },
  {
   "t": "from sklearn.linear_model import LogisticRegression",
   "s": 4
  },
  {
   "t": "from sklearn.metrics import confusion_matrix, f1_score",
   "s": 2
  },
  {
   "t": "from sklearn.model_selection import train_test_split",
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
   "t": "# ① 읽고 나누기",
   "s": 1
  },
  {
   "t": "df = pd.read_csv(HERE.parent / \"clean\" / \"data\" / \"dry_bean.csv\").drop_duplicates()",
   "s": 1
  },
  {
   "t": "columns = [c for c in df.columns if c != \"Class\"]  # 입력으로 쓸 측정값 16개",
   "s": 1
  },
  {
   "t": "classes = sorted(df[\"Class\"].unique())  # 품종 이름 7개. 순서가 곧 번호",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "rest, test = train_test_split(df, test_size=0.2, stratify=df[\"Class\"], random_state=42)",
   "s": 1
  },
  {
   "t": "train, valid = train_test_split(rest, test_size=0.25, stratify=rest[\"Class\"], random_state=42)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def tensors(part):",
   "s": 1
  },
  {
   "t": "    X = torch.tensor(part[columns].values, dtype=torch.float32)",
   "s": 1
  },
  {
   "t": "    y = torch.tensor([classes.index(c) for c in part[\"Class\"]])  # 품종 이름 → 0~6",
   "s": 1
  },
  {
   "t": "    return X, y",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "X_train, y_train = tensors(train)",
   "s": 1
  },
  {
   "t": "X_valid, y_valid = tensors(valid)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 신경망 만들고 학습하기",
   "s": 2
  },
  {
   "t": "def make_net(n_in, n_out):",
   "s": 2
  },
  {
   "t": "    return nn.Sequential(nn.Linear(n_in, 32), nn.ReLU(),",
   "s": 2
  },
  {
   "t": "                         nn.Linear(32, 16), nn.ReLU(),",
   "s": 2
  },
  {
   "t": "                         nn.Linear(16, n_out))  # 품종마다 점수 하나",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def fit(X, y, seed=0, epochs=30):",
   "s": 2
  },
  {
   "t": "    torch.manual_seed(seed)  # 시작 가중치와 섞는 순서를 고정",
   "s": 2
  },
  {
   "t": "    net = make_net(len(columns), len(classes))",
   "s": 2
  },
  {
   "t": "    opt = torch.optim.Adam(net.parameters(), lr=0.003)",
   "s": 2
  },
  {
   "t": "    for epoch in range(epochs):",
   "s": 2
  },
  {
   "t": "        for idx in torch.randperm(len(X)).split(128):  # 섞어서 128알씩",
   "s": 2
  },
  {
   "t": "            loss = nn.functional.cross_entropy(net(X[idx]), y[idx])",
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
   "t": "    return net",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def predict(net, X):",
   "s": 2
  },
  {
   "t": "    with torch.no_grad():",
   "s": 2
  },
  {
   "t": "        return net(X).argmax(dim=1)  # 점수가 가장 큰 품종의 번호",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def macro_f1(y, pred):",
   "s": 2
  },
  {
   "t": "    return f1_score(y, pred, average=\"macro\", zero_division=0)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "raw_net = fit(X_train, y_train)",
   "s": 2
  },
  {
   "t": "raw_f1 = macro_f1(y_valid, predict(raw_net, X_valid))",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 열마다 크기 맞추기",
   "s": 3
  },
  {
   "t": "mean, std = X_train.mean(dim=0), X_train.std(dim=0)  # train에서만 구해요",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "def scale(X):",
   "s": 3
  },
  {
   "t": "    return (X - mean) / std",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "net = fit(scale(X_train), y_train)",
   "s": 3
  },
  {
   "t": "net_f1 = macro_f1(y_valid, predict(net, scale(X_valid)))",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 단순한 모델과 비교하기",
   "s": 4
  },
  {
   "t": "simple = LogisticRegression(max_iter=2000).fit(scale(X_train), y_train)",
   "s": 4
  },
  {
   "t": "simple_f1 = macro_f1(y_valid, simple.predict(scale(X_valid)))",
   "s": 4
  },
  {
   "t": "seed_f1 = [macro_f1(y_valid, predict(fit(scale(X_train), y_train, seed), scale(X_valid))) for seed in range(3)]",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 마지막 한 번: test로 품종별로 보기",
   "s": 5
  },
  {
   "t": "X_test, y_test = tensors(test)",
   "s": 5
  },
  {
   "t": "pred = predict(net, scale(X_test))",
   "s": 5
  },
  {
   "t": "test_f1 = macro_f1(y_test, pred)",
   "s": 5
  },
  {
   "t": "matrix = pd.DataFrame(confusion_matrix(y_test, pred), index=classes, columns=classes)  # 행이 실제, 열이 예측",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "# ⑥ 저장하고 다시 쓰기",
   "s": 6
  },
  {
   "t": "OUT = HERE / \"out\"",
   "s": 6
  },
  {
   "t": "OUT.mkdir(exist_ok=True)",
   "s": 6
  },
  {
   "t": "torch.save({\"weights\": net.state_dict(), \"columns\": columns, \"classes\": classes,",
   "s": 6
  },
  {
   "t": "            \"mean\": mean, \"std\": std}, OUT / \"bean_net.pt\")",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "def load(path):",
   "s": 6
  },
  {
   "t": "    saved = torch.load(path, weights_only=True)  # 숫자와 글자만 읽고 코드는 실행하지 않아요",
   "s": 6
  },
  {
   "t": "    net = make_net(len(saved[\"columns\"]), len(saved[\"classes\"]))  # 같은 모양을 먼저 만들고",
   "s": 6
  },
  {
   "t": "    net.load_state_dict(saved[\"weights\"])  # 배운 가중치를 끼워요",
   "s": 6
  },
  {
   "t": "    return net.eval(), saved",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "def name_beans(path, beans):",
   "s": 6
  },
  {
   "t": "    net, saved = load(path)",
   "s": 6
  },
  {
   "t": "    X = torch.tensor(beans[saved[\"columns\"]].values, dtype=torch.float32)",
   "s": 6
  },
  {
   "t": "    best = predict(net, (X - saved[\"mean\"]) / saved[\"std\"])",
   "s": 6
  },
  {
   "t": "    return [saved[\"classes\"][i] for i in best]",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "new_beans = test.drop(columns=\"Class\").head(5)",
   "s": 6
  },
  {
   "t": "answers = name_beans(OUT / \"bean_net.pt\", new_beans)",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "print(f\"valid Macro F1  그대로 {raw_f1:.3f}, 크기 맞춤 {net_f1:.3f}, 로지스틱 회귀 {simple_f1:.3f}\")",
   "s": 6
  },
  {
   "t": "print(f\"test Macro F1   {test_f1:.3f}\")",
   "s": 6
  },
  {
   "t": "print(\"파일에서 읽어 맞힌 품종\", answers)",
   "s": 6
  }
 ],
 "names": {
  "1": "읽고 나누기",
  "2": "신경망 만들고 학습하기",
  "3": "열마다 크기 맞추기",
  "4": "단순한 모델과 비교하기",
  "5": "마지막 한 번: test로 품종별로 보기",
  "6": "저장하고 다시 쓰기"
 },
 "range": [
  1,
  6
 ],
 "outs": {
  "data": {
   "title": "dry_bean.csv에서 품종마다 한 알씩 (열은 17개 중 6개만)",
   "cols": [
    "Area",
    "Perimeter",
    "AspectRation",
    "roundness",
    "ShapeFactor2",
    "Class"
   ],
   "rows": [
    [
     "28,395",
     "610",
     "1.1972",
     "0.9580",
     "0.0031",
     "SEKER"
    ],
    [
     "41,487",
     "816",
     "1.6888",
     "0.7832",
     "0.0016",
     "BARBUNYA"
    ],
    [
     "114,004",
     "1,279",
     "1.3942",
     "0.8753",
     "0.0012",
     "BOMBAY"
    ],
    [
     "45,504",
     "793",
     "1.5051",
     "0.9084",
     "0.0018",
     "CALI"
    ],
    [
     "33,006",
     "710",
     "1.8915",
     "0.8216",
     "0.0015",
     "HOROZ"
    ],
    [
     "31,519",
     "677",
     "1.6164",
     "0.8651",
     "0.0019",
     "SIRA"
    ],
    [
     "20,420",
     "525",
     "1.2940",
     "0.9312",
     "0.0033",
     "DERMASON"
    ]
   ],
   "notes": [
    "앞의 측정값 16개가 입력이고, 마지막 <code>Class</code>(품종)가 맞힐 답이에요. <code>AspectRation</code>은 긴 쪽 ÷ 짧은 쪽, <code>roundness</code>는 얼마나 동그란지예요. 열 이름은 원본에 적힌 그대로예요.",
    "열마다 숫자의 크기가 많이 달라요. <code>Area</code>는 수만인데 <code>ShapeFactor2</code>는 0.002쯤이에요. 이 차이가 ②에서 사고를 내요."
   ]
  },
  "s1": {
   "title": "① 실행 결과",
   "lines": [
    [
     "len(df) → 13,543",
     1
    ],
    [
     "train, valid, test → 8,125, 2,709, 2,709",
     2
    ],
    [
     "classes → ['BARBUNYA', 'BOMBAY', 'CALI', 'DERMASON', 'HOROZ', 'SEKER', 'SIRA']",
     3
    ],
    [
     "X_train.shape → (8125, 16),  y_train[:5] → [2, 4, 5, 3, 0]",
     4
    ]
   ],
   "notes": [
    "똑같은 행 68개를 지운 뒤의 콩 수예요. 같은 콩이 train과 test에 함께 들어가면 외운 답으로 점수를 얻어요.",
    "배우는 콩, 방법을 고르는 콩, 마지막에 한 번 채점할 콩이에요.",
    "이 순서가 품종 번호가 돼요. BARBUNYA가 0번, SIRA가 6번이에요.",
    "콩 8,125알의 측정값 16개와, 콩마다 품종 번호 하나예요."
   ]
  },
  "count": {
   "title": "품종별 콩 수",
   "cols": [
    "품종",
    "콩 수",
    "비율"
   ],
   "rows": [
    [
     "DERMASON",
     "3,546",
     "26.2%"
    ],
    [
     "SIRA",
     "2,636",
     "19.5%"
    ],
    [
     "SEKER",
     "2,027",
     "15.0%"
    ],
    [
     "HOROZ",
     "1,860",
     "13.7%"
    ],
    [
     "CALI",
     "1,630",
     "12.0%"
    ],
    [
     "BARBUNYA",
     "1,322",
     "9.8%"
    ],
    [
     "BOMBAY",
     "522",
     "3.9%"
    ]
   ],
   "notes": [
    "가장 많은 DERMASON이 가장 적은 BOMBAY의 6.8배예요. 그냥 나누면 적은 품종이 한쪽에 몰릴 수 있어서, 세 묶음의 품종 비율을 같게 맞춰 나눠요(<code>stratify</code>)."
   ]
  },
  "s2": {
   "title": "② 측정값을 그대로 넣고 30바퀴 학습한 결과",
   "lines": [
    [
     "valid에서 답한 품종 → ['DERMASON']",
     1
    ],
    [
     "raw_f1 → 0.059   (정확도 0.262)",
     2
    ]
   ],
   "notes": [
    "콩 2,709알을 <b>모두 DERMASON</b>이라고 답해요. 오류 메시지는 하나도 없었어요.",
    "DERMASON이 제일 많아서 정확도는 26%가 나오지만, 나머지 여섯 품종은 한 알도 못 찾았어요. Macro F1은 이걸 드러내요. seed를 2로 바꾸면 0.40으로, 시작 가중치에 따라 결과가 크게 달라지지만 여전히 나빠요."
   ]
  },
  "scale": {
   "title": "콩 한 알의 값이 바뀌는 모습 (열 네 개만)",
   "cols": [
    "열",
    "train 평균",
    "train 표준편차",
    "이 콩의 값",
    "맞춘 값"
   ],
   "rows": [
    [
     "Area",
     "53,036",
     "29,369",
     "50,131",
     "-0.10"
    ],
    [
     "Perimeter",
     "854.8",
     "214.4",
     "883.3",
     "+0.13"
    ],
    [
     "roundness",
     "0.8739",
     "0.05922",
     "0.8075",
     "-1.12"
    ],
    [
     "ShapeFactor2",
     "0.001718",
     "0.0005941",
     "0.001055",
     "-1.12"
    ]
   ],
   "notes": [
    "맞춘 값은 \"평균에서 표준편차 몇 개만큼 떨어졌나\"예요. 수만이던 값도 0.002이던 값도 비슷한 크기의 숫자가 돼요."
   ]
  },
  "s3": {
   "title": "③ 같은 신경망, 같은 학습, 입력의 크기만 다르게",
   "cols": [
    "입력",
    "학습 전 손실",
    "학습 후 손실 (train)",
    "valid Macro F1"
   ],
   "rows": [
    [
     "그대로 (②)",
     "3,255.6",
     "1.834",
     "0.059"
    ],
    [
     "<b>크기 맞춤 (③)</b>",
     "1.914",
     "0.180",
     "<b>0.950</b>"
    ]
   ],
   "notes": [
    "일곱 품종에 똑같이 1/7씩 주면 손실이 log 7 = 1.946이에요. 크기를 맞추면 이 근처에서 시작해 차근차근 줄어요. 그대로 넣으면 3,256에서 시작해요. 엉뚱하게 큰 점수를 고치느라 가중치가 크게 움직였고, 학습이 끝난 신경망에서는 두 번째 은닉층 16칸이 <b>모든 콩에서 0</b>이었어요(ReLU가 전부 꺼짐). 어떤 콩을 넣어도 점수가 같으니 답도 하나뿐이에요."
   ]
  },
  "score": {
   "title": "valid의 콩 한 알이 받은 점수 (정답 HOROZ, 열 이름은 품종의 앞 세 글자)",
   "cols": [
    "",
    "BAR",
    "BOM",
    "CAL",
    "DER",
    "HOR",
    "SEK",
    "SIR"
   ],
   "rows": [
    [
     "점수",
     "-6.53",
     "-9.98",
     "-4.49",
     "-3.47",
     "7.81",
     "-5.32",
     "1.88"
    ],
    [
     "확률",
     "0.000",
     "0.000",
     "0.000",
     "0.000",
     "0.997",
     "0.000",
     "0.003"
    ]
   ],
   "notes": [
    "가장 큰 점수를 받은 HOROZ 쪽이 답이에요. 이 콩의 손실은 정답 확률의 −log, 곧 −log(0.997) = 0.003이에요."
   ]
  },
  "s4": {
   "title": "④ valid Macro F1",
   "cols": [
    "모델",
    "배우는 숫자",
    "Macro F1"
   ],
   "rows": [
    [
     "로지스틱 회귀",
     "119개",
     "0.9501"
    ],
    [
     "신경망, seed 0 (③의 모델)",
     "1,191개",
     "0.9503"
    ],
    [
     "신경망, seed 1",
     "1,191개",
     "0.9487"
    ],
    [
     "신경망, seed 2",
     "1,191개",
     "0.9487"
    ]
   ],
   "notes": [
    "신경망 세 번의 평균은 0.9492, 로지스틱 회귀는 0.9501이에요. 차이는 0.0008이고, seed만 바꿔도 신경망 점수가 0.0017만큼 움직여요. 이 표에서는 신경망이 더 낫다고 말할 근거가 없어요."
   ]
  },
  "s5": {
   "title": "⑤ test 2,709알의 혼동 행렬 (행: 실제, 열: 예측, 열 이름은 앞 세 글자)",
   "cols": [
    "실제",
    "BAR",
    "BOM",
    "CAL",
    "DER",
    "HOR",
    "SEK",
    "SIR"
   ],
   "rows": [
    [
     "<b>BARBUNYA</b>",
     "<b>233</b>",
     "",
     24,
     "",
     "",
     3,
     5
    ],
    [
     "<b>BOMBAY</b>",
     "",
     "<b>104</b>",
     "",
     "",
     "",
     "",
     ""
    ],
    [
     "<b>CALI</b>",
     6,
     "",
     "<b>309</b>",
     "",
     5,
     3,
     3
    ],
    [
     "<b>DERMASON</b>",
     "",
     "",
     "",
     "<b>648</b>",
     "",
     9,
     "<b style='color:#e03131'>52</b>"
    ],
    [
     "<b>HOROZ</b>",
     1,
     "",
     10,
     5,
     "<b>343</b>",
     "",
     13
    ],
    [
     "<b>SEKER</b>",
     4,
     "",
     "",
     5,
     "",
     "<b>389</b>",
     8
    ],
    [
     "<b>SIRA</b>",
     4,
     "",
     "",
     "<b style='color:#e03131'>37</b>",
     4,
     8,
     "<b>474</b>"
    ]
   ],
   "notes": [
    "Macro F1 0.933, 정확도 0.923이에요. 대각선이 맞힌 수예요.",
    "틀린 209알 중 89알(43%)이 DERMASON과 SIRA를 서로 바꿔 답한 거예요. BOMBAY는 104알을 모두 맞혔어요."
   ]
  },
  "fig": {
   "title": "세 품종만 골라 두 열로 그리면",
   "images": [
    [
     "img/bean_net/confused.png",
     "test의 콩. 점 하나가 콩 한 알"
    ]
   ],
   "notes": [
    "BOMBAY는 혼자 훨씬 커서 헷갈릴 일이 없어요. DERMASON과 SIRA는 두 무리가 맞닿아 있고, 바꿔 답한 콩은 그 경계에 모여 있어요.",
    "그림은 두 열만 본 거라 이유를 확정하지는 못해요. 모델은 16열을 다 써요."
   ],
   "chart": true
  },
  "s6": {
   "title": "⑥ 학습한 적 없는 새 Python에서 파일만 읽어 답하기",
   "lines": [
    [
     "answers → ['SEKER', 'DERMASON', 'DERMASON', 'HOROZ', 'SEKER']",
     1
    ],
    "실제 품종 → ['SEKER', 'DERMASON', 'DERMASON', 'HOROZ', 'SEKER']",
    [
     "bean_net.pt → 8.6KB",
     2
    ]
   ],
   "notes": [
    "다섯 알 중 맞힌 콩은 5알이에요. 학습하던 Python에서 낸 답과 똑같아요.",
    "가중치 1,191개와 열 이름, 품종 이름, 평균, 표준편차가 들어 있어요."
   ]
  },
  "lost": {
   "title": "가중치는 그대로인데 함께 저장하지 않은 것이 있으면 (test)",
   "cols": [
    "새 콩을 넣을 때",
    "Macro F1",
    "오류 메시지"
   ],
   "rows": [
    [
     "평균과 표준편차를 몰라서 그대로 넣음",
     "0.011",
     "없음"
    ],
    [
     "열 순서가 다른 표를 이름 확인 없이 넣음",
     "0.059",
     "없음"
    ],
    [
     "<b>파일에 적힌 열 이름, 평균, 표준편차를 씀 (⑥)</b>",
     "<b>0.933</b>",
     ""
    ]
   ],
   "notes": [
    "첫 줄은 모든 콩을 BOMBAY라고 답했어요. 16칸짜리 숫자이기만 하면 계산은 되니, 신경망은 잘못된 입력인지 알지 못해요."
   ]
  }
 },
 "flow": [
  [
   1,
   "나누기",
   "train, valid, test",
   "콩 13,543알"
  ],
  [
   2,
   "학습",
   "16 → 32 → 16 → 7",
   "F1 0.06"
  ],
  [
   3,
   "크기 맞추기",
   "평균과 표준편차",
   "F1 0.95"
  ],
  [
   4,
   "비교",
   "로지스틱 회귀",
   "F1 0.95"
  ],
  [
   5,
   "test 한 번",
   "혼동 행렬",
   "F1 0.93"
  ],
  [
   6,
   "저장",
   "새 Python에서 읽기",
   "같은 답"
  ]
 ],
 "env": "Python 3.13.16, PyTorch 2.14.1+cu130, scikit-learn 1.8.0, CPU 학습"
};
