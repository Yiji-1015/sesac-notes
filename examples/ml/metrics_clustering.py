# 업무 요청의 실패 확률로 기준을 정하고, 입력을 다듬고, 정답 없이 묶어 보고, 마지막에 test로 한 번 채점하는 코드.
# 이 파일 하나로 실행돼요. 노트 '평가지표, 특성 설계, 군집'의 단계 번호(①~⑥)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: data/requests.csv (가상의 업무 요청 100건), data/split_manifest.csv (train 60, valid 20, test 20)
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                                        #@1
import numpy as np                                                              #@1
import pandas as pd                                                             #@1
from sklearn.base import clone                                                  #@1
from sklearn.compose import ColumnTransformer                                   #@1
from sklearn.impute import SimpleImputer                                        #@1
from sklearn.pipeline import Pipeline                                           #@1
from sklearn.preprocessing import OneHotEncoder, StandardScaler                 #@1
from sklearn.linear_model import LogisticRegression                             #@1
from sklearn.metrics import confusion_matrix                                    #@2
from sklearn.metrics import roc_auc_score                                       #@3
from sklearn.preprocessing import FunctionTransformer                           #@4
from sklearn.model_selection import StratifiedKFold, cross_validate             #@4
from sklearn.cluster import KMeans                                              #@5
from sklearn.metrics import silhouette_score                                    #@5
from sklearn.ensemble import RandomForestClassifier                             #@6
from xgboost import XGBClassifier                                               #@6
from sklearn.metrics import accuracy_score, f1_score, recall_score              #@6

DATA = Path(__file__).resolve().parent / "data"                                 #@1

# ① 데이터, 전처리, 로지스틱 회귀 준비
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

def build(model, scale=True):  # 빈 칸 채우기, 크기 맞추기, 원-핫을 모델과 한 덩어리로
    num = Pipeline([("fill", SimpleImputer(strategy="median")),
                    ("scale", StandardScaler() if scale else "passthrough")])
    cat = Pipeline([("fill", SimpleImputer(strategy="most_frequent")),
                    ("onehot", OneHotEncoder(handle_unknown="ignore"))])
    pre = ColumnTransformer([("num", num, NUM), ("cat", cat, CAT)])
    return Pipeline([("pre", pre), ("model", clone(model))])

logit = build(LogisticRegression(max_iter=1000)).fit(X_train, y_train)

# ② 임계값과 오류 비용
proba = logit.predict_proba(X_valid)[:, 1]  # 실패일 확률

def cost_at(t, fn_cost=5, fp_cost=1):  # 놓친 실패(FN) 하나가 헛경보(FP) 다섯 개만큼 비싸다고 가정
    p = (proba >= t).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_valid, p, labels=[0, 1]).ravel()
    return {"threshold": t, "fp": int(fp), "fn": int(fn), "cost": int(fp * fp_cost + fn * fn_cost)}

costs = [cost_at(t) for t in (0.2, 0.3, 0.4, 0.5, 0.6)]

# ③ ROC-AUC: 임계값과 상관없는 순서 점수
auc = roc_auc_score(y_valid, proba)

# ④ 특성 설계: 치우친 값 펴기
def build_fe(model):
    num = Pipeline([("fill", SimpleImputer(strategy="median")),
                    ("log", FunctionTransformer(np.log1p, feature_names_out="one-to-one")),
                    ("scale", StandardScaler())])
    cat = Pipeline([("fill", SimpleImputer(strategy="most_frequent")), ("onehot", OneHotEncoder(handle_unknown="ignore"))])
    return Pipeline([("pre", ColumnTransformer([("num", num, NUM), ("cat", cat, CAT)])), ("model", clone(model))])

dev = pd.concat([train, valid])  # 고르는 데 쓸 80건. test는 ⑥까지 아껴 둬요
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)

def cv_f1(model):  # 80건을 다섯 덩어리로 나눠, 넷으로 배우고 하나로 잰 F1 다섯 개
    return cross_validate(model, dev[FEATURES], dev["failed"], cv=cv, scoring="f1")["test_score"]

candidates = {"logistic": build(LogisticRegression(max_iter=1000)),
              "logistic+log1p": build_fe(LogisticRegression(max_iter=1000))}
cv_scores = {name: cv_f1(m) for name, m in candidates.items()}

# ⑤ K-Means: 정답 없이 묶어 보기
Z = build(LogisticRegression()).named_steps["pre"].fit_transform(dev[FEATURES])  # ①의 전처리만 써서 80건을 숫자 8열로
clusters = {k: KMeans(n_clusters=k, n_init=10, random_state=0).fit(Z) for k in (2, 3, 4, 5)}
silhouettes = {k: silhouette_score(Z, km.labels_) for k, km in clusters.items()}

# ⑥ 마지막 한 번: test로 최종 평가
candidates["forest"] = build(RandomForestClassifier(n_estimators=200, max_depth=4, random_state=0), scale=False)
candidates["xgboost"] = build(XGBClassifier(n_estimators=200, max_depth=3, learning_rate=0.1, random_state=0), scale=False)
cv_scores.update({name: cv_f1(candidates[name]) for name in ("forest", "xgboost")})
best = max(cv_scores, key=lambda name: cv_scores[name].mean())  # 교차검증 평균으로 고르기
final = clone(candidates[best]).fit(dev[FEATURES], dev["failed"])
test_pred = final.predict(test[FEATURES])
test_scores = {"f1": f1_score(test["failed"], test_pred), "recall": recall_score(test["failed"], test_pred),
               "accuracy": accuracy_score(test["failed"], test_pred)}
