window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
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
   "t": "from sklearn.base import clone",
   "s": 1
  },
  {
   "t": "from sklearn.compose import ColumnTransformer",
   "s": 1
  },
  {
   "t": "from sklearn.impute import SimpleImputer",
   "s": 1
  },
  {
   "t": "from sklearn.pipeline import Pipeline",
   "s": 1
  },
  {
   "t": "from sklearn.preprocessing import OneHotEncoder, StandardScaler",
   "s": 1
  },
  {
   "t": "from sklearn.metrics import f1_score, recall_score, accuracy_score",
   "s": 1
  },
  {
   "t": "from sklearn.discriminant_analysis import LinearDiscriminantAnalysis",
   "s": 2
  },
  {
   "t": "from sklearn.discriminant_analysis import QuadraticDiscriminantAnalysis",
   "s": 3
  },
  {
   "t": "from sklearn.linear_model import LogisticRegression",
   "s": 4
  },
  {
   "t": "from sklearn.decomposition import PCA",
   "s": 4
  },
  {
   "t": "from sklearn.model_selection import StratifiedKFold, cross_validate",
   "s": 5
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
   "t": "# ① 데이터와 전처리 준비",
   "s": 1
  },
  {
   "t": "raw = pd.read_csv(DATA / \"requests.csv\").set_index(\"request_id\")",
   "s": 1
  },
  {
   "t": "manifest = pd.read_csv(DATA / \"split_manifest.csv\")",
   "s": 1
  },
  {
   "t": "FEATURES = [\"input_chars\", \"allowed_tools\", \"task_type\", \"priority\"]",
   "s": 1
  },
  {
   "t": "NUM, CAT = [\"input_chars\", \"allowed_tools\"], [\"task_type\", \"priority\"]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def part(name):",
   "s": 1
  },
  {
   "t": "    ids = manifest[manifest[\"split\"] == name].sort_values(\"position\")[\"request_id\"]",
   "s": 1
  },
  {
   "t": "    return raw.loc[ids]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "train, valid = part(\"train\"), part(\"valid\")",
   "s": 1
  },
  {
   "t": "X_train, X_valid = train[FEATURES], valid[FEATURES]",
   "s": 1
  },
  {
   "t": "y_train, y_valid = train[\"failed\"], valid[\"failed\"]",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def build(model, drop=None):  # drop=\"first\": 원-핫에서 종류마다 한 열을 빼서 같은 정보 열을 없애기",
   "s": 1
  },
  {
   "t": "    num = Pipeline([(\"fill\", SimpleImputer(strategy=\"median\")), (\"scale\", StandardScaler())])",
   "s": 1
  },
  {
   "t": "    cat = Pipeline([(\"fill\", SimpleImputer(strategy=\"most_frequent\")),",
   "s": 1
  },
  {
   "t": "                    (\"onehot\", OneHotEncoder(handle_unknown=\"ignore\", drop=drop))])",
   "s": 1
  },
  {
   "t": "    pre = ColumnTransformer([(\"num\", num, NUM), (\"cat\", cat, CAT)])",
   "s": 1
  },
  {
   "t": "    return Pipeline([(\"pre\", pre), (\"model\", clone(model))])",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def score(m):",
   "s": 1
  },
  {
   "t": "    p = m.predict(X_valid)",
   "s": 1
  },
  {
   "t": "    return {\"f1\": round(f1_score(y_valid, p), 3), \"recall\": round(recall_score(y_valid, p), 3),",
   "s": 1
  },
  {
   "t": "            \"accuracy\": round(accuracy_score(y_valid, p), 3)}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② LDA: 분포를 가정하고 경계 긋기",
   "s": 2
  },
  {
   "t": "lda = build(LinearDiscriminantAnalysis(), drop=\"first\").fit(X_train, y_train)",
   "s": 2
  },
  {
   "t": "lda_scores = score(lda)",
   "s": 2
  },
  {
   "t": "prior = lda.named_steps[\"model\"].priors_  # train의 종류 비율",
   "s": 2
  },
  {
   "t": "lda_z = lda.transform(X_train)[:, 0]  # 한 줄 위로 내린 판별 점수",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ QDA: 종류마다 다른 모양 허용",
   "s": 3
  },
  {
   "t": "qda = build(QuadraticDiscriminantAnalysis(reg_param=0.1), drop=\"first\").fit(X_train, y_train)",
   "s": 3
  },
  {
   "t": "qda_scores = score(qda)",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ PCA: 정답 없이 열 줄이기",
   "s": 4
  },
  {
   "t": "Z_train = build(LogisticRegression()).named_steps[\"pre\"].fit_transform(X_train)",
   "s": 4
  },
  {
   "t": "pca = PCA().fit(Z_train)",
   "s": 4
  },
  {
   "t": "ratio = pca.explained_variance_ratio_  # 주성분마다 담은 분산 비율",
   "s": 4
  },
  {
   "t": "k70 = int(np.searchsorted(np.cumsum(ratio), 0.70) + 1)  # 70%를 넘기는 가장 작은 개수",
   "s": 4
  },
  {
   "t": "pca_logit = Pipeline([(\"pre\", build(LogisticRegression()).named_steps[\"pre\"]),",
   "s": 4
  },
  {
   "t": "                      (\"pca\", PCA(n_components=k70)), (\"model\", LogisticRegression(max_iter=1000))])",
   "s": 4
  },
  {
   "t": "pca_scores = score(pca_logit.fit(X_train, y_train))",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 같은 교차검증으로 비교하기",
   "s": 5
  },
  {
   "t": "dev = pd.concat([train, valid])",
   "s": 5
  },
  {
   "t": "cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)  # 트리와 앙상블, 교차검증 쪽의 ⑥과 같은 나누기",
   "s": 5
  },
  {
   "t": "candidates = {\"logistic\": build(LogisticRegression(max_iter=1000)),",
   "s": 5
  },
  {
   "t": "              \"lda\": build(LinearDiscriminantAnalysis(), drop=\"first\"),",
   "s": 5
  },
  {
   "t": "              \"qda\": build(QuadraticDiscriminantAnalysis(reg_param=0.1), drop=\"first\"),",
   "s": 5
  },
  {
   "t": "              f\"pca{k70}+logistic\": pca_logit}",
   "s": 5
  },
  {
   "t": "cv_scores = {name: cross_validate(m, dev[FEATURES], dev[\"failed\"], cv=cv, scoring=\"f1\")[\"test_score\"]",
   "s": 5
  },
  {
   "t": "             for name, m in candidates.items()}",
   "s": 5
  }
 ],
 "names": {
  "1": "데이터와 전처리 준비",
  "2": "LDA: 분포를 가정하고 경계 긋기",
  "3": "QDA: 종류마다 다른 모양 허용",
  "4": "PCA: 정답 없이 열 줄이기",
  "5": "같은 교차검증으로 비교하기"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "s1": {
   "title": "① 실행 결과",
   "lines": [
    "train 60건, valid 20건 (회귀와 분류 ①과 같은 행)",
    [
     "build(model) → 전처리 뒤 8열, build(model, drop=\"first\") → 6열",
     1,
     "newf"
    ]
   ],
   "notes": [
    "<code>drop=\"first\"</code>는 <code>task_type</code>, <code>priority</code>의 원-핫 열을 종류마다 하나씩 빼요. <a href=\"ml-regression-classification.html#s4\">회귀와 분류</a> ④에서 본 \"원-핫 세 열을 더하면 늘 1\"인 문제를 없애는 거예요. 열 사이 공분산의 역행렬을 쓰는 ②③의 판별분석에 필요해요."
   ]
  },
  "s2": {
   "title": "② LDA (6열)",
   "lines": [
    [
     "사전 확률 π → 성공 0.70, 실패 0.30",
     1
    ],
    [
     "판별 점수 평균 → 성공 -0.44, 실패 1.04",
     2,
     "newf"
    ],
    [
     "valid → F1 0.31, recall 0.33, accuracy 0.55",
     3
    ]
   ],
   "notes": [
    "따로 정해 주지 않으면 train의 종류 비율을 그대로 써요. 아무 정보 없을 때 \"실패일 확률 30%\"에서 출발한다는 뜻이에요.",
    "6열을 한 줄 위로 내렸을 때 두 무리의 평균이에요. 평균이 떨어져 있긴 하지만, 위 그림처럼 두 무리가 많이 겹쳐요.",
    "로지스틱(0.33)과 비슷해요. 둘 다 곧은 경계를 긋는데, LDA는 정규분포를 가정하고 로지스틱은 가정하지 않는다는 점만 달라요."
   ]
  },
  "s3": {
   "title": "③ QDA (6열, reg_param=0.1)",
   "lines": [
    [
     "valid → F1 0.33, recall 0.33, accuracy 0.60",
     1
    ]
   ],
   "notes": [
    "LDA와 거의 같아요. 종류마다 퍼짐 모양을 따로 배워도 나아지지 않았어요. 실패가 18건뿐이라, 6열의 퍼짐 모양(공분산 21개 값)을 믿을 만하게 배우기에는 데이터가 부족해요."
   ]
  },
  "s4": {
   "title": "④ PCA (크기 맞춘 8열)",
   "lines": [
    [
     "주성분별 분산 비율 → 0.355, 0.265, 0.115, 0.106, 0.093, 0.067, 0.000, 0.000",
     1
    ],
    [
     "누적 → 35%, 62%, 73%, 84%, 93%, 100%, 100%, 100%",
     2
    ],
    [
     "70%를 넘기는 가장 작은 개수 k70 = 3",
     3,
     "newf"
    ],
    [
     "PCA 3개 → 로지스틱 → valid F1 0.20, recall 0.17",
     4
    ]
   ],
   "notes": [
    "마지막 두 주성분이 담은 분산이 0이에요. 8열 중 서로 다른 정보는 6개뿐이라서예요. 원-핫 세 열의 합이 늘 1이라 남는 방향이 두 개(task_type, priority) 생겨요. <a href=\"ml-regression-classification.html#s4\">회귀와 분류</a> ④의 \"독립인 열 7개\"(절편 열을 포함한 9열 기준)와 같은 이야기예요.",
    "주성분 하나하나가 담는 양이 고르게 줄어서, 몇 개로 확 압축되는 데이터는 아니에요.",
    "8열을 3열로 줄였어요.",
    "valid 한 번은 8열 로지스틱(0.33)보다 낮아요. 그런데 ⑤의 교차검증에서는 오히려 더 안정적이에요. 한 번의 점수로 판단하지 않는 이유예요."
   ]
  },
  "s4l": {
   "title": "주성분이 원래 열을 섞은 비율 (가중치, 처음 두 개)",
   "cols": [
    "원래 열",
    "주성분 1",
    "주성분 2"
   ],
   "rows": [
    [
     "<code>input_chars</code>",
     "+0.72",
     "-0.65"
    ],
    [
     "<code>allowed_tools</code>",
     "+0.68",
     "+0.72"
    ],
    [
     "<code>task_type_qa</code>",
     "-0.11",
     "+0.07"
    ],
    [
     "<code>task_type_research</code>",
     "+0.06",
     "-0.18"
    ],
    [
     "<code>task_type_summary</code>",
     "+0.06",
     "+0.10"
    ],
    [
     "<code>priority_high</code>",
     "+0.05",
     "-0.03"
    ],
    [
     "<code>priority_low</code>",
     "-0.01",
     "-0.04"
    ],
    [
     "<code>priority_normal</code>",
     "-0.04",
     "+0.07"
    ]
   ],
   "notes": [
    "주성분은 원래 열에 가중치를 곱해 더한 새 열이에요. 가중치 절댓값이 큰 열이 그 주성분의 \"뜻\"이에요. 주성분 이름은 이 표를 보고 사람이 붙여요."
   ]
  },
  "s5": {
   "title": "⑤ 5-fold 교차검증 F1 (train+valid 80건, 트리와 앙상블, 교차검증 ⑥과 같은 나누기)",
   "cols": [
    "model",
    "다섯 번의 점수",
    "평균",
    "표준편차"
   ],
   "rows": [
    [
     "logistic",
     "0.333, 0.444, 0.000, 0.400, 0.500",
     "0.336",
     "0.176"
    ],
    [
     "lda",
     "0.333, 0.444, 0.000, 0.400, 0.286",
     "0.293",
     "0.156"
    ],
    [
     "qda",
     "0.250, 0.444, 0.000, 0.444, 0.333",
     "0.294",
     "0.164"
    ],
    [
     "<b>pca3+logistic</b>",
     "0.333, 0.400, 0.286, 0.400, 0.500",
     "<b>0.384</b>",
     "0.072"
    ]
   ],
   "notes": [
    "LDA와 로지스틱은 점수가 거의 같아요. <a href=\"ml-svm.html#s4\">SVM, 커널, AdaBoost</a> ④의 선형 SVM과는 다섯 점수가 완전히 같아요. 셋 다 곧은 경계를 긋고, 이 데이터에서는 거의 같은 쪽으로 판단했어요.",
    "PCA 3개 + 로지스틱은 평균이 8열 로지스틱보다 조금 높고, 표준편차가 가장 작아요. 열을 줄이니 덜 흔들렸어요.",
    "같은 나누기로 잰 다른 쪽 모델은 <a href=\"ml-trees-cv.html#s6\">트리와 앙상블, 교차검증</a> ⑥의 xgboost가 0.511, <a href=\"ml-svm.html#s4\">SVM, 커널, AdaBoost</a> ④의 균형 SVM이 0.589예요.",
    "⚠️ test 20건은 최종 평가(<a href=\"ml-metrics-clustering.html#s6\">평가지표, 특성 설계, 군집</a> ⑥)에서 한 번만 쓰는 몫이라 이 쪽에서는 쓰지 않아요. 이 결과를 보고 test로 다시 채점하면 test로 모델을 고르는 셈이에요."
   ]
  },
  "f_lda": {
   "title": "train 60건의 LDA 판별 점수",
   "images": [
    [
     "img/ml/lda_projection.png",
     ""
    ]
   ],
   "notes": [
    "LDA가 찾은 방향으로 6열을 한 줄 위에 내렸어요. 이 방향은 \"두 평균 차이 ÷ 각 무리의 퍼짐\"이 가장 커지는 방향이에요.",
    "실패(분홍)가 오른쪽에 몰려 있긴 하지만 성공과 넓게 겹쳐요. 겹친 부분은 어떤 경계로도 가를 수 없어서, 이 데이터에서는 어떤 선형 모델도 비슷한 한계에 부딪혀요."
   ],
   "chart": true
  },
  "f_qda": {
   "title": "숫자 두 열로 본 LDA와 QDA의 경계",
   "images": [
    [
     "img/ml/lda_vs_qda.png",
     ""
    ]
   ],
   "notes": [
    "LDA는 두 무리가 같은 모양으로 퍼져 있다고 가정해서 경계가 곧은 직선이에요.",
    "QDA는 실패 무리와 성공 무리의 퍼짐 모양을 따로 배워서, 경계가 휘어요. 대신 배울 값이 많아서 데이터가 적으면 엉뚱하게 휘기 쉬워요."
   ],
   "chart": true
  },
  "f_pca": {
   "title": "PCA: 주성분마다 담은 분산과, 처음 두 주성분 위의 train",
   "images": [
    [
     "img/ml/pca_variance_scatter.png",
     ""
    ]
   ],
   "notes": [
    "왼쪽 막대가 주성분마다 담은 분산 비율, 선이 누적이에요. 3개에서 70%를 넘어요. 7, 8번째는 0이에요.",
    "오른쪽은 8열을 주성분 두 개로 줄여 평면에 그린 거예요. 두 개가 원래 분산의 62%를 담아요. 실패와 성공이 섞여 있는데, PCA는 정답을 보지 않고 \"가장 많이 퍼진 방향\"만 찾기 때문이에요. 정답을 보고 \"가장 잘 갈리는 방향\"을 찾는 건 ②의 LDA예요."
   ],
   "chart": true
  }
 },
 "flow": [
  [
   1,
   "준비",
   "60 / 20으로 나누기",
   "drop=first"
  ],
  [
   2,
   "LDA",
   "분포 가정, 베이즈",
   "한 줄로 사영"
  ],
  [
   3,
   "QDA",
   "종류마다 다른 모양",
   "곡선 경계"
  ],
  [
   4,
   "PCA",
   "정답 없이 열 줄이기",
   "분산 비율"
  ],
  [
   5,
   "비교",
   "같은 교차검증",
   "PCA가 덜 흔들려요"
  ]
 ],
 "env": "Python 3.13.16, scikit-learn 1.8.0, pandas 2.2.3"
};
