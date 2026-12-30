# 내일 전력 소비량 예측 전체 코드. 노트의 단계 번호가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: data/power.csv (독일의 하루 전력 소비량, 2006-01-01 ~ 2017-12-31, 단위 GWh)
#         Open Power System Data를 하루 단위로 모은 jenfly/opsd(MIT License)에서 날짜와 소비량만 가져왔어요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                         #@1
import copy                                                      #@4
import numpy as np                                               #@1
import pandas as pd                                              #@1
import torch                                                     #@4
from dateutil.easter import easter                               #@5
from sklearn.ensemble import HistGradientBoostingRegressor       #@3
from sklearn.linear_model import Ridge                           #@3
from torch import nn                                             #@4

DATA = Path(__file__).resolve().parent / "data"                  #@1

# ① 날짜 순서로 나누고, 지난주 값으로 먼저 맞히기
df = pd.read_csv(DATA / "power.csv", parse_dates=["date"])
gwh = df["gwh"].to_numpy()
year = df["date"].dt.year.to_numpy()
train, valid, test = year <= 2014, (year == 2015) | (year == 2016), year == 2017

def mae(pred, days):                                             # 하루에 평균 몇 GWh 틀렸나
    return np.abs(pred[days] - gwh[days]).mean()

week_ago = df["gwh"].shift(7).to_numpy()                         # 7일 전 값을 그대로 답으로
base_mae = mae(week_ago, valid)

# ② 지난 28일을 입력 한 묶음으로
N = 28
mean, std = gwh[train].mean(), gwh[train].std()                  # 평균과 표준편차는 train에서만 구해요
angle = 2 * np.pi * df["date"].dt.dayofweek.to_numpy() / 7       # 요일을 원 위의 자리로
days = np.stack([(gwh - mean) / std, np.sin(angle), np.cos(angle)], axis=1).astype("float32")

def windows(days):                                               # X[t]는 t일 바로 앞 28일
    X = np.zeros((len(days), N, days.shape[1]), dtype="float32")
    for t in range(N, len(days)):
        X[t] = days[t - N:t]                                     # t일의 값은 들어가지 않아요
    return X

X = windows(days)
fit_days = train & (np.arange(len(df)) >= N)                     # 앞에 28일이 있는 날만

# ③ 학습이 쉬운 모델 둘
flat = X.reshape(len(X), -1)                                     # 28일 × 3 = 숫자 84개 한 줄로
ridge = Ridge().fit(flat[fit_days], gwh[fit_days])
trees = HistGradientBoostingRegressor(random_state=0).fit(flat[fit_days], gwh[fit_days])
ridge_mae, trees_mae = mae(ridge.predict(flat), valid), mae(trees.predict(flat), valid)

# ④ LSTM: 하루씩 차례로 읽기
class Forecast(nn.Module):
    def __init__(self, features):
        super().__init__()
        self.lstm = nn.LSTM(features, 32, batch_first=True)
        self.out = nn.Linear(32, 1)

    def forward(self, x):
        h, _ = self.lstm(x)
        return self.out(h[:, -1]).squeeze(1)                     # 마지막 날까지 읽은 기억으로 숫자 하나

def predict(model, X):
    with torch.no_grad():
        return model(torch.tensor(X)).numpy() * std + mean       # 다시 GWh로

def fit(X, epochs=20, seed=0):
    torch.manual_seed(seed)
    model, history = Forecast(X.shape[2]), []
    opt = torch.optim.Adam(model.parameters(), lr=0.003)
    x, y = torch.tensor(X[fit_days]), torch.tensor((gwh[fit_days] - mean) / std, dtype=torch.float32)
    for _ in range(epochs):
        for i in torch.randperm(len(x)).split(128):              # 묶음의 순서만 섞어요. 28일 안의 순서는 그대로
            loss = nn.functional.l1_loss(model(x[i]), y[i])
            opt.zero_grad()
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0)    # 기울기가 갑자기 커지면 줄여요
            opt.step()
        history.append(mae(predict(model, X), valid))
        if history[-1] == min(history):
            best = copy.deepcopy(model)                          # valid가 가장 좋았던 때를 남겨요
    return best, history

lstm, history = fit(X)
pred = predict(lstm, X)
lstm_mae = mae(pred, valid)

# ⑤ 크게 틀린 날을 보고 고치기
error = pd.Series(np.abs(pred - gwh), index=df["date"])
worst = error[valid].nlargest(10)

def is_holiday(day):                                             # 독일 전체가 쉬는 날
    fixed = {(1, 1), (5, 1), (10, 3), (12, 25), (12, 26)}
    return (day.month, day.day) in fixed or (day.date() - easter(day.year)).days in {-2, 1, 39, 50}

holiday = df["date"].map(is_holiday).to_numpy()
next_holiday = np.append(holiday[1:], False)                     # 달력은 미리 알 수 있어서 "내일이 쉬는 날인지"를 넣어도 돼요
X2 = windows(np.column_stack([days, next_holiday]).astype("float32"))
lstm2, _ = fit(X2)
pred2 = predict(lstm2, X2)
lstm2_mae = mae(pred2, valid)

# ⑥ 고른 모델로 test 한 번
test_mae = {"지난주 같은 요일": mae(week_ago, test), "LSTM + 공휴일": mae(pred2, test)}
