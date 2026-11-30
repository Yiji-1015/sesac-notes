# 업무 요청의 실패 여부를 트리 모델로 예측하고, 교차검증으로 믿을 만하게 비교하는 코드. 이 파일 하나로 실행돼요.
# 노트 '트리와 앙상블, 교차검증'의 단계 번호(①~⑥)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: data/requests.csv (가상의 업무 요청 100건), data/split_manifest.csv (train 60, valid 20, test 20)
#   이 파일은 train과 valid만 써요. test는 끝까지 아껴 두는 몫이에요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                                        #@1
import pandas as pd                                                             #@1
from sklearn.base import clone                                                  #@1
from sklearn.compose import ColumnTransformer                                   #@1
from sklearn.impute import SimpleImputer                                        #@1
from sklearn.pipeline import Pipeline                                           #@1
from sklearn.preprocessing import OneHotEncoder, StandardScaler                 #@1
from sklearn.metrics import accuracy_score, f1_score, recall_score              #@2
from sklearn.tree import DecisionTreeClassifier                                 #@2
from sklearn.ensemble import RandomForestClassifier                             #@3
from xgboost import XGBClassifier                                               #@4
from sklearn.linear_model import LogisticRegression                             #@4
from sklearn.model_selection import StratifiedKFold, cross_validate             #@6

DATA = Path(__file__).resolve().parent / "data"                                 #@1

# ① 데이터와 전처리 준비
raw = pd.read_csv(DATA / "requests.csv").set_index("request_id")
manifest = pd.read_csv(DATA / "split_manifest.csv")
FEATURES = ["input_chars", "allowed_tools", "task_type", "priority"]  # 요청을 받을 때 이미 아는 값만
NUM, CAT = ["input_chars", "allowed_tools"], ["task_type", "priority"]

def part(name):
    ids = manifest[manifest["split"] == name].sort_values("position")["request_id"]
    return raw.loc[ids]

train, valid = part("train"), part("valid")
X_train, X_valid = train[FEATURES], valid[FEATURES]
y_train, y_valid = train["failed"], valid["failed"]

def build(model, scale=True):  # 빈 칸 채우기, 크기 맞추기, 원-핫을 모델과 한 덩어리로
    num = Pipeline([("fill", SimpleImputer(strategy="median")),
                    ("scale", StandardScaler() if scale else "passthrough")])
    cat = Pipeline([("fill", SimpleImputer(strategy="most_frequent")),
                    ("onehot", OneHotEncoder(handle_unknown="ignore"))])
    pre = ColumnTransformer([("num", num, NUM), ("cat", cat, CAT)])
    return Pipeline([("pre", pre), ("model", clone(model))])

# ② 결정 트리
tree = build(DecisionTreeClassifier(max_depth=3, random_state=0), scale=False).fit(X_train, y_train)
deep = build(DecisionTreeClassifier(random_state=0), scale=False).fit(X_train, y_train)
tree_scores = {name: (accuracy_score(y_train, m.predict(X_train)), f1_score(y_valid, m.predict(X_valid)))
               for name, m in {"max_depth=3": tree, "제한 없음": deep}.items()}

# ③ 랜덤 포레스트
forest = build(RandomForestClassifier(n_estimators=200, max_depth=4, random_state=0), scale=False)

# ④ XGBoost
boost = build(XGBClassifier(n_estimators=200, max_depth=3, learning_rate=0.1, random_state=0), scale=False)

def evaluate(models):  # 모델마다 같은 train으로 배우고 같은 valid로 재기
    rows = []
    for name, m in models.items():
        p = m.fit(X_train, y_train).predict(X_valid)
        rows.append({"model": name, "f1": round(f1_score(y_valid, p), 3),
                     "recall": round(recall_score(y_valid, p), 3), "accuracy": round(accuracy_score(y_valid, p), 3)})
    return pd.DataFrame(rows).set_index("model")

board = evaluate({"logistic": build(LogisticRegression(max_iter=1000)), "tree": tree,
                  "forest": forest, "xgboost": boost})

# ⑤ 특성 중요도
names = forest.named_steps["pre"].get_feature_names_out()
importance = pd.Series(forest.named_steps["model"].feature_importances_, index=names).sort_values(ascending=False)

# ⑥ 교차검증
dev = pd.concat([train, valid])  # test는 끝까지 아껴 둬요
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
candidates = {"logistic": build(LogisticRegression(max_iter=1000)), "forest": forest, "xgboost": boost}
cv_scores = {name: cross_validate(m, dev[FEATURES], dev["failed"], cv=cv, scoring="f1")["test_score"]
             for name, m in candidates.items()}
