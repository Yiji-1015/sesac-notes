# 업무 요청의 처리 시간(회귀)과 실패 여부(분류)를 예측하는 코드. 이 파일 하나로 실행돼요.
# 노트 '회귀와 분류'의 단계 번호(①~⑦)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: data/requests.csv (가상의 업무 요청 100건), data/split_manifest.csv (train 60, valid 20, test 20)
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                                        #@1
import numpy as np                                                              #@1
import pandas as pd                                                             #@1
from sklearn.dummy import DummyClassifier, DummyRegressor                       #@2
from sklearn.metrics import accuracy_score, mean_absolute_error                 #@2
from sklearn.base import clone                                                  #@3
from sklearn.compose import ColumnTransformer                                   #@3
from sklearn.impute import SimpleImputer                                        #@3
from sklearn.pipeline import Pipeline                                           #@3
from sklearn.preprocessing import OneHotEncoder, StandardScaler                 #@3
from sklearn.linear_model import LinearRegression                               #@4
from sklearn.metrics import r2_score, root_mean_squared_error                   #@4
from sklearn.linear_model import LogisticRegression                             #@5
from sklearn.metrics import confusion_matrix, f1_score, precision_score, recall_score  #@5
from sklearn.metrics import log_loss                                            #@5
from sklearn.neighbors import KNeighborsClassifier                              #@6

DATA = Path(__file__).resolve().parent / "data"                                 #@1

# ① 데이터 읽고 나누기
raw = pd.read_csv(DATA / "requests.csv").set_index("request_id")
manifest = pd.read_csv(DATA / "split_manifest.csv")
FEATURES = ["input_chars", "allowed_tools", "task_type", "priority"]  # 요청을 받을 때 이미 아는 값만
NUM, CAT = ["input_chars", "allowed_tools"], ["task_type", "priority"]

def part(name):
    ids = manifest[manifest["split"] == name].sort_values("position")["request_id"]
    return raw.loc[ids]

train, valid, test = part("train"), part("valid"), part("test")
X_train, X_valid = train[FEATURES], valid[FEATURES]
y_train, y_valid = train["failed"], valid["failed"]

# ② 기준선 만들기
base_clf = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
base_acc = accuracy_score(y_valid, base_clf.predict(X_valid))
base_reg = DummyRegressor(strategy="mean").fit(X_train, train["elapsed_ms"])
base_mae = mean_absolute_error(valid["elapsed_ms"], base_reg.predict(X_valid))

# ③ 전처리를 Pipeline으로 묶기
def build(model, scale=True):
    num = Pipeline([("fill", SimpleImputer(strategy="median")),
                    ("scale", StandardScaler() if scale else "passthrough")])
    cat = Pipeline([("fill", SimpleImputer(strategy="most_frequent")),
                    ("onehot", OneHotEncoder(handle_unknown="ignore"))])
    pre = ColumnTransformer([("num", num, NUM), ("cat", cat, CAT)])
    return Pipeline([("pre", pre), ("model", clone(model))])

# ④ 회귀: 처리 시간 예측
reg = build(LinearRegression()).fit(X_train, train["elapsed_ms"])
reg_pred = reg.predict(X_valid)
reg_mae = mean_absolute_error(valid["elapsed_ms"], reg_pred)
reg_r2 = r2_score(valid["elapsed_ms"], reg_pred)
reg_rmse = root_mean_squared_error(valid["elapsed_ms"], reg_pred)
reg_coef = pd.Series(reg.named_steps["model"].coef_,                    # 배운 가중치(열마다 하나)
                     index=reg.named_steps["pre"].get_feature_names_out())

# ⑤ 분류: 실패 여부 예측
logit = build(LogisticRegression(max_iter=1000)).fit(X_train, y_train)
pred = logit.predict(X_valid)
scores = {"accuracy": accuracy_score(y_valid, pred), "precision": precision_score(y_valid, pred, zero_division=0),
          "recall": recall_score(y_valid, pred), "f1": f1_score(y_valid, pred)}
cm = confusion_matrix(y_valid, pred, labels=[0, 1])
z = logit.decision_function(X_valid)        # 가중치를 곱해 더한 점수 (아무 실수)
p_fail = 1 / (1 + np.exp(-z))               # 시그모이드로 0~1 확률로
loss = log_loss(y_valid, p_fail)            # 학습이 줄이려는 비용 (로그 손실)
odds = pd.Series(np.exp(logit.named_steps["model"].coef_[0]),
                 index=logit.named_steps["pre"].get_feature_names_out())  # 열이 1 커질 때 odds가 몇 배

# ⑥ KNN: 거리로 판단하는 모델과 스케일
knn_scaled = build(KNeighborsClassifier(n_neighbors=5)).fit(X_train, y_train)
knn_raw = build(KNeighborsClassifier(n_neighbors=5), scale=False).fit(X_train, y_train)

# ⑦ 같은 조건으로 비교하기
def evaluate(models):
    rows = []
    for name, m in models.items():
        p = m.fit(X_train, y_train).predict(X_valid)
        rows.append({"model": name, "f1": round(f1_score(y_valid, p), 3),
                     "recall": round(recall_score(y_valid, p), 3), "accuracy": round(accuracy_score(y_valid, p), 3)})
    return pd.DataFrame(rows).set_index("model")

board = evaluate({"dummy": DummyClassifier(strategy="most_frequent"),
                  "logistic": build(LogisticRegression(max_iter=1000)),
                  "knn": build(KNeighborsClassifier(n_neighbors=5))})
