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
   "t": "import numpy as np",
   "s": 1
  },
  {
   "t": "import pandas as pd",
   "s": 1
  },
  {
   "t": "import torch",
   "s": 4
  },
  {
   "t": "from dateutil.easter import easter",
   "s": 5
  },
  {
   "t": "from sklearn.ensemble import HistGradientBoostingRegressor",
   "s": 3
  },
  {
   "t": "from sklearn.linear_model import Ridge",
   "s": 3
  },
  {
   "t": "from torch import nn",
   "s": 4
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
   "t": "# ① 날짜 순서로 나누고, 지난주 값으로 먼저 맞히기",
   "s": 1
  },
  {
   "t": "df = pd.read_csv(DATA / \"power.csv\", parse_dates=[\"date\"])",
   "s": 1
  },
  {
   "t": "gwh = df[\"gwh\"].to_numpy()",
   "s": 1
  },
  {
   "t": "year = df[\"date\"].dt.year.to_numpy()",
   "s": 1
  },
  {
   "t": "train, valid, test = year <= 2014, (year == 2015) | (year == 2016), year == 2017",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def mae(pred, days):  # 하루에 평균 몇 GWh 틀렸나",
   "s": 1
  },
  {
   "t": "    return np.abs(pred[days] - gwh[days]).mean()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "week_ago = df[\"gwh\"].shift(7).to_numpy()  # 7일 전 값을 그대로 답으로",
   "s": 1
  },
  {
   "t": "base_mae = mae(week_ago, valid)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 지난 28일을 입력 한 묶음으로",
   "s": 2
  },
  {
   "t": "N = 28",
   "s": 2
  },
  {
   "t": "mean, std = gwh[train].mean(), gwh[train].std()  # 평균과 표준편차는 train에서만 구해요",
   "s": 2
  },
  {
   "t": "angle = 2 * np.pi * df[\"date\"].dt.dayofweek.to_numpy() / 7  # 요일을 원 위의 자리로",
   "s": 2
  },
  {
   "t": "days = np.stack([(gwh - mean) / std, np.sin(angle), np.cos(angle)], axis=1).astype(\"float32\")",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "def windows(days):  # X[t]는 t일 바로 앞 28일",
   "s": 2
  },
  {
   "t": "    X = np.zeros((len(days), N, days.shape[1]), dtype=\"float32\")",
   "s": 2
  },
  {
   "t": "    for t in range(N, len(days)):",
   "s": 2
  },
  {
   "t": "        X[t] = days[t - N:t]  # t일의 값은 들어가지 않아요",
   "s": 2
  },
  {
   "t": "    return X",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "X = windows(days)",
   "s": 2
  },
  {
   "t": "fit_days = train & (np.arange(len(df)) >= N)  # 앞에 28일이 있는 날만",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 학습이 쉬운 모델 둘",
   "s": 3
  },
  {
   "t": "flat = X.reshape(len(X), -1)  # 28일 × 3 = 숫자 84개 한 줄로",
   "s": 3
  },
  {
   "t": "ridge = Ridge().fit(flat[fit_days], gwh[fit_days])",
   "s": 3
  },
  {
   "t": "trees = HistGradientBoostingRegressor(random_state=0).fit(flat[fit_days], gwh[fit_days])",
   "s": 3
  },
  {
   "t": "ridge_mae, trees_mae = mae(ridge.predict(flat), valid), mae(trees.predict(flat), valid)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ LSTM: 하루씩 차례로 읽기",
   "s": 4
  },
  {
   "t": "class Forecast(nn.Module):",
   "s": 4
  },
  {
   "t": "    def __init__(self, features):",
   "s": 4
  },
  {
   "t": "        super().__init__()",
   "s": 4
  },
  {
   "t": "        self.lstm = nn.LSTM(features, 32, batch_first=True)",
   "s": 4
  },
  {
   "t": "        self.out = nn.Linear(32, 1)",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "    def forward(self, x):",
   "s": 4
  },
  {
   "t": "        h, _ = self.lstm(x)",
   "s": 4
  },
  {
   "t": "        return self.out(h[:, -1]).squeeze(1)  # 마지막 날까지 읽은 기억으로 숫자 하나",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "def predict(model, X):",
   "s": 4
  },
  {
   "t": "    with torch.no_grad():",
   "s": 4
  },
  {
   "t": "        return model(torch.tensor(X)).numpy() * std + mean  # 다시 GWh로",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "def fit(X, epochs=20, seed=0):",
   "s": 4
  },
  {
   "t": "    torch.manual_seed(seed)",
   "s": 4
  },
  {
   "t": "    model, history = Forecast(X.shape[2]), []",
   "s": 4
  },
  {
   "t": "    opt = torch.optim.Adam(model.parameters(), lr=0.003)",
   "s": 4
  },
  {
   "t": "    x, y = torch.tensor(X[fit_days]), torch.tensor((gwh[fit_days] - mean) / std, dtype=torch.float32)",
   "s": 4
  },
  {
   "t": "    for _ in range(epochs):",
   "s": 4
  },
  {
   "t": "        for i in torch.randperm(len(x)).split(128):  # 묶음의 순서만 섞어요. 28일 안의 순서는 그대로",
   "s": 4
  },
  {
   "t": "            loss = nn.functional.l1_loss(model(x[i]), y[i])",
   "s": 4
  },
  {
   "t": "            opt.zero_grad()",
   "s": 4
  },
  {
   "t": "            loss.backward()",
   "s": 4
  },
  {
   "t": "            nn.utils.clip_grad_norm_(model.parameters(), 1.0)  # 기울기가 갑자기 커지면 줄여요",
   "s": 4
  },
  {
   "t": "            opt.step()",
   "s": 4
  },
  {
   "t": "        history.append(mae(predict(model, X), valid))",
   "s": 4
  },
  {
   "t": "        if history[-1] == min(history):",
   "s": 4
  },
  {
   "t": "            best = copy.deepcopy(model)  # valid가 가장 좋았던 때를 남겨요",
   "s": 4
  },
  {
   "t": "    return best, history",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "lstm, history = fit(X)",
   "s": 4
  },
  {
   "t": "pred = predict(lstm, X)",
   "s": 4
  },
  {
   "t": "lstm_mae = mae(pred, valid)",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 크게 틀린 날을 보고 고치기",
   "s": 5
  },
  {
   "t": "error = pd.Series(np.abs(pred - gwh), index=df[\"date\"])",
   "s": 5
  },
  {
   "t": "worst = error[valid].nlargest(10)",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "def is_holiday(day):  # 독일 전체가 쉬는 날",
   "s": 5
  },
  {
   "t": "    fixed = {(1, 1), (5, 1), (10, 3), (12, 25), (12, 26)}",
   "s": 5
  },
  {
   "t": "    return (day.month, day.day) in fixed or (day.date() - easter(day.year)).days in {-2, 1, 39, 50}",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "holiday = df[\"date\"].map(is_holiday).to_numpy()",
   "s": 5
  },
  {
   "t": "next_holiday = np.append(holiday[1:], False)  # 달력은 미리 알 수 있어서 \"내일이 쉬는 날인지\"를 넣어도 돼요",
   "s": 5
  },
  {
   "t": "X2 = windows(np.column_stack([days, next_holiday]).astype(\"float32\"))",
   "s": 5
  },
  {
   "t": "lstm2, _ = fit(X2)",
   "s": 5
  },
  {
   "t": "pred2 = predict(lstm2, X2)",
   "s": 5
  },
  {
   "t": "lstm2_mae = mae(pred2, valid)",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "# ⑥ 고른 모델로 test 한 번",
   "s": 6
  },
  {
   "t": "test_mae = {\"지난주 같은 요일\": mae(week_ago, test), \"LSTM + 공휴일\": mae(pred2, test)}",
   "s": 6
  }
 ],
 "names": {
  "1": "날짜 순서로 나누고, 지난주 값으로 먼저 맞히기",
  "2": "지난 28일을 입력 한 묶음으로",
  "3": "학습이 쉬운 모델 둘",
  "4": "LSTM: 하루씩 차례로 읽기",
  "5": "크게 틀린 날을 보고 고치기",
  "6": "고른 모델로 test 한 번"
 },
 "range": [
  1,
  6
 ],
 "outs": {
  "data": {
   "title": "독일의 하루 전력 소비량, 2016년 봄 6주",
   "images": [
    [
     "img/power/weeks.png",
     "주황 점은 주말"
    ]
   ],
   "notes": [
    "전체 기록은 2006-01-01부터 2017-12-31까지 4,383일이에요.",
    "평일에는 높고 주말에는 낮은 모양이 매주 되풀이돼요. 그런데 5월 5일은 목요일인데도 일요일만큼 낮아요. 이 날은 ⑤에서 다시 나와요."
   ],
   "chart": true
  },
  "s1": {
   "title": "① 나눈 날짜와 기준선",
   "lines": [
    "train → 2006~2014년, 3,287일",
    "valid → 2015~2016년, 731일",
    "test → 2017년, 365일",
    [
     "base_mae (valid) → 46.8",
     1
    ]
   ],
   "notes": [
    "7일 전 값을 그대로 답하면 하루에 평균 46.8 GWh 틀려요. 하루 소비량이 평균 1,324 GWh쯤이니 3.5%예요. <b>앞으로 만드는 모델은 이보다 나아야 해요.</b>"
   ]
  },
  "t1": {
   "title": "무엇을 그대로 답할까 (valid)",
   "cols": [
    "답",
    "평균 오차 (GWh)"
   ],
   "rows": [
    [
     "어제 값",
     "102.2"
    ],
    [
     "<b>7일 전 값</b>",
     "<b>46.8</b>"
    ]
   ],
   "notes": [
    "어제 값은 월요일과 토요일마다 크게 틀려요. 일요일 값으로 월요일을, 금요일 값으로 토요일을 답하니까요. 요일이 같은 7일 전이 훨씬 나아요."
   ]
  },
  "s2": {
   "title": "② 입력 한 묶음",
   "lines": [
    [
     "X.shape → (4383, 28, 3)",
     1
    ],
    [
     "X[28] → 2006-01-01 ~ 2006-01-28 (28일)",
     2
    ],
    "맞힐 값 gwh[28] → 2006-01-29의 1,252",
    "fit_days.sum() → 3,259"
   ],
   "notes": [
    "(날 수, 28일, 하루마다 숫자 3개)예요. 숫자 3개는 표준화한 소비량, 요일의 사인, 요일의 코사인이에요.",
    "입력의 마지막 날 바로 다음 날이 정답이에요. 정답인 1월 29일 값은 입력에 없어요."
   ]
  },
  "dow": {
   "title": "요일을 원 위의 자리로",
   "cols": [
    "요일",
    "번호",
    "사인",
    "코사인"
   ],
   "rows": [
    [
     "월",
     0,
     "0.00",
     "1.00"
    ],
    [
     "화",
     1,
     "0.78",
     "0.62"
    ],
    [
     "토",
     5,
     "-0.97",
     "-0.22"
    ],
    [
     "일",
     6,
     "-0.78",
     "0.62"
    ]
   ],
   "notes": [
    "번호로만 쓰면 일요일(6)과 월요일(0)이 가장 멀어요. 원 위에 놓으면 일요일과 월요일이 월요일과 화요일만큼 가까워져요."
   ]
  },
  "s3": {
   "title": "③ valid 평균 오차 (GWh)",
   "lines": [
    "기준선 → 46.8",
    "ridge_mae → 32.6",
    [
     "trees_mae → 23.1",
     1
    ]
   ],
   "notes": [
    "숫자 84개를 한 줄로 펼쳐 주기만 했는데 기준선의 절반으로 줄었어요. 신경망이 이겨야 할 상대는 기준선이 아니라 이 트리 모델이에요."
   ]
  },
  "s4": {
   "title": "④ LSTM 20바퀴 (valid 평균 오차)",
   "lines": [
    "1바퀴 → 94.8",
    "5바퀴 → 31.7",
    [
     "19바퀴 → 23.2  ← 가장 좋음",
     1
    ],
    "20바퀴 → 25.0",
    [
     "lstm_mae → 23.2   (trees_mae → 23.1)",
     2
    ]
   ],
   "notes": [
    "바퀴마다 오르내려서, 마지막이 아니라 valid가 가장 좋았던 때의 모델을 남겼어요.",
    "<b>트리 모델과 거의 같아요.</b> seed를 바꿔 네 번 해 봐도 22.5~23.2예요. 순서를 읽는 신경망이라고 저절로 이기지는 않아요."
   ]
  },
  "worst": {
   "title": "④의 LSTM이 가장 크게 틀린 날 (valid 731일 중)",
   "cols": [
    "날짜",
    "예측",
    "실제",
    "무슨 날"
   ],
   "rows": [
    [
     "2015-05-01 (금)",
     "1,409",
     "1,080",
     "노동절"
    ],
    [
     "2016-05-05 (목)",
     "1,435",
     "1,111",
     "예수 승천일"
    ],
    [
     "2015-04-03 (금)",
     "1,488",
     "1,174",
     "성금요일"
    ],
    [
     "2015-05-14 (목)",
     "1,403",
     "1,098",
     "예수 승천일"
    ],
    [
     "2016-05-16 (월)",
     "1,366",
     "1,080",
     "성령 강림절 월요일"
    ],
    [
     "2016-10-03 (월)",
     "1,388",
     "1,105",
     "독일 통일의 날"
    ]
   ],
   "notes": [
    "모두 실제보다 <b>높게</b> 예측했어요. 표에는 여섯 날만 옮겼지만, 가장 크게 틀린 <b>열 날이 전부 공휴일</b>이에요.",
    "입력에는 소비량과 요일뿐이라, 모델은 내일이 쉬는 날인지 알 길이 없었어요."
   ]
  },
  "s5": {
   "title": "⑤ 내일이 공휴일인지 알려 주면 (valid 평균 오차, GWh)",
   "cols": [
    "입력",
    "공휴일 18일",
    "나머지 713일",
    "전체"
   ],
   "rows": [
    [
     "소비량 + 요일 (④)",
     "<span class=\"bad\">204.5</span>",
     "18.6",
     "23.2"
    ],
    [
     "<b>+ 내일이 공휴일인지</b>",
     "<b>67.2</b>",
     "<b>16.6</b>",
     "<b>17.8</b>"
    ]
   ],
   "notes": [
    "모델은 그대로 두고 입력에 0과 1 한 칸만 더했어요. seed를 바꿔 네 번 해도 17.5~18.3 사이라, 넣기 전(22.5~23.2)보다 늘 나아요.",
    "모델을 트리에서 LSTM으로 바꿨을 때는 거의 그대로였는데, <b>빠진 정보를 넣으니 크게 줄었어요.</b>"
   ]
  },
  "t5": {
   "title": "트리 모델에도 공휴일을 넣으면 (valid)",
   "cols": [
    "모델",
    "넣기 전",
    "넣은 뒤"
   ],
   "rows": [
    [
     "트리",
     "23.1",
     "<b>18.8</b>"
    ],
    [
     "LSTM",
     "23.2",
     "<b>17.8</b>"
    ]
   ],
   "notes": [
    "트리도 똑같이 좋아져요. 좋아진 까닭이 LSTM이 아니라 공휴일 정보라는 뜻이에요."
   ]
  },
  "s6": {
   "title": "⑥ 2017년 365일 (평균 오차, GWh)",
   "lines": [
    "지난주 같은 요일 → 54.1",
    [
     "LSTM + 공휴일 → 19.1",
     1
    ],
    [
     "가장 크게 틀린 날 → 2017-01-01 (일), 2017-10-31 (화)",
     2
    ]
   ],
   "notes": [
    "고르는 데 쓰지 않은 2017년에서도 기준선의 3분의 1 남짓이에요.",
    "10월 31일은 종교개혁 500주년이라 <b>2017년에만</b> 독일 전체가 쉬었어요. 우리 규칙에는 없는 날이에요. 1월 1일은 규칙에 있는데도 많이 틀려서, 0과 1 한 칸으로 다 풀리지는 않아요. 이걸 보고 규칙을 고쳤다면, 다음 점수는 새로운 해로 재야 해요."
   ]
  },
  "f6": {
   "title": "2017년 봄 6주의 예측",
   "images": [
    [
     "img/power/test_weeks.png",
     "하루씩, 전날까지의 실제 값을 넣어 다음 날을 맞힌 결과"
    ]
   ],
   "notes": [],
   "chart": true
  },
  "why": {
   "title": "하루 평균 오차 (valid, GWh)",
   "cols": [
    "방법",
    "오차"
   ],
   "rows": [
    [
     "지난주 같은 요일 값 그대로 (①)",
     "<span class=\"bad\">46.8</span>"
    ],
    [
     "트리 모델 (③)",
     "23.1"
    ],
    [
     "LSTM (④)",
     "23.2"
    ],
    [
     "<b>LSTM + 공휴일 (⑤)</b>",
     "<b>17.8</b>"
    ]
   ],
   "notes": [
    "트리 모델을 LSTM으로 바꾼 것만으로는 줄지 않았고, <b>틀린 날을 보고 빠진 정보를 넣으니</b> 줄었어요. 이 쪽은 그 순서를 그대로 따라가요."
   ]
  }
 },
 "flow": [
  [
   1,
   "기준선",
   "지난주 값",
   "46.8"
  ],
  [
   2,
   "창 만들기",
   "28일 → 다음 날",
   "정답은 빼고"
  ],
  [
   3,
   "쉬운 모델",
   "Ridge, 트리",
   "23.1"
  ],
  [
   4,
   "LSTM",
   "차례로 읽기",
   "23.2"
  ],
  [
   5,
   "틀린 날",
   "공휴일 넣기",
   "17.8"
  ],
  [
   6,
   "test 한 번",
   "2017년",
   "19.1"
  ]
 ],
 "env": "Python 3.13.16, PyTorch 2.14.1+cu130, scikit-learn 1.8.0, CPU (seed 0)"
};
