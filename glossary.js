// 자동 생성 파일 — 직접 고치지 말고 terms/*.json 을 고친 뒤 build_glossary.py 를 실행하세요.
window.GLOSSARY = [
 {
  "term": "머신러닝",
  "aliases": [
   "Machine Learning"
  ],
  "full": "Machine Learning (기계학습)",
  "short": "사람이 규칙을 직접 짜는 대신, 데이터(입력과 정답)를 보여 주고 컴퓨터가 규칙을 스스로 찾게 하는 방법. 그렇게 학습된 결과물을 '모델'이라고 불러요.",
  "analogy": "공식을 외워 주는 대신 예제 문제와 정답을 잔뜩 풀게 해서 요령을 익히게 하는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "회귀",
  "aliases": [
   "Regression"
  ],
  "full": "Regression (회귀)",
  "short": "정답이 연속적인 숫자인 예측 문제. 예: 이 요청은 몇 ms 걸릴까? 지표는 MAE·RMSE처럼 '얼마나 빗나갔나'를 재요.",
  "analogy": "\"내일 기온은 몇 도?\"처럼 숫자로 답하는 질문.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": [
   6
  ]
 },
 {
  "term": "분류",
  "aliases": [
   "Classification"
  ],
  "full": "Classification (분류)",
  "short": "정답이 정해진 종류(클래스) 중 하나인 예측 문제. 예: 이 요청은 실패(1)할까 성공(0)할까? 지표는 F1처럼 '맞혔나·어떤 오류인가'를 세요.",
  "analogy": "\"내일 비가 올까, 안 올까?\"처럼 보기 중에서 고르는 질문.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": [
   6
  ]
 },
 {
  "term": "특성",
  "aliases": [
   "Feature",
   "features",
   "feature"
  ],
  "full": "Feature (특성, 입력 열)",
  "short": "모델에 넣는 입력 정보 한 가지. 표에서 열 하나가 특성 하나예요(예: 글자수, 허용 도구수). 행 = 사례, 열 = 특성.",
  "analogy": "집값을 맞힐 때 보는 '평수, 역까지 거리, 층수' 같은 항목들.",
  "first": 6,
  "days": [
   6,
   9
  ],
  "keyDays": [
   6
  ]
 },
 {
  "term": "입력 X",
  "aliases": [],
  "full": "Input X (입력 특성 표)",
  "short": "모델이 보고 판단하는 특성들의 표(2차원: 행 × 열). 예측 시점에 실제로 알 수 있는 값만 넣어야 해요.",
  "analogy": "시험 문제지.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "정답 y",
  "aliases": [],
  "full": "Target y (정답, 타깃)",
  "short": "모델이 맞혀야 하는 값. 회귀에선 숫자(elapsed_ms), 분류에선 클래스(failed: 0/1).",
  "analogy": "문제지에 딸린 정답.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "라벨",
  "aliases": [
   "Label",
   "정답 라벨"
  ],
  "full": "Label (정답 라벨)",
  "short": "사람이 미리 붙여 둔 정답 값. 분류에서는 각 사례가 어느 클래스인지(예: 0=성공, 1=실패)를 뜻해요.",
  "analogy": "문제집 뒤의 정답지.",
  "first": 6,
  "days": [
   6,
   15
  ],
  "keyDays": []
 },
 {
  "term": "클래스",
  "aliases": [
   "classes_"
  ],
  "full": "Class (클래스, 범주 정답)",
  "short": "분류 문제에서 고를 수 있는 정답의 종류. 예시에선 0(성공)과 1(실패) 두 클래스예요. classes_는 모델이 기억한 클래스 순서.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "fit",
  "aliases": [
   ".fit()"
  ],
  "full": "fit (학습)",
  "short": "데이터를 보고 모델(또는 전처리)이 필요한 값을 배우는 단계. 예: 선형회귀는 계수·절편을, 스케일러는 평균·표준편차를 배워요. train으로만 해야 해요.",
  "analogy": "문제집을 풀며 공부하는 시간.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "predict",
  "aliases": [
   ".predict()"
  ],
  "full": "predict (예측)",
  "short": "fit으로 배운 규칙을 새 입력에 적용해 답을 내는 단계. 예측할 때는 다시 학습하지 않아요.",
  "analogy": "공부한 걸로 새 시험 문제를 푸는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "train/valid/test",
  "aliases": [
   "train 60",
   "valid 20",
   "test 20"
  ],
  "full": "Train / Validation / Test split (학습·검증·시험 분할)",
  "short": "데이터를 역할별로 나눈 것. train은 학습, valid는 후보 비교·선택, test는 끝까지 보관했다가 마지막에 한 번만 확인. 역할을 섞으면 점수가 실제보다 좋아 보여요.",
  "analogy": "교과서로 공부(train) → 모의고사로 공부법 고르기(valid) → 수능은 딱 한 번(test).",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": [
   6
  ]
 },
 {
  "term": "기준선",
  "aliases": [
   "baseline",
   "DummyRegressor",
   "DummyClassifier"
  ],
  "full": "Baseline (기준선 모델)",
  "short": "아무것도 배우지 않은 가장 단순한 예측(예: train 평균만 예측, 가장 많은 클래스만 예측). 새 모델은 최소한 이것보다 나아야 의미가 있어요.",
  "analogy": "공부 안 하고 전부 3번으로 찍었을 때의 점수.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "선형회귀",
  "aliases": [
   "LinearRegression",
   "Linear Regression"
  ],
  "full": "Linear Regression (선형회귀)",
  "short": "입력의 가중합 ŷ = w₁x₁ + … + b로 숫자를 예측하는 모델. 잔차제곱합이 가장 작아지는 w와 b를 찾아요.",
  "analogy": "흩어진 점들 사이로 가장 잘 맞는 직선 하나를 긋는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "가중합",
  "aliases": [
   "Weighted sum"
  ],
  "full": "Weighted sum (가중합)",
  "short": "각 입력에 가중치(계수)를 곱해 모두 더한 값. w₁x₁ + w₂x₂ + … + b.",
  "analogy": "과목마다 반영 비율을 곱해 합친 내신 점수.",
  "first": 6,
  "days": [
   6,
   11
  ],
  "keyDays": []
 },
 {
  "term": "계수",
  "aliases": [
   "coef_"
  ],
  "full": "Coefficient (계수, 기울기 w)",
  "short": "입력이 1 늘 때 예측이 얼마나 변하는지를 나타내는 학습된 숫자. 다른 입력을 고정했을 때의 변화일 뿐, 원인·결과의 증명은 아니에요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "절편",
  "aliases": [
   "intercept_"
  ],
  "full": "Intercept (절편 b)",
  "short": "모든 입력이 0일 때의 예측값. 직선이 세로축과 만나는 높이예요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "잔차",
  "aliases": [],
  "full": "Residual (잔차)",
  "short": "실제값 − 예측값. 점과 직선 사이의 세로 거리. 양수면 실제가 예측보다 크다는 뜻.",
  "analogy": "과녁 중심에서 화살이 빗나간 거리.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "잔차제곱합",
  "aliases": [],
  "full": "Sum of Squared Residuals (잔차제곱합)",
  "short": "잔차를 각각 제곱해서 모두 더한 값. +와 −가 서로 지워지지 않고, 크게 빗나간 점일수록 훨씬 큰 벌점을 받아요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "외삽",
  "aliases": [
   "Extrapolation"
  ],
  "full": "Extrapolation (외삽)",
  "short": "학습 데이터 범위 밖의 값을 예측하는 것. 직선이 범위 밖에서도 그대로 이어진다는 보장이 없어 믿기 어려워요.",
  "analogy": "키가 매년 5cm 컸다고 40살에 2m 넘을 거라 예상하는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "MAE",
  "aliases": [
   "mean_absolute_error",
   "Mean Absolute Error"
  ],
  "full": "Mean Absolute Error (평균 절대 오차)",
  "short": "|실제 − 예측|의 평균. 정답과 같은 단위(예: ms)이고 작을수록 좋아요.",
  "analogy": "매번 몇 분씩 늦었는지 평균 낸 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "MSE",
  "aliases": [
   "Mean Squared Error",
   "MSELoss",
   "nn.MSELoss",
   "평균제곱오차"
  ],
  "full": "Mean Squared Error (평균 제곱 오차)",
  "short": "(실제 − 예측)²의 평균. 큰 오차에 더 큰 벌점을 주지만 단위가 제곱(ms²)이 돼요.",
  "analogy": "",
  "first": 6,
  "days": [
   6,
   12
  ],
  "keyDays": []
 },
 {
  "term": "RMSE",
  "aliases": [
   "root_mean_squared_error",
   "Root Mean Squared Error"
  ],
  "full": "Root Mean Squared Error (평균 제곱근 오차)",
  "short": "MSE에 제곱근을 씌운 값. 정답과 같은 단위로 돌아오면서 큰 오차에 민감한 성질은 남아요. 예시 회귀의 주 지표.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "R²",
  "aliases": [
   "r2_score",
   "결정계수"
  ],
  "full": "Coefficient of determination (결정계수)",
  "short": "1 − 잔차제곱합 ÷ 전체제곱합. 평가 자료 y의 평균만 찍는 것보다 얼마나 나은지. 최대 1, 평균보다 못하면 음수도 나와요. 오류 비율이 아니에요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "로지스틱회귀",
  "aliases": [
   "LogisticRegression",
   "Logistic Regression"
  ],
  "full": "Logistic Regression (로지스틱회귀)",
  "short": "이름은 회귀지만 분류 모델. 선형 점수 z를 시그모이드로 0~1 확률로 바꾸고, 임계값과 비교해 클래스를 정해요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "시그모이드",
  "aliases": [
   "Sigmoid"
  ],
  "full": "Sigmoid function (시그모이드 함수)",
  "short": "어떤 숫자 z든 0~1 사이로 눌러 담는 함수. p = 1 / (1 + e⁻ᶻ). z=0이면 0.5.",
  "analogy": "아무리 세게 눌러도 0~1 눈금 안에만 머무는 용수철 저울.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "predict_proba",
  "aliases": [],
  "full": "predict_proba (클래스별 확률 예측)",
  "short": "각 클래스일 확률을 돌려주는 함수. 열 순서는 classes_를 따라요. predict는 이 확률을 임계값에서 잘라 0/1로 바꾼 결과예요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "임계값",
  "aliases": [
   "threshold",
   "Threshold",
   "이진화",
   "Thresholding"
  ],
  "full": "Threshold (판단 기준값)",
  "short": "확률이 이 값 이상(또는 초과)이면 양성(실패)이라고 부르는 선. 낮추면 놓침(FN)은 줄고 헛경고(FP)는 늘어요. valid에서만 정해요.",
  "analogy": "화재경보기의 감도 설정 — 예민하게 하면 토스트 연기에도 울려요.",
  "first": 6,
  "days": [
   6,
   12,
   13
  ],
  "keyDays": [
   13
  ]
 },
 {
  "term": "로그 손실",
  "aliases": [
   "logloss",
   "Log loss"
  ],
  "full": "Log loss (로그 손실)",
  "short": "분류 모델이 학습할 때 줄이는 값. 정답에 낮은 확률을 줄수록(틀린 쪽에 자신만만할수록) 벌점이 폭발적으로 커져요. 평가 지표(F1)와는 별개예요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "규제",
  "aliases": [
   "Regularization",
   "regularization",
   "REGULARIZATION"
  ],
  "full": "Regularization (규제)",
  "short": "계수가 지나치게 커지지 않게 벌점을 줘서 학습을 제어하는 것. 로지스틱회귀에선 C로 조절하며, C가 작을수록 규제가 세요. 스케일링과는 다른 개념.",
  "analogy": "답안을 너무 길고 복잡하게 쓰면 감점하는 규칙.",
  "first": 6,
  "days": [
   6,
   10
  ],
  "keyDays": [
   10
  ]
 },
 {
  "term": "수렴",
  "aliases": [
   "max_iter"
  ],
  "full": "Convergence (수렴)",
  "short": "학습이 반복하며 더 나아지지 않는 안정된 답에 도달하는 것. max_iter(반복 상한)가 너무 작으면 도달 전에 멈춰 수렴 경고가 나요.",
  "analogy": "",
  "first": 6,
  "days": [
   6,
   10
  ],
  "keyDays": []
 },
 {
  "term": "양성",
  "aliases": [
   "양성 클래스",
   "Positive"
  ],
  "full": "Positive class (양성 클래스)",
  "short": "찾고 싶은 쪽으로 정한 클래스. 예시에선 실패(1)가 양성이에요. Precision·Recall·F1은 양성을 기준으로 계산돼요.",
  "analogy": "건강검진에서 '양성'이 '찾던 그 병이 있다'는 뜻인 것처럼.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "혼동행렬",
  "aliases": [
   "confusion_matrix",
   "Confusion Matrix",
   "혼동 행렬"
  ],
  "full": "Confusion Matrix (혼동행렬)",
  "short": "실제(행) × 예측(열)으로 맞힘·틀림을 네 칸(TN, FP, FN, TP)에 세어 둔 표. 어떤 종류의 오류인지 나눠 볼 수 있어요.",
  "analogy": "\"맞힌 것 / 괜히 경고한 것 / 놓친 것\"을 칸별로 정리한 성적표.",
  "first": 6,
  "days": [
   6,
   11,
   14
  ],
  "keyDays": [
   6,
   14
  ]
 },
 {
  "term": "TP",
  "aliases": [
   "True Positive"
  ],
  "full": "True Positive (맞춘 양성)",
  "short": "실제 양성을 양성이라고 맞힌 경우(예: 실제 실패를 실패로 예측). 객체탐지에서는 정답 박스와 짝지어진 예측을 뜻해요.",
  "analogy": "",
  "first": 6,
  "days": [
   6,
   15
  ],
  "keyDays": []
 },
 {
  "term": "TN",
  "aliases": [
   "True Negative"
  ],
  "full": "True Negative (맞춘 음성)",
  "short": "실제 음성을 음성이라고 맞힌 경우(예: 실제 성공을 성공으로 예측). F1에는 들어가지 않아요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "FP",
  "aliases": [
   "False Positive",
   "오탐"
  ],
  "full": "False Positive (헛경고·오탐)",
  "short": "실제는 음성인데 양성이라고 한 경우(괜한 경고). 객체탐지에서는 정답과 짝이 없는 예측.",
  "analogy": "화재경보기가 토스트 연기에 울리는 것.",
  "first": 6,
  "days": [
   6,
   15
  ],
  "keyDays": []
 },
 {
  "term": "FN",
  "aliases": [
   "False Negative"
  ],
  "full": "False Negative (놓침)",
  "short": "실제는 양성인데 음성이라고 한 경우. 찾아야 할 것을 못 찾음.",
  "analogy": "진짜 불이 났는데 경보기가 안 울린 것.",
  "first": 6,
  "days": [
   6,
   15
  ],
  "keyDays": []
 },
 {
  "term": "Accuracy",
  "aliases": [
   "정확도",
   "accuracy_score",
   "accuracy"
  ],
  "full": "Accuracy (정확도)",
  "short": "전체 중 맞힌 비율. (TP + TN) ÷ 전체. 한쪽 클래스가 많으면 그쪽만 찍어도 높게 나와 속기 쉬워요.",
  "analogy": "",
  "first": 6,
  "days": [
   6,
   9
  ],
  "keyDays": []
 },
 {
  "term": "Precision",
  "aliases": [
   "정밀도",
   "precision_score"
  ],
  "full": "Precision (정밀도)",
  "short": "양성이라고 한 것 중 진짜 양성인 비율. TP ÷ (TP + FP). 헛경고가 늘면 낮아져요.",
  "analogy": "\"네가 가리킨 것 중 몇 개가 맞았어?\"",
  "first": 6,
  "days": [
   6,
   8,
   14,
   15
  ],
  "keyDays": [
   8
  ]
 },
 {
  "term": "Recall",
  "aliases": [
   "재현율",
   "recall_score"
  ],
  "full": "Recall (재현율)",
  "short": "실제 양성 중 모델이 찾아낸 비율. TP ÷ (TP + FN). 놓침이 늘면 낮아져요.",
  "analogy": "\"있는 것 중에 몇 개나 찾아냈어?\"",
  "first": 6,
  "days": [
   6,
   8,
   14,
   15
  ],
  "keyDays": [
   8
  ]
 },
 {
  "term": "F1",
  "aliases": [
   "F1 score",
   "f1_score",
   "F1-score"
  ],
  "full": "F1 score",
  "short": "Precision과 Recall의 조화평균. 2TP ÷ (2TP + FP + FN). 둘 중 하나라도 낮으면 같이 낮아지고 TN은 반영하지 않아요. 예시 분류의 주 지표.",
  "analogy": "",
  "first": 6,
  "days": [
   6,
   8,
   10,
   14
  ],
  "keyDays": [
   6,
   8
  ]
 },
 {
  "term": "zero_division",
  "aliases": [],
  "full": "zero_division (0으로 나누기 처리)",
  "short": "양성 예측이 0건이라 Precision 분모가 0일 때 어떤 값으로 기록할지 정하는 인자. 0으로 두면 경고 없이 0을 기록해요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "KNN",
  "aliases": [
   "K-최근접 이웃",
   "K-Nearest Neighbors",
   "KNeighborsClassifier",
   "KNeighborsRegressor"
  ],
  "full": "K-Nearest Neighbors (K-최근접 이웃)",
  "short": "새 입력과 가장 가까운 학습 사례 K개를 찾아, 분류면 다수결 투표·회귀면 평균으로 예측하는 모델. fit은 사례를 기억만 하고 일은 predict 때 해요.",
  "analogy": "이사 온 동네가 어떤 곳인지 가장 가까운 이웃 몇 집에 물어보는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": [
   6
  ]
 },
 {
  "term": "n_neighbors",
  "aliases": [],
  "full": "n_neighbors (K, 참고할 이웃 수)",
  "short": "KNN이 투표·평균에 쓸 이웃 수. 작으면 잡음에 휘둘리고, 크면 소수 클래스의 패턴을 놓칠 수 있어요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "유클리드 거리",
  "aliases": [
   "유클리드",
   "L2 Distance",
   "L2 거리",
   "유클리드 거리",
   "Euclidean distance",
   "<->",
   "vector_l2_ops"
  ],
  "full": "Euclidean distance (직선 거리)",
  "short": "두 점 사이의 직선 거리. 각 특성 차이를 제곱해 더한 뒤 제곱근. KNN의 기본 거리(p=2)이고, pgvector에서는 <-> 연산자예요. 길이를 1로 맞춘 벡터끼리면 코사인 유사도와 순위가 같아요.",
  "analogy": "지도 위에서 자로 잰 거리.",
  "first": 6,
  "days": [
   6,
   23
  ],
  "keyDays": []
 },
 {
  "term": "맨해튼 거리",
  "aliases": [
   "맨해튼"
  ],
  "full": "Manhattan distance (가로+세로 거리)",
  "short": "각 특성 차이의 절댓값을 그냥 더한 거리(p=1).",
  "analogy": "바둑판 같은 도심에서 블록을 따라 걸은 거리.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "스케일링",
  "aliases": [
   "Scaling",
   "스케일러"
  ],
  "full": "Feature Scaling (특성 스케일링)",
  "short": "단위가 다른 특성들의 눈금을 비슷하게 맞추는 전처리. 거리로 판단하는 KNN에선 단위가 큰 특성이 거리를 독차지하지 못하게 해 줘요. 점수 상승을 보장하진 않아요.",
  "analogy": "cm와 km가 섞인 지도를 같은 축척으로 맞추는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": [
   6
  ]
 },
 {
  "term": "표준화",
  "aliases": [
   "StandardScaler",
   "Standardization"
  ],
  "full": "Standardization (표준화)",
  "short": "각 특성에서 train 평균을 빼고 train 표준편차로 나누는 변환. 결과는 평균 0·표준편차 1 근처. 정규분포로 바꿔 주는 건 아니에요.",
  "analogy": "반마다 난이도가 다른 시험 점수를 '평균보다 몇 칸 위인가'로 바꿔 비교하는 것.",
  "first": 6,
  "days": [
   6,
   34
  ],
  "keyDays": []
 },
 {
  "term": "최소–최대 스케일링",
  "aliases": [
   "MinMaxScaler",
   "MinMax"
  ],
  "full": "Min-Max Scaling",
  "short": "train의 최솟값·최댓값으로 (x − 최소) ÷ (최대 − 최소)를 계산해 0~1로 맞추는 변환. train 범위 밖의 새 값은 0~1을 벗어날 수 있어요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "벡터 정규화",
  "aliases": [
   "Normalizer"
  ],
  "full": "Vector normalization (행 단위 정규화)",
  "short": "각 행(사례)의 벡터 길이를 1로 맞추는 변환. 열 단위인 표준화·MinMax와 방향이 달라요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "표준편차",
  "aliases": [
   "Standard deviation"
  ],
  "full": "Standard deviation (표준편차)",
  "short": "값들이 평균에서 평균적으로 얼마나 퍼져 있는지 나타내는 숫자. 클수록 들쭉날쭉.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "전처리",
  "aliases": [
   "Preprocessing"
  ],
  "full": "Preprocessing (전처리)",
  "short": "모델에 넣기 전에 데이터를 다듬는 단계(결측 채우기, 스케일링, 원-핫 인코딩 등). 전처리가 배우는 값도 train에서만 배워야 해요.",
  "analogy": "요리 전에 재료를 씻고 손질하는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "결측",
  "aliases": [
   "결측값",
   "Missing value",
   "NaN",
   "Inf"
  ],
  "full": "Missing value (결측값)",
  "short": "데이터가 비어 있는 칸. 모델 대부분은 빈칸을 못 받아서 채우거나(대체) 처리해야 해요.",
  "analogy": "설문지에서 답을 안 적은 칸.",
  "first": 6,
  "days": [
   6,
   10
  ],
  "keyDays": []
 },
 {
  "term": "결측 대체",
  "aliases": [
   "SimpleImputer",
   "imputer"
  ],
  "full": "Imputation (결측 대체)",
  "short": "빈칸을 정한 규칙의 값으로 채우는 것. 수치는 train 중앙값, 범주는 train 최빈값으로 채웠어요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "중앙값",
  "aliases": [
   "median"
  ],
  "full": "Median (중앙값)",
  "short": "값을 크기순으로 줄 세웠을 때 가운데 값. 극단값에 덜 끌려가요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "최빈값",
  "aliases": [
   "most_frequent"
  ],
  "full": "Mode (최빈값)",
  "short": "가장 자주 나온 값. 평균을 낼 수 없는 범주형 결측을 채울 때 써요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "수치형",
  "aliases": [],
  "full": "Numerical feature (수치형 특성)",
  "short": "크기 비교와 계산이 되는 숫자 특성(예: 글자수, 허용 도구수).",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "범주형",
  "aliases": [],
  "full": "Categorical feature (범주형 특성)",
  "short": "종류를 나타내는 특성(예: task_type, priority). 숫자로 바로 계산할 수 없어 원-핫 인코딩 등으로 바꿔 넣어요.",
  "analogy": "혈액형, 지역명처럼 '어느 쪽인가'를 나타내는 값.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "원-핫 인코딩",
  "aliases": [
   "One-hot",
   "OneHotEncoder",
   "원핫"
  ],
  "full": "One-hot encoding (원-핫 인코딩)",
  "short": "범주 하나를 '그 범주면 1, 아니면 0'인 열 여러 개로 펼치는 변환. 이렇게 생긴 열을 더미 열이라고도 해요.",
  "analogy": "\"빨강/파랑/초록\" 대신 체크박스 3개 중 하나에만 ✔ 표시하는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "handle_unknown",
  "aliases": [],
  "full": "handle_unknown=\"ignore\"",
  "short": "train에 없던 새 범주가 들어왔을 때 오류 대신 그 범주 블록을 모두 0으로 처리하게 하는 OneHotEncoder 설정.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "Pipeline",
  "aliases": [
   "파이프라인"
  ],
  "full": "Pipeline (전처리 + 모델 묶음)",
  "short": "전처리 단계와 모델을 한 줄로 묶은 객체. fit(train)하면 전처리·모델을 train으로만 배우고, predict(valid)하면 배운 규칙으로 transform → predict만 해서 누수를 막아 줘요.",
  "analogy": "재료 손질부터 조리까지 정해진 순서대로 도는 주방 컨베이어 벨트.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": [
   6
  ]
 },
 {
  "term": "ColumnTransformer",
  "aliases": [],
  "full": "ColumnTransformer (열별 변환기)",
  "short": "열 묶음마다 다른 전처리를 적용하고 결과를 합쳐 주는 도구. 수치 열은 중앙값·스케일링, 범주 열은 최빈값·원-핫으로.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "transform",
  "aliases": [
   "fit_transform",
   "transforms",
   "transforms.Compose",
   "Transforms"
  ],
  "full": "transform / fit_transform",
  "short": "transform은 이미 배운 규칙(평균·중앙값 등)으로 데이터를 바꾸기만 하는 것. fit_transform은 배우기와 바꾸기를 한 번에(train에만).",
  "analogy": "",
  "first": 6,
  "days": [
   6,
   11
  ],
  "keyDays": []
 },
 {
  "term": "누수",
  "aliases": [
   "Data leakage",
   "leakage",
   "데이터 누수",
   "Leakage"
  ],
  "full": "Data Leakage (데이터 누수)",
  "short": "검증·테스트용 정보나 예측 시점에 알 수 없는 값(예: 실행 후에야 생기는 elapsed_ms)이 학습에 섞여 들어가 점수가 실제보다 좋게 나오는 문제.",
  "analogy": "시험 문제를 미리 보고 공부한 것.",
  "first": 6,
  "days": [
   6,
   12,
   14,
   15
  ],
  "keyDays": []
 },
 {
  "term": "하이퍼파라미터",
  "aliases": [
   "Hyperparameter",
   "hyperparameter"
  ],
  "full": "Hyperparameter (하이퍼파라미터)",
  "short": "학습 전에 사람이 정하는 설정값(예: K, weights, C, max_depth). train으로 자동 결정되는 계수와 달리 후보를 정해 valid·교차검증으로 비교해 골라요.",
  "analogy": "요리 레시피의 '불 세기·조리 시간' 설정.",
  "first": 6,
  "days": [
   6,
   10
  ],
  "keyDays": []
 },
 {
  "term": "학습 파라미터",
  "aliases": [],
  "full": "Learned parameter (학습 파라미터)",
  "short": "fit하면서 train 데이터로 자동으로 정해지는 값(예: 선형·로지스틱회귀의 계수와 절편).",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "과적합",
  "aliases": [
   "Overfitting",
   "오버피팅",
   "overfitting"
  ],
  "full": "Overfitting (과적합)",
  "short": "학습 자료의 우연한 잡음까지 외워서 train 점수만 높고 새 자료(valid) 점수는 낮은 상태. 두 점수 격차가 핵심 신호예요.",
  "analogy": "기출문제 답만 통째로 외워서 새 문제는 못 푸는 학생.",
  "first": 6,
  "days": [
   6,
   7,
   10
  ],
  "keyDays": [
   6,
   10
  ]
 },
 {
  "term": "과소적합",
  "aliases": [
   "Underfitting",
   "underfitting"
  ],
  "full": "Underfitting (과소적합)",
  "short": "모델이 너무 단순하거나 제약이 세서 필요한 규칙도 못 배운 상태. train과 valid 점수가 둘 다 낮아요.",
  "analogy": "공부를 너무 대충 해서 쉬운 문제도 틀리는 것.",
  "first": 6,
  "days": [
   6,
   10
  ],
  "keyDays": []
 },
 {
  "term": "일반화",
  "aliases": [
   "Generalization",
   "generalization"
  ],
  "full": "Generalization (일반화)",
  "short": "학습에 쓰지 않은 새 자료에서도 잘 맞히는 능력. 모델 평가의 진짜 목표예요.",
  "analogy": "처음 보는 응용문제도 풀어내는 실력.",
  "first": 6,
  "days": [
   6,
   10
  ],
  "keyDays": []
 },
 {
  "term": "선택 편향",
  "aliases": [
   "Selection bias"
  ],
  "full": "Selection bias (선택 편향)",
  "short": "같은 평가 자료를 여러 번 보며 가장 좋게 나온 후보를 고르면, 그 점수에 '운 좋게 맞은 몫'이 섞여 실제보다 낙관적이 되는 현상.",
  "analogy": "주사위를 여러 번 굴려 제일 잘 나온 판만 보고하는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "재현성",
  "aliases": [
   "Reproducibility"
  ],
  "full": "Reproducibility (재현성)",
  "short": "같은 데이터·코드·설정이면 언제 누가 돌려도 같은 결과가 나오는 성질. seed(난수 고정)뿐 아니라 데이터 버전·분할 ID·조건을 함께 기록해요.",
  "analogy": "레시피대로 하면 누가 만들어도 같은 맛이 나는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "joblib",
  "aliases": [
   "joblib.dump",
   "joblib.load"
  ],
  "full": "joblib (모델 저장·복원 도구)",
  "short": "학습한 Pipeline을 파일로 저장(dump)하고 다시 불러오는(load) 라이브러리. 불러오면 안의 코드가 실행될 수 있어 직접 만든 파일만 load해요.",
  "analogy": "게임 진행 상황을 세이브 파일로 저장했다가 불러오는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "scikit-learn",
  "aliases": [
   "sklearn"
  ],
  "full": "scikit-learn (파이썬 머신러닝 라이브러리)",
  "short": "모델·전처리·지표·Pipeline을 fit/predict 같은 같은 방식으로 제공하는 라이브러리. pip로는 scikit-learn, 코드에선 sklearn으로 불러요.",
  "analogy": "머신러닝 도구가 한데 모인 공구 상자.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "numpy",
  "aliases": [
   "NumPy"
  ],
  "full": "NumPy (숫자 배열 계산 라이브러리)",
  "short": "숫자 배열(np.array)을 빠르게 계산하는 파이썬 라이브러리.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "pandas",
  "aliases": [
   "DataFrame"
  ],
  "full": "pandas (표 데이터 라이브러리)",
  "short": "엑셀 같은 표(DataFrame)로 데이터를 읽고 다루는 파이썬 라이브러리.",
  "analogy": "파이썬 안의 엑셀.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "가상환경",
  "aliases": [
   ".venv",
   "venv"
  ],
  "full": "Virtual environment (가상환경, .venv)",
  "short": "프로젝트마다 따로 쓰는 파이썬과 패키지 묶음. 버전이 섞이지 않게 해 같은 코드가 같은 결과를 내도록 도와요.",
  "analogy": "프로젝트마다 따로 쓰는 전용 공구함.",
  "first": 6,
  "days": [
   6,
   9
  ],
  "keyDays": []
 },
 {
  "term": "합성 데이터",
  "aliases": [
   "Synthetic data"
  ],
  "full": "Synthetic data (합성 데이터)",
  "short": "실제 기록이 아니라 학습·시연용으로 만들어 낸 가짜 데이터. 여기서 나온 점수는 실서비스 성능의 근거가 아니에요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "최소제곱법",
  "aliases": [
   "Least Squares",
   "정규방정식",
   "Normal Equation"
  ],
  "full": "Least Squares (최소제곱법)",
  "short": "제곱 오차의 합이 가장 작아지는 가중치를 공식 하나로 바로 구하는 방법. LinearRegression이 쓰는 방법이에요. 열이 아주 많으면 계산이 무거워서 경사하강법을 써요.",
  "analogy": "그릇의 바닥을 더듬어 찾지 않고, 그릇 모양을 보고 바닥 위치를 바로 계산하는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "Ridge",
  "aliases": [
   "Ridge 회귀"
  ],
  "full": "Ridge Regression (L2 규제)",
  "short": "비용에 '가중치 제곱의 합 × alpha'를 벌점으로 더한 선형 회귀. 모든 가중치를 조금씩 0 쪽으로 줄이지만 정확히 0으로 만들지는 않아요.",
  "analogy": "모든 직원의 발언 시간을 똑같은 비율로 줄이는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "Lasso",
  "aliases": [
   "Lasso 회귀",
   "L1 규제",
   "L1 Regularization"
  ],
  "full": "Lasso Regression (L1 규제)",
  "short": "비용에 '가중치 절댓값의 합 × alpha'를 벌점으로 더한 선형 회귀. 덜 쓸모 있는 가중치부터 정확히 0으로 만들어서 열을 골라 주는 효과가 있어요.",
  "analogy": "회의에서 덜 중요한 사람부터 아예 빠지게 하는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "odds",
  "aliases": [
   "오즈",
   "Odds",
   "odds ratio",
   "오즈비"
  ],
  "full": "Odds (오즈)",
  "short": "확률 p를 p ÷ (1 − p)로 바꾼 값. 0.2면 0.25(1:4), 0.5면 1. 로지스틱 회귀의 점수는 log(odds)라서, 가중치 θ는 'odds가 e^θ배'로 읽어요.",
  "analogy": "\"이길 확률 20%\" 대신 \"1번 이길 때 4번 진다\"라고 말하는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "차원의 저주",
  "aliases": [
   "Curse of Dimensionality"
  ],
  "full": "Curse of Dimensionality (차원의 저주)",
  "short": "열(차원)이 많아질수록 데이터가 공간에 듬성듬성해지고, 모든 점이 서로 비슷하게 멀어지는 현상. 거리로 판단하는 KNN이 특히 약해져요.",
  "analogy": "운동장에서는 옆 사람이 가깝지만, 같은 인원을 거대한 빌딩 전체에 흩어 놓으면 모두가 서로 멀어지는 것.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "편향과 분산",
  "aliases": [
   "Bias-Variance",
   "편향-분산",
   "Variance"
  ],
  "full": "Bias-Variance Trade-off (편향과 분산)",
  "short": "처음 보는 데이터에서의 오차를 '평균적으로 비껴 있는 정도(편향)'와 'train이 바뀌면 흔들리는 정도(분산)'로 나눠 보는 생각. 단순한 모델은 편향이, 복잡한 모델은 분산이 커요.",
  "analogy": "늘 같은 곳을 빗맞히는 궁수(편향)와, 평균은 맞지만 여기저기 흩어지는 궁수(분산).",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "i.i.d.",
  "aliases": [
   "iid",
   "독립 동일 분포"
  ],
  "full": "independent and identically distributed",
  "short": "데이터가 어떤 정해진 분포에서 서로 상관없이, 같은 방식으로 뽑혔다는 가정. train과 test가 같은 분포에서 나와야 학습 이론의 보장이 성립해요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "진짜 오차",
  "aliases": [
   "일반화 오차",
   "Generalization Error",
   "Risk",
   "보이는 오차",
   "경험적 오차",
   "Empirical Error"
  ],
  "full": "Generalization Error (일반화 오차)",
  "short": "처음 보는 데이터 하나를 뽑았을 때 모델이 틀릴 확률. 실제로는 알 수 없고, 가진 m건에서 틀린 비율(보이는 오차, 경험적 오차)로 추정해요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "베이즈 오차",
  "aliases": [
   "Bayes Error",
   "베이즈 분류기",
   "Bayes Classifier"
  ],
  "full": "Bayes Error (베이즈 오차)",
  "short": "어떤 모델로도 넘을 수 없는 오차의 바닥. 같은 입력에서도 답이 갈리는 잡음 때문에 생겨요. 입력마다 더 흔한 답을 고르는 모델(베이즈 분류기)의 오차예요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "PAC 학습",
  "aliases": [
   "PAC",
   "PAC Learning",
   "Probably Approximately Correct",
   "애그노스틱 PAC"
  ],
  "full": "Probably Approximately Correct Learning",
  "short": "정한 ε, δ에 대해 데이터가 충분하면 1 − δ 이상의 확률로 진짜 오차가 ε 이하인 모델을 찾을 수 있다는 뜻. 분포가 어떤 모양이든 성립해야 해요.",
  "analogy": "\"거의 확실히(Probably), 거의 맞는(Approximately Correct)\" 모델을 보장하기.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "Hoeffding 부등식",
  "aliases": [
   "Hoeffding",
   "Hoeffding's inequality"
  ],
  "full": "Hoeffding's Inequality",
  "short": "m건으로 잰 평균이 진짜 평균에서 ε 이상 벗어날 확률이 2 exp(−2mε²) 이하라는 부등식. 그래서 오차 막대가 1 ÷ √m으로 줄어요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "VC 상한",
  "aliases": [
   "Sauer 보조정리",
   "Sauer's lemma",
   "산산조각",
   "shatter",
   "성장 함수",
   "Growth Function"
  ],
  "full": "VC Bound and Sauer's Lemma",
  "short": "모델 묶음이 n개 점에 붙일 수 있는 라벨 수(성장 함수)는 VC 차원이 d면 n의 d제곱 정도로만 늘어요(Sauer 보조정리). 모든 라벨을 다 붙일 수 있으면 그 점들을 산산조각 낸다고 해요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "Rademacher 복잡도",
  "aliases": [
   "Rademacher",
   "Rademacher Complexity"
  ],
  "full": "Rademacher Complexity",
  "short": "동전 던지기로 만든 가짜 라벨을 모델 묶음이 얼마나 잘 맞힐 수 있는지의 평균. 1에 가까우면 무엇이든 외울 수 있는 묶음이에요. 가진 데이터 위에서 바로 재는 복잡도예요.",
  "analogy": "아무 뜻 없는 답안지도 외워 버리는 능력.",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "근사 오차",
  "aliases": [
   "Approximation Error",
   "추정 오차",
   "Estimation Error"
  ],
  "full": "Approximation and Estimation Error",
  "short": "진짜 오차가 바닥(베이즈 오차)보다 높은 만큼은 두 조각이에요. 모델 묶음이 정답을 못 그려서 생기는 근사 오차와, 가진 데이터로 묶음 안의 가장 좋은 모델을 못 찾아서 생기는 추정 오차예요. 묶음을 키우면 앞은 줄고 뒤는 늘어요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "ERM",
  "aliases": [
   "경험적 위험 최소화",
   "Empirical Risk Minimization",
   "SRM",
   "구조적 위험 최소화",
   "Structural Risk Minimization"
  ],
  "full": "Empirical / Structural Risk Minimization",
  "short": "ERM은 가진 데이터에서 오차가 가장 작은 모델을 고르는 것. SRM은 모델 묶음을 작은 것부터 큰 것까지 쌓아 두고, 오차 + 복잡도 벌점이 가장 작은 것을 고르는 것이에요. 규제가 SRM을 연속으로 만든 꼴이에요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "오컴의 면도날",
  "aliases": [
   "Occam's Razor"
  ],
  "full": "Occam's Razor",
  "short": "설명력이 같으면 더 단순한 것을 고르라는 원칙. 학습 이론에서는 모델을 적는 데 드는 bit 수가 적을수록 같은 데이터로 더 믿을 만하다는 상한으로 나와요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "척도",
  "aliases": [
   "Scale",
   "명목척도",
   "서열척도",
   "등간척도",
   "비율척도"
  ],
  "full": "Measurement Scale (척도)",
  "short": "값을 잰 규칙. 이름만 다른 명목, 순서가 있는 서열, 간격이 같은 등간, 0이 진짜 없음인 비율 척도가 있고, 척도에 따라 쓸 수 있는 계산과 분석이 달라요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "모집단",
  "aliases": [
   "Population",
   "표본",
   "Sample",
   "모수",
   "통계량"
  ],
  "full": "Population and Sample",
  "short": "궁금한 전체가 모집단, 실제로 손에 쥔 일부가 표본이에요. 모집단의 값(모수)은 모르고, 표본에서 계산한 값(통계량)으로 짐작해요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "왜도",
  "aliases": [
   "Skewness",
   "첨도",
   "Kurtosis"
  ],
  "full": "Skewness and Kurtosis",
  "short": "왜도는 분포가 한쪽으로 치우친 정도(양수면 오른쪽 꼬리가 김), 첨도는 꼬리가 두꺼운 정도(정규분포를 0으로 두면 양수일수록 튀는 값이 잦음).",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "표준오차",
  "aliases": [
   "Standard Error",
   "SE"
  ],
  "full": "Standard Error",
  "short": "표본으로 계산한 값(예: 평균)이 표본마다 흔들리는 정도. 평균의 표준오차는 σ ÷ √n이라, 4배 모아야 반으로 줄어요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "중심극한정리",
  "aliases": [
   "Central Limit Theorem",
   "CLT"
  ],
  "full": "Central Limit Theorem",
  "short": "모집단이 어떤 모양이든, 표본이 충분히 크면 표본 평균의 분포가 정규분포에 가까워진다는 정리. 그래서 평균에 대한 검정과 신뢰구간을 널리 쓸 수 있어요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "가설 검정",
  "aliases": [
   "Hypothesis Test",
   "귀무가설",
   "대립가설",
   "유의수준",
   "p값",
   "p-value"
  ],
  "full": "Hypothesis Testing",
  "short": "\"차이가 없다\"(귀무가설)가 맞다면 지금만큼의 결과가 나올 확률(p값)을 구해, 미리 정한 유의수준(보통 0.05)보다 작으면 귀무가설을 기각하는 절차.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "1종 오류",
  "aliases": [
   "Type I Error",
   "2종 오류",
   "Type II Error",
   "검정력",
   "Power"
  ],
  "full": "Type I / II Error",
  "short": "차이가 없는데 있다고 하는 1종 오류(확률 α), 있는데 못 찾는 2종 오류(확률 β). 1 − β가 검정력이고, 표본이 클수록 커져요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "t검정",
  "aliases": [
   "t-test",
   "Welch",
   "대응 표본 t검정",
   "독립 표본 t검정",
   "Paired t-test"
  ],
  "full": "t-test",
  "short": "두 집단 평균의 차이를 그 차이의 표준오차로 나눈 t로 판단하는 검정. 분산이 다르면 Welch, 같은 대상을 두 번 쟀으면 대응 표본 t검정을 써요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "분산분석",
  "aliases": [
   "ANOVA",
   "F검정",
   "사후 분석",
   "Tukey"
  ],
  "full": "Analysis of Variance",
  "short": "셋 이상 집단의 평균이 다른지, 집단 사이 분산 ÷ 집단 안 분산(F)으로 판단하는 검정. 유의하면 Tukey 같은 사후 분석으로 어느 쌍이 다른지 봐요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "카이제곱 검정",
  "aliases": [
   "Chi-square test",
   "χ²",
   "교차분석"
  ],
  "full": "Chi-square Test",
  "short": "두 범주형 변수가 독립이라면 표의 각 칸에 기대되는 건수와 실제 건수를 비교하는 검정.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "상관계수",
  "aliases": [
   "Correlation",
   "Pearson",
   "Spearman",
   "공분산"
  ],
  "full": "Correlation Coefficient",
  "short": "두 값이 함께 움직이는 정도를 −1~1로 나타낸 값. Pearson은 곧은 관계, Spearman은 순위 관계를 봐요. 상관은 인과가 아니에요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "효과 크기",
  "aliases": [
   "Effect Size",
   "Cohen's d"
  ],
  "full": "Effect Size",
  "short": "차이가 얼마나 큰지 단위 없이 나타낸 값. Cohen의 d는 평균 차이 ÷ 표준편차예요. p값이 작아도 효과는 작을 수 있어서 같이 적어요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "다중공선성",
  "aliases": [
   "Multicollinearity",
   "VIF"
  ],
  "full": "Multicollinearity",
  "short": "회귀의 설명 변수끼리 서로를 잘 설명해서 계수가 불안정해지는 문제. VIF = 1 ÷ (1 − R²ⱼ)가 10(엄격하면 5)을 넘으면 의심해요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "조절 효과",
  "aliases": [
   "Moderation",
   "조절변수",
   "상호작용항",
   "Interaction",
   "평균 중심화",
   "Mean-centering"
  ],
  "full": "Moderation Effect",
  "short": "X가 Y에 주는 영향이 다른 변수 Z에 따라 달라지는 것. 회귀에 X × Z(상호작용항)를 넣어 확인하고, 평균 중심화로 다중공선성을 줄여요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "심슨의 역설",
  "aliases": [
   "Simpson's Paradox"
  ],
  "full": "Simpson's Paradox",
  "short": "집단별로 나눠 보면 한쪽이 늘 낫지만 합쳐 보면 반대가 되는 현상. 숨은 변수(누가 어떤 일을 맡았나)를 무시하고 합칠 때 생겨요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "다중 비교",
  "aliases": [
   "Multiple Comparisons",
   "Bonferroni",
   "p-hacking",
   "p-해킹"
  ],
  "full": "Multiple Comparisons",
  "short": "검정을 여러 번 하면 우연히 하나쯤 유의가 나올 확률이 커지는 문제. 기준을 검정 수로 나누거나(Bonferroni) 미리 정한 지표 하나로 판단해요.",
  "analogy": "",
  "first": 6,
  "days": [
   6
  ],
  "keyDays": []
 },
 {
  "term": "Decision Tree",
  "aliases": [
   "결정트리",
   "의사결정나무",
   "DecisionTreeClassifier",
   "DecisionTreeRegressor"
  ],
  "full": "Decision Tree (결정 트리)",
  "short": "\"글자수 ≤ 500?\" 같은 예/아니오 질문을 이어 가며 자료를 나누고, 마지막 잎에서 예측하는 모델. 질문은 학습 자료로 자동 선택돼요.",
  "analogy": "스무고개 — 질문을 하나씩 던지며 답을 좁혀 가는 것.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": [
   7
  ]
 },
 {
  "term": "루트",
  "aliases": [
   "루트 노드",
   "Root"
  ],
  "full": "Root node (루트 노드)",
  "short": "트리의 맨 위, 첫 번째 질문이 있는 곳.",
  "analogy": "스무고개의 첫 질문.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "내부 노드",
  "aliases": [],
  "full": "Internal node (내부 노드)",
  "short": "루트 다음에 이어지는 중간 질문들. 자료를 다시 둘로 나눠요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "잎",
  "aliases": [
   "leaf",
   "Leaf",
   "잎 노드"
  ],
  "full": "Leaf node (잎 노드)",
  "short": "더 이상 나누지 않는 트리의 끝. 분류는 그 잎에 떨어진 학습 행의 클래스 비율, 회귀는 y 평균으로 예측해요.",
  "analogy": "스무고개 끝에 나온 최종 답.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "Gini 불순도",
  "aliases": [
   "Gini",
   "지니 불순도"
  ],
  "full": "Gini impurity (지니 불순도)",
  "short": "한 노드에 클래스가 얼마나 섞였는지 재는 값. 1 − Σ(각 클래스 비율)². 0이면 한 클래스만(깨끗), 이진 분류에선 0.5가 가장 섞인 상태. 트리는 이 값을 가장 많이 줄이는 질문을 골라요.",
  "analogy": "바구니에 사과·배가 반반이면 지저분(0.5), 사과만 있으면 깨끗(0).",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": [
   7
  ]
 },
 {
  "term": "불순도",
  "aliases": [
   "Impurity"
  ],
  "full": "Impurity (불순도)",
  "short": "노드 안에 서로 다른 정답이 섞인 정도. 낮을수록 그 노드의 예측을 자신 있게 할 수 있어요. 시험 점수나 오차가 아니에요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "탐욕적 방법",
  "aliases": [
   "Greedy"
  ],
  "full": "Greedy method (탐욕적 방법)",
  "short": "전체 최적을 한 번에 찾지 않고, 매 단계에서 '지금 가장 좋아 보이는' 선택을 하고 넘어가는 방식. 빠르지만 나중에 더 좋은 길은 놓칠 수 있어요.",
  "analogy": "갈림길마다 당장 가까워 보이는 길만 고르는 등산.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "max_depth",
  "aliases": [],
  "full": "max_depth (최대 깊이)",
  "short": "트리가 질문을 최대 몇 단계까지 할 수 있는지. 작으면 과소적합, None(제한 없음)이면 잎이 깨끗해질 때까지 나눠 과적합 위험.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "min_samples_leaf",
  "aliases": [],
  "full": "min_samples_leaf (잎의 최소 행 수)",
  "short": "각 잎에 있어야 하는 최소 학습 행 수. 키우면 행 1~2개짜리 잎(잡음 분할)을 막아요. '잎 개수'가 아니에요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "min_samples_split",
  "aliases": [],
  "full": "min_samples_split (분할 최소 행 수)",
  "short": "노드를 더 나누려면 그 노드에 최소 몇 행이 있어야 하는지. '나눌지 말지' 조건이에요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "가지치기",
  "aliases": [
   "ccp_alpha",
   "Pruning"
  ],
  "full": "Cost-Complexity Pruning (비용-복잡도 가지치기)",
  "short": "다 키운 트리에서 불순도를 별로 못 줄이는 가지를 잘라 단순하게 만드는 것. ccp_alpha가 클수록 더 많이 잘려요.",
  "analogy": "웃자란 나뭇가지를 쳐서 모양을 다듬는 것.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "seed",
  "aliases": [
   "seed",
   "random_state",
   "manual_seed",
   "시드",
   "S0"
  ],
  "full": "random_state (난수 고정값)",
  "short": "무작위 과정(추출, 특성 후보, 분할 섞기 등)을 매번 같게 만드는 번호. 결과를 재현하려고 고정해요(예: 42).",
  "analogy": "카드를 섞는 방법을 정해 두어 매번 같은 순서가 나오게 하는 것.",
  "first": 7,
  "days": [
   7,
   9,
   13,
   18
  ],
  "keyDays": []
 },
 {
  "term": "앙상블",
  "aliases": [
   "Ensemble"
  ],
  "full": "Ensemble (앙상블)",
  "short": "여러 모델(여기선 트리 여러 개)의 예측을 묶어 하나의 답을 내는 방법. 대표 방식이 배깅(Random Forest)과 부스팅(XGBoost). 항상 점수가 오르는 건 아니에요.",
  "analogy": "한 사람 의견보다 여러 사람에게 물어 종합하는 것.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": [
   7
  ]
 },
 {
  "term": "Random Forest",
  "aliases": [
   "랜덤 포레스트",
   "RandomForestClassifier",
   "RandomForestRegressor"
  ],
  "full": "Random Forest (랜덤 포레스트)",
  "short": "트리마다 다른 표본(중복 허용 추출)과 분할마다 다른 특성 후보를 줘서 서로 다른 트리를 독립적으로 여러 개 만들고, 분류는 확률·회귀는 예측을 평균하는 앙상블.",
  "analogy": "서로 다른 자료를 본 전문가 100명의 의견을 평균하는 것.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": [
   7
  ]
 },
 {
  "term": "Bagging",
  "aliases": [
   "배깅"
  ],
  "full": "Bootstrap Aggregating (배깅)",
  "short": "중복 허용 추출로 만든 서로 다른 표본에서 모델을 각각 독립적으로 학습하고 결과를 평균하는 앙상블 방식. Random Forest가 대표.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "중복 허용 추출",
  "aliases": [
   "Bootstrap",
   "부트스트랩"
  ],
  "full": "Bootstrap sampling (중복 허용 추출)",
  "short": "자료에서 하나 뽑고 다시 넣고를 반복해 같은 크기의 표본을 만드는 방법. 어떤 행은 여러 번, 어떤 행은 한 번도 안 뽑혀서 트리마다 보는 자료가 달라져요.",
  "analogy": "제비뽑기 후 뽑은 제비를 다시 통에 넣고 또 뽑는 것.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "n_estimators",
  "aliases": [],
  "full": "n_estimators (트리 개수 / 보정 회차)",
  "short": "Random Forest에선 숲의 트리 수, XGBoost에선 보정 트리를 추가하는 회차. 깊이가 아니에요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "max_features",
  "aliases": [],
  "full": "max_features (분할마다 볼 특성 후보 수)",
  "short": "Random Forest가 분할할 때마다 무작위로 살펴볼 특성의 수·비율. 작을수록 트리끼리 더 달라지지만 각 트리는 약해져요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "estimators_",
  "aliases": [],
  "full": "estimators_ (학습된 개별 트리 목록)",
  "short": "Random Forest 안에 학습된 트리들을 담은 목록. n_estimators=100이면 100개.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "n_jobs",
  "aliases": [],
  "full": "n_jobs (병렬 작업 수)",
  "short": "계산에 쓸 CPU 작업 수. -1이면 전부. 비교 실험에선 재현성을 위해 1로 고정해요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "특성 중요도",
  "aliases": [
   "Feature importance",
   "feature_importances_"
  ],
  "full": "Feature importance (특성 중요도)",
  "short": "학습된 모델이 어떤 특성(열)에 얼마나 기댔는지 나타낸 값. '중요 = 원인'이 아니고, 영향의 방향(+/−)도 알려 주지 않아요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": [
   7
  ]
 },
 {
  "term": "MDI",
  "aliases": [
   "Mean Decrease in Impurity",
   "불순도 기반 중요도"
  ],
  "full": "Mean Decrease in Impurity (불순도 감소 기반 중요도)",
  "short": "각 분기에서 줄어든 불순도 × 그 분기가 다룬 자료 비중을 특성별로 더한 값(트리들 평균). 학습 자료 기준이고 합은 1. 값 종류가 많은 특성이 높게 나오기 쉬워요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "순열 중요도",
  "aliases": [
   "Permutation importance",
   "permutation_importance"
  ],
  "full": "Permutation importance (순열 중요도)",
  "short": "평가 자료에서 한 열의 값을 행끼리 뒤섞었을 때 점수가 얼마나 떨어지는지로 중요도를 재는 방법. 다시 학습하지 않으며 음수도 나올 수 있어요.",
  "analogy": "요리에서 소금만 몰래 다른 가루로 바꿔 보고 맛이 얼마나 망가지는지 보는 것.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "get_feature_names_out",
  "aliases": [],
  "full": "get_feature_names_out() (변환 후 열 이름)",
  "short": "전처리를 거친 뒤 실제 열 이름과 순서를 돌려주는 함수. 원-핫으로 열이 늘어나니 중요도가 어느 열 것인지 알려면 필요해요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "더미",
  "aliases": [
   "더미 열",
   "Dummy variable"
  ],
  "full": "Dummy variable (더미 열)",
  "short": "원-핫 인코딩으로 생긴 0/1 열. 범주 2열이 더미 6열로 펼쳐졌어요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "부스팅",
  "aliases": [
   "Boosting"
  ],
  "full": "Boosting (부스팅)",
  "short": "앞 모델이 틀린 부분을 다음 모델이 보정하도록 트리를 순서대로 추가하는 앙상블 방식. 기본 점수에 보정값을 조금씩 누적해요.",
  "analogy": "오답 노트를 보며 틀린 유형만 골라 다시 공부하기를 반복하는 것.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": [
   7
  ]
 },
 {
  "term": "XGBoost",
  "aliases": [
   "XGBClassifier",
   "XGBRegressor",
   "xgboost"
  ],
  "full": "eXtreme Gradient Boosting",
  "short": "손실을 줄이는 트리를 순서대로 추가하는 그래디언트 부스팅 구현. 트리 복잡도·잎 값에 규제를 걸어 과적합을 제어하고, sklearn처럼 fit/predict로 Pipeline에 연결돼요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": [
   7
  ]
 },
 {
  "term": "그래디언트 부스팅",
  "aliases": [
   "Gradient Boosting"
  ],
  "full": "Gradient Boosting (그래디언트 부스팅)",
  "short": "손실의 기울기(gradient) 정보를 따라 '지금 틀린 방향'을 다음 트리가 배우게 하는 부스팅. 제곱오차에선 그 방향이 곧 잔차예요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "학습률",
  "aliases": [
   "learning_rate",
   "Learning rate",
   "learning rate",
   "lr"
  ],
  "full": "Learning rate (학습률)",
  "short": "한 회차의 보정을 얼마나 반영할지 정하는 비율(예: 0.05). 작으면 조금씩 안정적으로 고치지만 회차가 더 필요해요.",
  "analogy": "운전대를 한 번에 확 꺾지 않고 조금씩 돌리는 정도.",
  "first": 7,
  "days": [
   7,
   9,
   10
  ],
  "keyDays": [
   9,
   10
  ]
 },
 {
  "term": "Hessian",
  "aliases": [
   "곡률"
  ],
  "full": "Hessian (손실의 곡률, 2차 미분)",
  "short": "손실이 얼마나 휘어 있는지 나타내는 값. XGBoost는 기울기와 함께 이걸로 보정값을 계산하고, min_child_weight는 자식 노드의 Hessian 합 하한이에요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "min_child_weight",
  "aliases": [],
  "full": "min_child_weight (자식 노드 최소 Hessian 합)",
  "short": "XGBoost에서 노드를 나눌 때 자식에 보정할 정보(Hessian 합)가 이만큼은 모여야 한다는 조건. 행 수(min_samples_leaf)와는 달라요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "subsample",
  "aliases": [
   "colsample_bytree"
  ],
  "full": "subsample / colsample_bytree (행·특성 부분 표본 비율)",
  "short": "XGBoost가 회차마다 쓸 행의 비율 / 트리마다 쓸 특성의 비율. 낮추면 다양성↑·과적합↓, 너무 낮으면 정보 부족.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "L2 규제",
  "aliases": [
   "reg_lambda",
   "L2 Regularization",
   "L2"
  ],
  "full": "L2 regularization (L2 규제)",
  "short": "값의 제곱에 벌점을 줘 크게 튀지 않게 하는 규제. XGBoost의 reg_lambda는 잎 값에 걸어 한 번의 보정을 보수적으로 만들어요.",
  "analogy": "",
  "first": 7,
  "days": [
   7,
   10
  ],
  "keyDays": []
 },
 {
  "term": "objective",
  "aliases": [
   "binary:logistic",
   "reg:squarederror"
  ],
  "full": "objective (학습 목표 손실)",
  "short": "XGBoost가 학습하며 줄일 손실의 종류. 이진분류는 binary:logistic, 회귀는 reg:squarederror. 문제 유형에 맞춰야 해요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "eval_metric",
  "aliases": [],
  "full": "eval_metric (학습 진단 지표)",
  "short": "학습 중 진행을 확인하는 지표(logloss, rmse). 모델 선택 지표(F1)와는 별개예요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "hist",
  "aliases": [
   "tree_method"
  ],
  "full": "tree_method=\"hist\" (히스토그램 방식)",
  "short": "값을 구간으로 묶어 분할 기준을 빠르게 찾는 XGBoost 트리 생성 방식. CPU에서 돌아가요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "GPU",
  "aliases": [],
  "full": "Graphics Processing Unit (그래픽 처리 장치)",
  "short": "대량 계산을 병렬로 빠르게 하는 장치. CUDA는 NVIDIA GPU를 쓰기 위한 도구. 트리 · XGBoost 예시는 CPU만으로 충분해요.",
  "analogy": "",
  "first": 7,
  "days": [
   7,
   9
  ],
  "keyDays": [
   9
  ]
 },
 {
  "term": "조기 종료",
  "aliases": [
   "early stopping",
   "early_stopping_rounds",
   "Early Stopping"
  ],
  "full": "Early stopping (조기 종료)",
  "short": "따로 떼어 둔 stop 자료의 손실이 정한 회차(예: 15회) 동안 나아지지 않으면 학습을 멈추는 방법. 잡음까지 배우기 전에 멈춰 과적합을 줄여요.",
  "analogy": "모의고사 점수가 더 안 오르면 벼락치기를 멈추는 것.",
  "first": 7,
  "days": [
   7,
   10
  ],
  "keyDays": [
   10
  ]
 },
 {
  "term": "교차검증",
  "aliases": [
   "Cross-validation",
   "CV",
   "cross_validate"
  ],
  "full": "Cross-validation (교차검증)",
  "short": "train을 여러 조각(fold)으로 나눠, 돌아가며 한 조각으로 평가하고 나머지로 학습하는 방법. 한 번의 분할 운에 덜 흔들리고, 점수 평균과 흩어짐을 함께 봐요. 전처리도 fold마다 다시 학습해야 해요.",
  "analogy": "모의고사를 문제지 5세트로 돌려 가며 봐서 실력을 평균 내는 것.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": [
   7
  ]
 },
 {
  "term": "fold",
  "aliases": [
   "5-fold",
   "폴드"
  ],
  "full": "Fold (교차검증 조각)",
  "short": "교차검증에서 나눈 한 조각. 5-fold면 train 60건을 12건씩 5조각으로 나눠 각 회차에 48건 학습, 12건 평가.",
  "analogy": "피자를 5조각으로 나눈 것 중 한 조각.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": [
   7
  ]
 },
 {
  "term": "StratifiedKFold",
  "aliases": [
   "층화 분할"
  ],
  "full": "Stratified K-Fold (층화 K겹 분할)",
  "short": "모든 fold의 클래스 비율(예: 실패 비율)을 원본과 비슷하게 맞춰 나누는 분할. 소수 클래스가 있는 분류에 써요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "KFold",
  "aliases": [],
  "full": "K-Fold (K겹 분할)",
  "short": "자료를 K조각으로 그냥 나누는 교차검증 분할. 클래스가 없는 회귀(연속 정답)에 써요. shuffle=True면 섞어서 나눠요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "neg_root_mean_squared_error",
  "aliases": [],
  "full": "Negative RMSE (음수 RMSE 점수)",
  "short": "sklearn이 모든 점수를 '클수록 좋다'로 통일하려고 RMSE에 −를 붙인 것. 보고할 땐 다시 −를 붙여 원래 RMSE(ms)로 되돌려요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "그룹 단위 분할",
  "aliases": [
   "GroupKFold",
   "GroupShuffleSplit"
  ],
  "full": "Group split (그룹 단위 분할)",
  "short": "같은 고객·요청 등 한 그룹의 행이 학습과 평가 양쪽에 동시에 들어가지 않게 그룹째로 나누는 방법.",
  "analogy": "",
  "first": 7,
  "days": [
   7,
   14
  ],
  "keyDays": []
 },
 {
  "term": "시간 순서 분할",
  "aliases": [
   "TimeSeriesSplit"
  ],
  "full": "Time-ordered split (시간 순서 분할)",
  "short": "과거 자료로 학습하고 그 뒤의 자료로 평가하도록 시간 순서대로 나누는 방법. 미래 정보가 학습에 들어가지 않게 해요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "신뢰구간",
  "aliases": [
   "95% 신뢰구간"
  ],
  "full": "Confidence interval (신뢰구간)",
  "short": "진짜 값이 들어 있을 것으로 추정하는 통계적 범위. fold 점수의 평균 ± 표준편차는 흩어짐 기록일 뿐 신뢰구간이 아니에요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "엔트로피",
  "aliases": [
   "Entropy",
   "criterion=\"entropy\""
  ],
  "full": "Entropy (엔트로피)",
  "short": "칸 안 답 비율로 잰 불확실성. −Σ p log₂ p. 한 가지 답뿐이면 0, 반반이면 1(bit). 트리가 나눌 질문을 고를 때 Gini 대신 쓸 수 있어요.",
  "analogy": "정답을 알아내려면 평균 몇 번의 예/아니오 질문이 더 필요한가.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "정보 이득",
  "aliases": [
   "Information Gain",
   "정보 이득 비율",
   "Gain Ratio"
  ],
  "full": "Information Gain (정보 이득)",
  "short": "나누기 전 불순도에서 나눈 뒤 불순도(칸 크기로 가중 평균)를 뺀 값. 트리는 이게 가장 큰 질문을 골라요. C4.5는 갈래 수로 나눈 '정보 이득 비율'을 써요.",
  "analogy": "질문 하나로 스무고개의 남은 질문 수가 얼마나 줄었나.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "AdaBoost",
  "aliases": [
   "Adaptive Boosting",
   "AdaBoostClassifier"
  ],
  "full": "AdaBoost (Adaptive Boosting)",
  "short": "앞 모델이 틀린 행의 가중치를 키워서, 다음 모델이 그 행을 더 신경 쓰게 하는 부스팅. 모델마다 잘한 만큼 무게를 줘서 합쳐요.",
  "analogy": "오답 노트에 틀린 문제를 크게 써 두고 다음엔 그것부터 보는 것.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "스태킹",
  "aliases": [
   "Stacking",
   "StackingClassifier"
  ],
  "full": "Stacking (스태킹)",
  "short": "서로 다른 모델들의 예측을 입력으로 받아, 마지막 모델이 '누구 말을 얼마나 믿을지'를 배우는 앙상블. 누수를 막으려고 교차검증 예측을 써요.",
  "analogy": "여러 전문가 의견을 듣고 최종 판단하는 심사위원장.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "LightGBM",
  "aliases": [
   "LGBMClassifier",
   "lightgbm"
  ],
  "full": "LightGBM",
  "short": "Gradient Boosting 구현. 비용을 가장 많이 줄이는 끝 노드 하나만 골라 깊게 키우고(leaf-wise), 잔차가 작은 행은 일부만 써서(GOSS) 빨라요. 데이터가 적으면 과적합 조심.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "지수 손실",
  "aliases": [
   "Exponential Loss",
   "exponential loss"
  ],
  "full": "Exponential Loss (지수 손실)",
  "short": "한 행의 손실을 e^(−y × f(x))로 재는 것. 맞힌 행도 조금 남고, 크게 틀린 행은 손실이 지수로 커져요. AdaBoost가 줄이는 손실이고, 그 평균이 train 오차의 상한이에요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "약한 학습기",
  "aliases": [
   "Weak Learner",
   "weak learner",
   "스텀프",
   "Decision Stump",
   "stump"
  ],
  "full": "Weak Learner (약한 학습기)",
  "short": "어떤 무게를 줘도 동전 던지기보다 조금만 나으면 되는 모델. 부스팅은 이런 모델을 여럿 묶어 강한 분류기를 만들어요. 질문 하나짜리 트리(스텀프)가 대표예요.",
  "analogy": "혼자서는 반타작보다 조금 나은 학생들을 모아 팀으로 시험 보기.",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "좌표 하강",
  "aliases": [
   "Coordinate Descent",
   "coordinate descent"
  ],
  "full": "Coordinate Descent (좌표 하강)",
  "short": "여러 계수를 한꺼번에 고치는 대신, 한 번에 한 계수만 골라 가장 좋은 만큼 고치기를 되풀이해 손실을 줄이는 방법. AdaBoost는 지수 손실에 대한 좌표 하강과 같아요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "VC 차원",
  "aliases": [
   "VC Dimension",
   "VC dimension",
   "VC-dimension"
  ],
  "full": "Vapnik-Chervonenkis Dimension",
  "short": "모델 묶음이 점 몇 개까지는 라벨을 어떻게 붙여도 모두 맞힐 수 있는지를 센 값. 클수록 복잡한 묶음이라, 데이터가 적으면 과적합하기 쉬워요.",
  "analogy": "",
  "first": 7,
  "days": [
   7
  ],
  "keyDays": []
 },
 {
  "term": "조화평균",
  "aliases": [
   "Harmonic mean"
  ],
  "full": "Harmonic mean (조화평균)",
  "short": "2·P·R ÷ (P + R)처럼 계산하는 평균. 두 값 중 하나라도 낮으면 결과도 낮아져서, 한 지표만 극단적으로 올리는 꼼수를 막아요.",
  "analogy": "왕복 평균 속도처럼, 느린 구간이 전체를 크게 끌어내리는 평균.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "pos_label",
  "aliases": [],
  "full": "pos_label (양성 클래스 지정)",
  "short": "Precision·Recall·F1을 어느 클래스 기준으로 계산할지 정하는 인자. 기본값은 1(=실패).",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "ROC 곡선",
  "aliases": [
   "ROC",
   "roc_curve",
   "ROC curve"
  ],
  "full": "Receiver Operating Characteristic curve (ROC 곡선)",
  "short": "임계값을 1 → 0으로 내리면서 가로축 FPR, 세로축 TPR을 찍어 이은 곡선. 임계값 하나가 아니라 모든 임계값에서의 성능을 한눈에 보여 줘요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "AUC",
  "aliases": [
   "ROC-AUC",
   "roc_auc_score",
   "Area Under the Curve",
   "ROC AUC"
  ],
  "full": "Area Under the ROC Curve (ROC 곡선 아래 넓이)",
  "short": "양성 1건·음성 1건을 뽑았을 때 양성 쪽 점수가 더 높을 확률. 점수의 '순위'만 평가하므로 임계값을 바꿔도 그대로예요. 0.5는 무작위 수준, 1은 완벽. 발견 비율(Recall)이 아니에요.",
  "analogy": "실패 요청과 성공 요청을 한 쌍씩 비교해 '실패 쪽을 더 위험하다고 줄 세웠나'를 채점하는 것.",
  "first": 8,
  "days": [
   8,
   12
  ],
  "keyDays": [
   8
  ]
 },
 {
  "term": "FPR",
  "aliases": [
   "False Positive Rate"
  ],
  "full": "False Positive Rate (거짓 양성 비율)",
  "short": "실제 음성 중 잘못 양성이라고 한 비율. FP ÷ (FP + TN). ROC 곡선의 가로축.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "TPR",
  "aliases": [
   "True Positive Rate"
  ],
  "full": "True Positive Rate (참 양성 비율)",
  "short": "실제 양성 중 찾아낸 비율. TP ÷ (TP + FN). Recall과 같아요. ROC 곡선의 세로축.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "확률 보정",
  "aliases": [
   "Calibration"
  ],
  "full": "Probability calibration (확률 보정)",
  "short": "모델이 낸 확률이 실제 빈도와 맞는지(0.8짜리들 중 정말 80%가 양성인지) 확인하고 맞추는 것. 확률 0.8이 곧 '80% 확실'은 아니에요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "불균형 자료",
  "aliases": [
   "Imbalanced data",
   "클래스 불균형",
   "불균형",
   "Class imbalance"
  ],
  "full": "Imbalanced data (클래스 불균형 자료)",
  "short": "한 클래스가 다른 클래스보다 훨씬 많은 자료(예: 성공 14 · 실패 6). Accuracy가 속기 쉬워 실제 양성 수, Precision·Recall 관점도 함께 봐요.",
  "analogy": "",
  "first": 8,
  "days": [
   8,
   14
  ],
  "keyDays": [
   14
  ]
 },
 {
  "term": "OOF",
  "aliases": [
   "Out-of-fold"
  ],
  "full": "Out-of-fold prediction (폴드 밖 예측)",
  "short": "교차검증에서 각 행을 그 행을 학습하지 않은 fold 모델로 예측해 모은 것. 모아서 한 번에 계산한 점수는 fold 점수 평균과 다를 수 있어요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "nested CV",
  "aliases": [
   "Nested cross-validation",
   "중첩 교차검증"
  ],
  "full": "Nested cross-validation (중첩 교차검증)",
  "short": "후보를 고르는 교차검증을 바깥 교차검증 안에 한 번 더 넣어, 고른 최고 점수의 낙관성까지 평가하는 방법.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "특성 설계",
  "aliases": [
   "Feature Engineering",
   "특성 공학"
  ],
  "full": "Feature Engineering (특성 설계)",
  "short": "원본 입력을 변환·조합해 모델이 쓰기 좋은 새 특성을 만드는 일(예: log 변환, 비율). 예측 시점에 알 수 있는 값만 써야 하고, 효과는 같은 조건 비교로 확인해요.",
  "analogy": "재료를 그대로 넣지 않고 다지고 섞어 양념을 만드는 것.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": [
   8
  ]
 },
 {
  "term": "파생 특성",
  "aliases": [
   "Derived feature"
  ],
  "full": "Derived feature (파생 특성)",
  "short": "기존 열로 계산해 새로 만든 특성. 예: log_input_chars = log(1 + 글자수), chars_per_slot = 글자수 ÷ (1 + 허용 도구수).",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "log1p",
  "aliases": [
   "np.log1p",
   "로그 변환"
  ],
  "full": "log(1 + x) 변환",
  "short": "x에 1을 더한 뒤 로그를 씌우는 함수. 값이 0이어도 안전하고(log(1)=0), 99 → 4.6, 999 → 6.9처럼 큰 값의 차이를 완만하게 줄여요.",
  "analogy": "1, 10, 100, 1000을 '자릿수'로 보면 1, 2, 3, 4로 고르게 보이는 것.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "FunctionTransformer",
  "aliases": [],
  "full": "FunctionTransformer (함수 변환 단계)",
  "short": "직접 만든 함수(예: add_features)를 Pipeline의 한 단계로 넣어 주는 도구. 학습·예측 때 같은 변환이 자동으로 적용돼요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "지도학습",
  "aliases": [
   "Supervised learning"
  ],
  "full": "Supervised learning (지도학습)",
  "short": "입력과 정답(y)을 함께 주고 정답을 맞히도록 학습하는 방식. 회귀·분류, KNN이 여기에 속해요.",
  "analogy": "정답지가 있는 문제집으로 공부하는 것.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "비지도학습",
  "aliases": [
   "Unsupervised learning"
  ],
  "full": "Unsupervised learning (비지도학습)",
  "short": "정답(y) 없이 입력만 보고 데이터 속 구조(비슷한 것끼리의 묶음 등)를 찾는 방식. K-Means가 대표.",
  "analogy": "정답지 없이 사진 더미를 비슷한 것끼리 나눠 보는 것.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": [
   8
  ]
 },
 {
  "term": "K-Means",
  "aliases": [
   "KMeans",
   "K-평균"
  ],
  "full": "K-Means clustering (K-평균 군집화)",
  "short": "K개 중심을 정해 각 점을 가장 가까운 중심에 할당하고, 중심을 소속 점들의 평균으로 옮기는 과정을 반복해 데이터를 K개 군집으로 묶는 비지도학습. 거리 기반이라 표준화가 필요해요.",
  "analogy": "운동장에 흩어진 학생들을 깃발 K개 근처로 모이게 한 뒤, 깃발을 무리의 한가운데로 옮기기를 반복하는 것.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": [
   8
  ]
 },
 {
  "term": "군집",
  "aliases": [
   "클러스터",
   "Cluster",
   "군집화"
  ],
  "full": "Cluster (군집)",
  "short": "서로 가까운(비슷한) 데이터끼리 묶인 그룹. 군집 번호 0·1·2는 순서나 성공/실패 의미가 없는 이름표예요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": [
   8
  ]
 },
 {
  "term": "군집 중심",
  "aliases": [
   "cluster_centers_",
   "Centroid",
   "중심점"
  ],
  "full": "Cluster center / Centroid (군집 중심)",
  "short": "한 군집에 속한 점들의 평균 위치. 새 입력은 가장 가까운 중심의 군집에 할당돼요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "k-means++",
  "aliases": [],
  "full": "k-means++ (초기 중심 선택법)",
  "short": "처음 K개 중심을 서로 멀리 떨어지게 뽑아 더 나은 결과를 얻기 쉽게 하는 K-Means의 초기화 방법.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "n_clusters",
  "aliases": [],
  "full": "n_clusters (군집 개수 K)",
  "short": "K-Means가 만들 군집의 개수. KNN의 K(이웃 수)와는 뜻이 달라요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "n_init",
  "aliases": [],
  "full": "n_init (초기화 시도 횟수)",
  "short": "시작 중심을 바꿔 K-Means를 몇 번 돌릴지. 그중 inertia가 가장 작은 결과를 써요. 운 나쁜 시작점에 갇히는 걸 줄여요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "inertia",
  "aliases": [
   "inertia_"
  ],
  "full": "Inertia (군집 내 제곱거리 합)",
  "short": "각 점에서 소속 군집 중심까지 거리를 제곱해 모두 더한 값. 작을수록 촘촘하지만 K를 늘리면 거의 항상 줄어서 이것만으로 K를 고르면 안 돼요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": [
   8
  ]
 },
 {
  "term": "silhouette",
  "aliases": [
   "silhouette_score",
   "실루엣"
  ],
  "full": "Silhouette score (실루엣 점수)",
  "short": "내 군집과는 가깝고 옆 군집과는 먼지를 −1~1로 나타낸 점수. 높을수록 군집이 잘 나뉜 것. 업무적 의미는 따로 해석해야 해요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": [
   8
  ]
 },
 {
  "term": "fit_predict",
  "aliases": [],
  "full": "fit_predict (학습 + 할당 한 번에)",
  "short": "주어진 자료로 군집 중심을 학습하고 바로 군집 번호를 돌려주는 함수. 새 입력에 쓰면 중심을 다시 배워 버리니, 새 입력은 predict로 기존 중심에 할당해요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "PCA",
  "aliases": [
   "Principal Component Analysis",
   "주성분 분석"
  ],
  "full": "Principal Component Analysis (주성분 분석)",
  "short": "여러 특성을 정보 손실이 적게 더 적은 개수의 새 축으로 압축하는 비지도 변환. 자료에서 배우는 변환이라 학습 자료로만 fit해야 해요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "특성 선택",
  "aliases": [
   "Feature selection"
  ],
  "full": "Feature selection (특성 선택)",
  "short": "여러 특성 중 쓸 열만 골라내는 것. 평가 자료를 보고 고르면 누수·선택 편향이 생기니 학습 fold 안에서 해야 해요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "동결",
  "aliases": [
   "evaluation_lock",
   "Freeze",
   "얼리기",
   "freeze"
  ],
  "full": "Freeze / Lock (설정 동결)",
  "short": "test를 열기 전에 모델·특성·임계값·선택 규칙을 파일로 기록해 더 이상 바꾸지 않는 것. test 점수를 보고 바꾸면 test가 선택용 자료가 돼 버려요.",
  "analogy": "시험 전에 답안 작성 규칙을 봉인해 두는 것.",
  "first": 8,
  "days": [
   8,
   11,
   14
  ],
  "keyDays": [
   14
  ]
 },
 {
  "term": "재학습",
  "aliases": [
   "Refit"
  ],
  "full": "Refit (재학습)",
  "short": "선택을 마친 뒤 같은 설정의 새 Pipeline을 train+valid(개발 80건)로 다시 학습하는 것. 그 뒤 test 20건으로 딱 한 번 평가해요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "clone",
  "aliases": [
   "clone()"
  ],
  "full": "sklearn.base.clone (학습 안 된 복사본)",
  "short": "설정은 같지만 학습 상태는 없는 새 모델 객체를 만드는 함수. 이전에 학습한 값(중앙값 등)이 섞이지 않게 해요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "JSON",
  "aliases": [
   "json.dumps"
  ],
  "full": "JavaScript Object Notation",
  "short": "설정이나 결과를 사람과 프로그램이 모두 읽기 쉬운 텍스트로 저장하는 형식. ensure_ascii=False면 한글이 깨지지 않아요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "ValueError",
  "aliases": [],
  "full": "ValueError (값 오류)",
  "short": "입력 값이 약속과 다를 때 파이썬이 내는 오류. 필수 열이 빠진 입력은 예측 전에 이 오류로 분명하게 막아요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "matplotlib",
  "aliases": [],
  "full": "Matplotlib (그래프 라이브러리)",
  "short": "ROC 곡선, 군집 그림 같은 그래프를 그리는 파이썬 라이브러리.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "엘보 방법",
  "aliases": [
   "Elbow Method",
   "inertia_",
   "SSE"
  ],
  "full": "Elbow Method (엘보 방법)",
  "short": "K-Means의 k를 늘려 가며 묶음 안 거리 제곱 합(SSE)을 그리고, 줄어드는 폭이 확 작아지는 '팔꿈치'를 k로 고르는 방법.",
  "analogy": "가방에 칸막이를 하나씩 더 넣다가, 더 넣어도 별로 정리가 안 되는 지점에서 멈추기.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "계층적 군집",
  "aliases": [
   "Hierarchical Clustering",
   "덴드로그램",
   "Dendrogram",
   "Ward",
   "linkage"
  ],
  "full": "Hierarchical Clustering (계층적 군집)",
  "short": "한 점씩으로 시작해 가장 가까운 두 묶음을 합치기를 반복하는 군집. 합친 순서를 그린 나무가 덴드로그램이고, 원하는 높이에서 잘라 묶음 수를 정해요. k를 미리 정하지 않아요.",
  "analogy": "족보를 아래에서부터 이어 붙인 뒤, 원하는 세대에서 가지를 자르는 것.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "DBSCAN",
  "aliases": [
   "밀도 기반 군집",
   "핵심점",
   "eps",
   "min_samples"
  ],
  "full": "DBSCAN (Density-Based Spatial Clustering of Applications with Noise)",
  "short": "반경 eps 안에 이웃이 min_samples개 이상인 점(핵심점)들을 이어 묶음으로 만들고, 어디에도 안 닿는 점은 잡음으로 빼는 군집. k가 필요 없고 아무 모양이나 찾아요.",
  "analogy": "사람이 빽빽이 모인 곳을 한 무리로 보고, 혼자 떨어진 사람은 무리에 넣지 않기.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "SVM",
  "aliases": [
   "Support Vector Machine",
   "SVC",
   "서포트 벡터 머신",
   "LinearSVC"
  ],
  "full": "Support Vector Machine (서포트 벡터 머신)",
  "short": "두 무리 사이에 가장 넓은 도로(마진)를 내는 분류기. 도로 끝에 닿거나 넘어온 점(서포트 벡터)만 경계를 정해요. 커널을 쓰면 곡선 경계도 그어요.",
  "analogy": "두 마을 사이에 집을 하나도 안 밀고 낼 수 있는 가장 넓은 도로.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "서포트 벡터",
  "aliases": [
   "Support Vector",
   "n_support_"
  ],
  "full": "Support Vector (서포트 벡터)",
  "short": "SVM에서 도로 끝선에 닿거나 도로 안, 반대편으로 넘어온 점. 이 점들만 경계를 정하고, 멀리 있는 점은 지워도 경계가 그대로예요.",
  "analogy": "도로 폭을 정하는 건 도로에 바로 붙은 집들뿐이에요.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "마진",
  "aliases": [
   "Margin",
   "최대 마진",
   "힌지 손실",
   "Hinge Loss",
   "L1 마진",
   "L1 Margin"
  ],
  "full": "Margin (마진)",
  "short": "분류 점수가 경계에서 얼마나 넉넉히 떨어져 있는지. SVM은 경계 양쪽 도로의 폭 2 ÷ ‖θ‖를 가장 크게 하고, 넘어온 정도 max(0, 1 − y × f(x))를 힌지 손실이라고 해요. AdaBoost에서는 점수를 발언권의 합으로 나눈 y × f(x) ÷ Σα(L1 마진)이 같은 역할을 해요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "커널 트릭",
  "aliases": [
   "Kernel Trick",
   "RBF 커널",
   "RBF",
   "gamma"
  ],
  "full": "Kernel Trick (커널 트릭)",
  "short": "점들을 더 높은 차원으로 옮긴 좌표를 만들지 않고, 그 공간에서의 내적만 바로 계산하는 함수(커널)로 SVM을 푸는 방법. RBF 커널 exp(−γ‖x − z‖²)를 가장 많이 써요. gamma가 크면 점 하나의 영향이 좁아져 과적합 쪽이에요.",
  "analogy": "지도를 3D로 다시 그리지 않고도, 3D에서 두 곳이 얼마나 가까운지만 바로 계산하는 공식.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "LDA",
  "aliases": [
   "Linear Discriminant Analysis",
   "선형 판별분석",
   "판별분석",
   "LinearDiscriminantAnalysis"
  ],
  "full": "Linear Discriminant Analysis (선형 판별분석)",
  "short": "무리마다 정규분포로 퍼져 있고 퍼짐 모양(공분산)이 같다고 가정한 뒤, 베이즈 정리로 어느 무리일 확률이 큰지 판단하는 분류기. 경계가 직선이고, 두 무리가 가장 잘 갈리는 방향으로의 차원 축소도 돼요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "QDA",
  "aliases": [
   "Quadratic Discriminant Analysis",
   "이차 판별분석",
   "QuadraticDiscriminantAnalysis"
  ],
  "full": "Quadratic Discriminant Analysis (이차 판별분석)",
  "short": "LDA에서 '퍼짐 모양이 같다'는 가정을 빼고 무리마다 공분산을 따로 배우는 판별분석. 경계가 곡선이지만 배울 값이 많아 데이터가 많이 필요해요.",
  "analogy": "",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "베이즈 정리",
  "aliases": [
   "Bayes' theorem",
   "Bayes Rule",
   "사전 확률",
   "사후 확률",
   "prior",
   "posterior"
  ],
  "full": "Bayes' Theorem (베이즈 정리)",
  "short": "P(A | B) = P(B | A) × P(A) ÷ P(B). 데이터를 보기 전 믿음(사전 확률)에 가능도를 곱해, 보고 난 뒤 믿음(사후 확률)으로 바꾸는 식. LDA, QDA가 이걸로 분류해요.",
  "analogy": "검사 양성이 나왔을 때 진짜 병일 확률은, 검사 정확도뿐 아니라 그 병이 원래 얼마나 흔한지에도 달려요.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "주성분",
  "aliases": [
   "Principal Component",
   "explained_variance_ratio_",
   "설명 분산 비율",
   "고유값",
   "고유벡터",
   "Eigenvalue",
   "Eigenvector"
  ],
  "full": "Principal Component (주성분)",
  "short": "PCA가 찾은 새 축. 데이터를 내렸을 때 분산이 가장 큰 방향부터 차례로, 서로 직각이에요. 공분산 행렬의 고유벡터이고, 고유값이 그 방향의 분산이에요. 담은 비율은 고유값 ÷ 고유값 합.",
  "analogy": "길쭉한 럭비공을 가장 길게 잴 수 있는 방향이 1번 주성분.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "class_weight",
  "aliases": [
   "balanced",
   "class_weight=\"balanced\"",
   "클래스 가중치",
   "Class weight",
   "class weight"
  ],
  "full": "class_weight (종류별 가중치)",
  "short": "드문 종류를 틀릴 때 손실이나 비용을 더 크게 쳐 주는 설정. 보통 건수에 반비례하는 무게(전체 ÷ 개수)를 줘요. scikit-learn은 class_weight=\"balanced\", PyTorch는 CrossEntropyLoss(weight=...)로 넣어요.",
  "analogy": "",
  "first": 8,
  "days": [
   8,
   14
  ],
  "keyDays": []
 },
 {
  "term": "PDS 커널",
  "aliases": [
   "양의 정부호 대칭 커널",
   "Positive Definite Symmetric Kernel",
   "커널 행렬",
   "그람 행렬",
   "Gram Matrix",
   "PSD"
  ],
  "full": "Positive Definite Symmetric Kernel (PDS 커널)",
  "short": "어떤 점들을 골라도 커널 값을 모은 표(커널 행렬, 그람 행렬)가 대칭이고 고윳값이 모두 0 이상(양의 준정부호, PSD)인 함수. 이 조건이 맞아야 어떤 공간의 내적이 되고, SVM의 비용이 그릇 모양이라 가장 좋은 답을 반드시 찾아요. sigmoid 커널은 이 조건이 깨질 때가 많아요.",
  "analogy": "자로 잰 것처럼 앞뒤가 맞는 유사도만 '거리 공간의 내적'으로 쳐 주는 검사.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "Representer 정리",
  "aliases": [
   "Representer Theorem",
   "dual_coef_"
  ],
  "full": "Representer Theorem (Representer 정리)",
  "short": "'함수 크기 규제 + train 점에서의 손실'을 가장 작게 하는 함수는 언제나 train 점마다 K(xᵢ, x)를 무게 붙여 더한 꼴이라는 정리. 그래서 무한 차원 공간에서도 m개 무게만 찾으면 되고, 커널 SVM의 예측은 Σ αᵢyᵢK(xᵢ, x) + b예요.",
  "analogy": "답은 언제나 이미 본 예시들을 섞어 만든 것.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "Leave-one-out",
  "aliases": [
   "LOO",
   "LeaveOneOut",
   "한 건씩 빼기 교차검증"
  ],
  "full": "Leave-one-out Cross-validation",
  "short": "한 건씩 빼고 배운 뒤 뺀 건을 맞혀 보기를 건수만큼 반복하는 교차검증. SVM에서는 이 오류율이 늘 서포트 벡터 비율 이하예요.",
  "analogy": "반 친구 한 명씩 빼고 나머지로 공부한 뒤, 빠진 친구의 문제를 풀어 보기.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "랜덤 푸리에 특성",
  "aliases": [
   "Random Fourier Features",
   "RFF",
   "RBFSampler",
   "커널 근사",
   "Nystroem"
  ],
  "full": "Random Fourier Features (랜덤 푸리에 특성)",
  "short": "무작위 방향 D개로 cos 값 열을 만들어, 그 열끼리 내적이 RBF 커널 값에 가까워지게 하는 방법. 커널 행렬(건수의 제곱 칸) 없이 선형 모델로 커널 SVM과 비슷한 답을 내요. D가 클수록 정확해요.",
  "analogy": "모든 사람 쌍을 비교하는 대신, 무작위 질문 D개에 대한 답으로 사람마다 프로필을 만들어 비교하기.",
  "first": 8,
  "days": [
   8
  ],
  "keyDays": []
 },
 {
  "term": "CPU",
  "aliases": [],
  "full": "Central Processing Unit (중앙 처리 장치)",
  "short": "컴퓨터의 기본 두뇌. 소수의 강한 코어로 복잡한 분기·파일 읽기·전처리 같은 일을 잘해요. 딥러닝에서도 데이터 준비는 CPU 몫이에요.",
  "analogy": "복잡한 일을 빨리 처리하는 소수 정예.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "CUDA",
  "aliases": [
   "CUDA Runtime"
  ],
  "full": "Compute Unified Device Architecture",
  "short": "NVIDIA GPU에서 계산을 시킬 수 있게 해 주는 연산 플랫폼·API. PyTorch가 GPU를 쓰려면 CUDA용으로 빌드된 torch가 필요해요.",
  "analogy": "PyTorch와 GPU 사이의 통역사.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "VRAM",
  "aliases": [
   "GPU 메모리"
  ],
  "full": "Video RAM (GPU 메모리)",
  "short": "GPU에 붙어 있는 전용 메모리. GPU는 VRAM에 올라온 값만 바로 계산할 수 있어서, 모델과 데이터를 여기로 옮겨야 해요.",
  "analogy": "GPU 팀 전용 작업대.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "RAM",
  "aliases": [
   "CPU 메모리"
  ],
  "full": "Random Access Memory (주 메모리)",
  "short": "CPU가 쓰는 컴퓨터의 주 메모리. VRAM과는 서로 다른 공간이라, CPU의 Tensor를 GPU에서 쓰려면 복사(.to)해야 해요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "드라이버",
  "aliases": [
   "GPU Driver",
   "그래픽 드라이버"
  ],
  "full": "GPU Driver (그래픽 드라이버)",
  "short": "운영체제(OS)가 GPU를 쓸 수 있게 연결해 주는 프로그램. 버전이 안 맞으면 GPU가 있어도 PyTorch가 못 써요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "nvidia-smi",
  "aliases": [],
  "full": "NVIDIA System Management Interface",
  "short": "터미널에서 GPU 이름·드라이버 버전·VRAM 사용량·사용률을 보여 주는 명령. 잘 나와도 PyTorch가 GPU를 쓸 수 있다는 보장은 없어요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "PyTorch",
  "aliases": [
   "파이토치"
  ],
  "full": "PyTorch",
  "short": "Tensor 계산, 자동 미분(Autograd), 신경망 층, Optimizer까지 들어 있는 딥러닝 라이브러리. 코드에선 import torch 로 불러요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "병렬 처리",
  "aliases": [
   "병렬 연산",
   "병렬"
  ],
  "full": "Parallel processing",
  "short": "서로 독립인 계산 여러 개를 동시에 처리하는 것. 행렬 곱의 각 칸은 서로 독립이라 GPU가 동시에 계산할 수 있어요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "처리량",
  "aliases": [
   "Throughput",
   "images/s",
   "samples/s"
  ],
  "full": "Throughput (처리량)",
  "short": "정해진 시간에 처리하는 일의 양. GPU는 같은 모양의 독립 계산이 충분히 많을 때 처리량이 커져요.",
  "analogy": "",
  "first": 9,
  "days": [
   9,
   11
  ],
  "keyDays": []
 },
 {
  "term": "행렬",
  "aliases": [
   "행렬 곱셈",
   "행렬곱"
  ],
  "full": "Matrix (행렬)",
  "short": "숫자를 행과 열로 늘어놓은 2차원 표. 딥러닝의 핵심 계산은 행렬 곱셈(곱하고 더하기)이에요. 0D는 스칼라(숫자 하나), 1D는 벡터(숫자 한 줄)예요.",
  "analogy": "엑셀 표 한 장.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "Tensor",
  "aliases": [
   "텐서"
  ],
  "full": "Tensor (텐서)",
  "short": "차원을 가진 숫자 배열. 딥러닝의 모든 데이터·가중치가 Tensor예요. NumPy 배열과 비슷하지만 GPU에 올릴 수 있고 자동 미분이 돼요.",
  "analogy": "숫자를 담는 여러 칸짜리 상자 — 한 줄이면 벡터, 표면 행렬, 표를 여러 장 겹치면 3D.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": [
   9
  ]
 },
 {
  "term": "차원",
  "aliases": [],
  "full": "Dimension (차원)",
  "short": "Tensor의 축 개수. 0D 스칼라(숫자 하나), 1D 벡터, 2D 행렬, 3D 이상은 batch·이미지·문장 같은 데이터예요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "shape",
  "aliases": [
   "img.shape"
  ],
  "full": "Shape (모양)",
  "short": "Tensor가 축마다 몇 칸인지 적은 것. 예: (batch, feature) = (32, 2)는 샘플 32개 × 특성 2개. 오류 대부분이 shape가 안 맞아서 생겨요.",
  "analogy": "표가 \"몇 행 × 몇 열\"인지.",
  "first": 9,
  "days": [
   9,
   13
  ],
  "keyDays": [
   9,
   13
  ]
 },
 {
  "term": "dtype",
  "aliases": [
   "텐서 자료형"
  ],
  "full": "Data type (자료형)",
  "short": "Tensor 안 숫자의 종류. 입력 특성은 보통 실수 torch.float32, 분류 정답(클래스 번호)은 정수 torch.long 이에요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "device",
  "aliases": [],
  "full": "Device (장치)",
  "short": "Tensor·모델이 있는 곳: \"cpu\" 또는 \"cuda\"(GPU). 모델·입력·정답이 모두 같은 device에 있어야 계산돼요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "Broadcasting",
  "aliases": [
   "broadcasting",
   "브로드캐스팅"
  ],
  "full": "Broadcasting",
  "short": "모양이 다른 Tensor끼리 계산할 때 작은 쪽을 규칙에 따라 자동으로 늘려 맞추는 것. 편하지만 의도와 다른 shape도 오류 없이 계산될 수 있어요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "Autograd",
  "aliases": [
   "자동 미분"
  ],
  "full": "Automatic differentiation (자동 미분)",
  "short": "PyTorch가 계산 과정을 기록해 두었다가 backward() 한 번으로 모든 기울기를 자동으로 구해 주는 기능.",
  "analogy": "계산 영수증을 모아 뒀다가 거꾸로 되짚어 정산하는 것.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "계산 그래프",
  "aliases": [],
  "full": "Computational graph",
  "short": "어떤 값끼리 무엇을 곱하고 더했는지 연산 순서를 기록한 연결도. backward()가 이걸 거꾸로 따라가며 기울기를 구해요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "연쇄법칙",
  "aliases": [
   "chain rule",
   "Chain rule"
  ],
  "full": "Chain rule (연쇄법칙)",
  "short": "이어진 연산의 미분은 각 단계 미분을 곱해서 구한다는 규칙. 역전파가 이 규칙으로 기울기를 한 칸씩 곱해 가요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "requires_grad",
  "aliases": [],
  "full": "requires_grad (기울기 추적 여부)",
  "short": "True면 이 Tensor로 하는 연산을 Autograd가 기록해 기울기를 구해요. 학습할 파라미터는 보통 True, 기본값은 False.",
  "analogy": "",
  "first": 9,
  "days": [
   9,
   11,
   14
  ],
  "keyDays": []
 },
 {
  "term": "기울기",
  "aliases": [
   "gradient",
   "Gradient",
   "그래디언트"
  ],
  "full": "Gradient (기울기)",
  "short": "파라미터를 조금 늘리면 loss가 얼마나 커지는지 나타내는 값. backward() 후 .grad 에 저장되고, 지우지 않으면 누적돼요.",
  "analogy": "산에서 발밑이 어느 쪽으로 얼마나 기울었는지.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": [
   9
  ]
 },
 {
  "term": "경사하강법",
  "aliases": [
   "Gradient Descent",
   "경사하강"
  ],
  "full": "Gradient Descent (경사 하강법)",
  "short": "기울기의 반대 방향으로 조금씩 움직여 loss를 줄이는 방법. 파라미터 = 파라미터 − 학습률 × 기울기.",
  "analogy": "안개 낀 산에서 발밑 경사만 보고 한 걸음씩 내려가기.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "발산",
  "aliases": [],
  "full": "Divergence (발산)",
  "short": "학습률이 너무 커서 갱신할 때마다 목표를 지나쳐 loss가 점점 커지는 상태. 심하면 NaN이 돼요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "torch.no_grad()",
  "aliases": [
   "no_grad"
  ],
  "full": "torch.no_grad()",
  "short": "이 블록 안의 연산은 계산 그래프에 기록하지 않아요. 평가·예측·수동 갱신 때 써서 메모리와 시간을 아껴요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "detach()",
  "aliases": [
   "detach"
  ],
  "full": "Tensor.detach()",
  "short": "Tensor를 계산 그래프에서 떼어 낸 것. 값만 꺼내 출력·기록·NumPy 변환할 때 써요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "뉴런",
  "aliases": [
   "인공 뉴런",
   "neuron"
  ],
  "full": "(Artificial) Neuron (인공 뉴런)",
  "short": "입력마다 가중치를 곱해 더하고 편향을 더한 뒤(z = w₁x₁ + w₂x₂ + b) 활성화 함수를 통과시키는 계산 단위.",
  "analogy": "여러 의견에 각자 다른 비중을 줘서 합친 뒤 결정을 내리는 한 사람.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "가중치",
  "aliases": [
   ".pt"
  ],
  "full": "Weight (가중치)",
  "short": "입력에 곱해지는 숫자. 학습이란 결국 이 가중치들을 loss가 줄어드는 쪽으로 조금씩 고치는 일이에요.",
  "analogy": "각 의견을 얼마나 중요하게 볼지 정하는 비중.",
  "first": 9,
  "days": [
   9,
   15
  ],
  "keyDays": []
 },
 {
  "term": "편향",
  "aliases": [
   "bias"
  ],
  "full": "Bias (편향)",
  "short": "가중합에 더하는 상수 b. 출력 위치를 위아래로 옮겨 주는 학습 파라미터예요.",
  "analogy": "저울의 영점 조절.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "파라미터",
  "aliases": [
   "Parameter",
   "모델 파라미터"
  ],
  "full": "Parameter (모델 파라미터)",
  "short": "학습으로 값이 바뀌는 숫자들 — 가중치와 편향. model.parameters()로 모아 Optimizer에 넘겨요. 2→8→2 ANN은 42개예요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "층",
  "aliases": [
   "layer",
   "입력층",
   "은닉층"
  ],
  "full": "Layer (층)",
  "short": "뉴런 여러 개를 묶은 계산 단위. 층을 여러 개 쌓을수록 모델이 더 복잡한 표현을 배울 수 있어요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "Linear 층",
  "aliases": [
   "nn.Linear",
   "Linear",
   "선형 변환"
  ],
  "full": "nn.Linear (완전연결 층)",
  "short": "입력의 마지막 차원에 가중치를 곱하고 편향을 더하는 층. nn.Linear(2, 8)은 특성 2개를 8개로 바꿔요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "활성화 함수",
  "aliases": [],
  "full": "Activation function (활성화 함수)",
  "short": "층의 출력에 비선형성을 넣는 함수. 없으면 Linear를 아무리 쌓아도 Linear 하나와 같아요. 대표가 ReLU예요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "ReLU",
  "aliases": [],
  "full": "Rectified Linear Unit",
  "short": "음수는 0으로, 양수는 그대로 내보내는 가장 흔한 활성화 함수. 단순하지만 층 사이에 비선형성을 넣어 줘요.",
  "analogy": "0보다 작은 소리는 아예 끄는 스위치.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "비선형성",
  "aliases": [
   "비선형"
  ],
  "full": "Nonlinearity (비선형성)",
  "short": "직선(곱하고 더하기)만으로는 표현 못 하는 굽은 관계. 활성화 함수가 넣어 줘야 신경망이 복잡한 패턴을 배워요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "ANN",
  "aliases": [
   "인공신경망",
   "신경망"
  ],
  "full": "Artificial Neural Network (인공신경망)",
  "short": "인공 뉴런을 묶은 층을 여러 개 쌓은 모델. 예: 입력 2 → 은닉 8 → 출력 2 구조.",
  "analogy": "여러 단계의 심사위원이 차례로 판단을 넘겨주는 심사 과정.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": [
   9
  ]
 },
 {
  "term": "nn.Sequential",
  "aliases": [
   "Sequential"
  ],
  "full": "torch.nn.Sequential",
  "short": "층을 넣은 순서대로 연결해 모델 하나로 만드는 상자. 넣은 순서가 곧 모델 구조예요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "nn.Module",
  "aliases": [
   "Module"
  ],
  "full": "torch.nn.Module",
  "short": "PyTorch의 모든 신경망이 상속하는 기본 클래스. 안에 넣은 층·파라미터를 등록해서 parameters()·to()·eval()을 한 번에 쓸 수 있게 해요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "logit",
  "aliases": [
   "logit",
   "원시 점수",
   "logits",
   "Logit",
   "로짓"
  ],
  "full": "Logits (원시 점수)",
  "short": "모델이 마지막 층에서 낸, softmax 하기 전의 클래스별 점수. 합이 1일 필요가 없고 확률이 아니에요.",
  "analogy": "",
  "first": 9,
  "days": [
   9,
   11,
   14
  ],
  "keyDays": []
 },
 {
  "term": "softmax",
  "aliases": [
   "Softmax",
   "소프트맥스",
   "softmax"
  ],
  "full": "Softmax",
  "short": "logits를 0~1 사이, 합이 1인 확률로 바꾸는 함수. CrossEntropyLoss가 안에서 해 주니 모델 끝에는 붙이지 않아요.",
  "analogy": "",
  "first": 9,
  "days": [
   9,
   11
  ],
  "keyDays": []
 },
 {
  "term": "argmax",
  "aliases": [],
  "full": "Argument of the maximum",
  "short": "가장 큰 값이 있는 위치(번호)를 돌려주는 함수. 분류에서는 점수가 가장 큰 클래스 번호 = 예측 클래스예요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "손실 함수",
  "aliases": [
   "손실함수",
   "loss",
   "Loss",
   "손실"
  ],
  "full": "Loss function (손실 함수)",
  "short": "모델 예측이 정답에서 얼마나 먼지를 숫자 하나(loss)로 만드는 함수. 학습은 이 숫자를 줄이는 방향으로 가중치를 고쳐요.",
  "analogy": "시험 답안과 정답지를 비교해 매긴 감점 점수.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": [
   9
  ]
 },
 {
  "term": "CrossEntropyLoss",
  "aliases": [
   "Cross Entropy",
   "교차 엔트로피",
   "CrossEntropy",
   "Cross-Entropy"
  ],
  "full": "Cross-Entropy Loss (교차 엔트로피 손실)",
  "short": "분류용 손실 함수. softmax 전 logits와 클래스 번호(long, shape (batch,))를 받아, 정답 클래스 확률이 낮을수록 loss를 크게 줘요.",
  "analogy": "",
  "first": 9,
  "days": [
   9,
   11
  ],
  "keyDays": []
 },
 {
  "term": "목적함수",
  "aliases": [],
  "full": "Objective function (목적함수)",
  "short": "학습이 줄이거나(또는 키우려고) 하는 기준 함수. 딥러닝에선 미분할 수 있는 loss를 목적함수로 써요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "순전파",
  "aliases": [
   "forward",
   "Forward"
  ],
  "full": "Forward pass (순전파)",
  "short": "입력을 층마다 차례로 통과시켜 예측(logits)을 만드는 계산. model(X)를 부르면 forward가 실행돼요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "역전파",
  "aliases": [
   "backward",
   "Backward"
  ],
  "full": "Backpropagation (역전파)",
  "short": "loss에서 거꾸로 거슬러 올라가며 모든 파라미터의 기울기를 구하는 계산. PyTorch에선 loss.backward() 한 줄이에요.",
  "analogy": "결과가 틀렸을 때 \"누구 책임이 얼마인지\" 뒤에서부터 따져 올라가기.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": [
   9
  ]
 },
 {
  "term": "zero_grad",
  "aliases": [
   "zero_grad()"
  ],
  "full": "optimizer.zero_grad()",
  "short": "지난 기울기를 비우는 명령. 기울기는 누적되기 때문에 매 step 처음에 꼭 불러야 이번 batch 기울기만 남아요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "Optimizer",
  "aliases": [
   "optimizer",
   "옵티마이저"
  ],
  "full": "Optimizer (최적화 도구)",
  "short": "구한 기울기를 \"어떤 규칙으로\" 파라미터 갱신에 반영할지 정하는 객체. optimizer.step()이 실제로 값을 바꿔요. SGD·AdamW 등이 있어요.",
  "analogy": "내비게이션이 알려 준 방향(기울기)을 보고 실제로 핸들을 꺾는 운전 방식.",
  "first": 9,
  "days": [
   9,
   10
  ],
  "keyDays": [
   10
  ]
 },
 {
  "term": "iteration",
  "aliases": [
   "Iteration",
   "step"
  ],
  "full": "Iteration / step (반복 1회)",
  "short": "batch 하나로 forward → loss → backward → optimizer.step()까지 한 번 갱신한 것. epoch당 iteration 수 = ⌈샘플 수 ÷ batch_size⌉.",
  "analogy": "문제집에서 한 페이지 풀고 채점·복습까지 한 번.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "batch",
  "aliases": [
   "Batch",
   "배치"
  ],
  "full": "Batch (배치)",
  "short": "한 번에 모델에 넣어 계산하는 샘플 묶음. 이 묶음마다 기울기를 구해 가중치를 한 번 고쳐요.",
  "analogy": "문제집 전체가 아니라 한 번에 푸는 한 페이지.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": [
   9
  ]
 },
 {
  "term": "mini-batch",
  "aliases": [
   "미니배치",
   "mini batch"
  ],
  "full": "Mini-batch (미니배치)",
  "short": "전체 데이터를 작게 나눈 batch. 전체를 한 번에 넣는 것과 하나씩 넣는 것 사이에서 속도·메모리·기울기 흔들림의 균형을 맞춰요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "batch size",
  "aliases": [
   "batch_size",
   "Batch size",
   "batch 크기"
  ],
  "full": "Batch size (배치 크기)",
  "short": "batch 하나에 들어가는 샘플 수. 키우면 기울기가 안정되고 step 수가 줄지만 메모리를 더 써요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "epoch",
  "aliases": [
   "Epoch",
   "에폭"
  ],
  "full": "Epoch (에폭)",
  "short": "train 데이터 전체를 한 바퀴 다 본 단위. 200개를 batch 32로 나누면 7번 갱신하면 1 epoch이에요.",
  "analogy": "문제집을 처음부터 끝까지 한 번 푼 것.",
  "first": 9,
  "days": [
   9,
   15
  ],
  "keyDays": [
   9
  ]
 },
 {
  "term": "Dataset",
  "aliases": [
   "TensorDataset"
  ],
  "full": "Dataset / TensorDataset",
  "short": "샘플을 번호로 꺼낼 수 있게 묶은 자료 구조. TensorDataset(X, y)는 X와 y를 같은 번호끼리 짝지어 묶어요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "DataLoader",
  "aliases": [],
  "full": "torch.utils.data.DataLoader",
  "short": "Dataset에서 batch_size만큼씩 꺼내 주는 도구. shuffle로 epoch마다 순서를 섞을 수 있어요.",
  "analogy": "카드 더미를 섞어서 몇 장씩 나눠 주는 딜러.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "shuffle",
  "aliases": [],
  "full": "Shuffle (섞기)",
  "short": "epoch마다 데이터 순서를 무작위로 섞는 옵션. train은 True(순서 패턴을 외우지 않게), valid/test는 False.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "학습 루프",
  "aliases": [
   "training loop"
  ],
  "full": "Training loop (학습 루프)",
  "short": "batch마다 zero_grad → forward → loss → backward → step 다섯 단계를 반복하는 코드 구조.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "model.train()",
  "aliases": [
   "train()"
  ],
  "full": "Training mode (학습 모드)",
  "short": "Dropout·BatchNorm 같은 층을 학습용 동작으로 바꾸는 스위치. 기울기 계산을 켜고 끄는 것과는 상관없어요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "model.eval()",
  "aliases": [
   "eval()",
   "평가 모드"
  ],
  "full": "Evaluation mode (평가 모드)",
  "short": "Dropout을 끄고 BatchNorm이 저장된 통계를 쓰게 바꾸는 스위치. 기울기 기록은 안 끄니 평가 땐 torch.no_grad()와 함께 써요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "Dropout",
  "aliases": [
   "dropout",
   "드롭아웃"
  ],
  "full": "Dropout (드롭아웃)",
  "short": "학습할 때 뉴런 출력 일부를 확률 p로 무작위로 0으로 끄는 층. 특정 뉴런에만 기대지 못하게 해 과적합을 줄여요. 평가 땐 꺼져요(그대로 통과).",
  "analogy": "매번 팀원 몇 명이 랜덤으로 결석해도 일이 굴러가도록 훈련하기.",
  "first": 9,
  "days": [
   9,
   10
  ],
  "keyDays": [
   10
  ]
 },
 {
  "term": "BatchNorm",
  "aliases": [
   "BatchNorm1d",
   "Batch Normalization",
   "배치 정규화",
   "BatchNorm2d",
   "BN"
  ],
  "full": "Batch Normalization (배치 정규화)",
  "short": "층의 중간값을 현재 batch의 평균·분산으로 정리(정규화)해 학습을 안정시키는 층. 평가 땐 학습 중 모아 둔 running 통계를 써요.",
  "analogy": "매 시합마다 선수들 기록을 같은 기준으로 환산해 비교하기.",
  "first": 9,
  "days": [
   9,
   10,
   11,
   14
  ],
  "keyDays": [
   10
  ]
 },
 {
  "term": "CNN",
  "aliases": [
   "Convolutional Neural Network",
   "합성곱 신경망"
  ],
  "full": "Convolutional Neural Network (합성곱 신경망)",
  "short": "이미지처럼 가로·세로 구조가 있는 데이터에 쓰는 신경망. 입력 shape는 보통 (batch, channel, height, width)예요.",
  "analogy": "",
  "first": 9,
  "days": [
   9,
   11
  ],
  "keyDays": [
   11
  ]
 },
 {
  "term": "RNN",
  "aliases": [
   "Recurrent Neural Network",
   "순환 신경망",
   "nn.RNN"
  ],
  "full": "Recurrent Neural Network (순환 신경망)",
  "short": "문장·시계열처럼 순서가 있는 데이터를 앞에서부터 차례로 읽는 신경망.",
  "analogy": "",
  "first": 9,
  "days": [
   9,
   12
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "Transformer",
  "aliases": [
   "트랜스포머"
  ],
  "full": "Transformer",
  "short": "문장 속 단어들이 서로 얼마나 관련 있는지(attention)를 계산해 처리하는 신경망 구조. 요즘 언어 모델의 기본 구조예요.",
  "analogy": "",
  "first": 9,
  "days": [
   9,
   12
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "임베딩",
  "aliases": [
   "embedding",
   "Embedding",
   "nn.Embedding"
  ],
  "full": "Embedding (임베딩)",
  "short": "단어 같은 기호를 의미를 담은 숫자 벡터로 바꾼 것. 문장은 (batch, sequence, feature) shape가 돼요.",
  "analogy": "",
  "first": 9,
  "days": [
   9,
   12
  ],
  "keyDays": []
 },
 {
  "term": "은닉 칸",
  "aliases": [
   "Hidden Unit",
   "은닉 유닛",
   "hidden"
  ],
  "full": "Hidden Unit (은닉 칸)",
  "short": "신경망 가운데 층의 칸 하나. 입력에 가중치를 곱해 더한 뒤 ReLU 같은 함수를 거쳐요. ReLU 칸 하나는 어떤 직선 한쪽에서는 꺼지고 다른 쪽에서는 커지는 꺾인 면을 만들어요.",
  "analogy": "종이를 접는 선 하나. 선이 많을수록 더 복잡한 모양으로 접을 수 있어요.",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "보편 근사 정리",
  "aliases": [
   "Universal Approximation Theorem"
  ],
  "full": "Universal Approximation Theorem (보편 근사 정리)",
  "short": "은닉 칸이 충분하면 층 하나짜리 신경망으로도 어떤 연속 함수든 원하는 만큼 가깝게 흉내 낼 수 있다는 정리. 그 가중치를 학습으로 찾을 수 있는지, 일반화되는지는 말해 주지 않아요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "He 초기화",
  "aliases": [
   "Kaiming 초기화",
   "kaiming_normal_",
   "Xavier 초기화",
   "Glorot 초기화"
  ],
  "full": "He (Kaiming) Initialization",
  "short": "ReLU 신경망의 가중치를 표준편차 √(2 ÷ 입력 칸 수)로 시작하는 방법. 층을 지나도 값과 기울기의 크기가 유지돼요. tanh 같은 대칭 함수에는 Xavier 초기화를 써요.",
  "analogy": "",
  "first": 9,
  "days": [
   9
  ],
  "keyDays": []
 },
 {
  "term": "SGD",
  "aliases": [],
  "full": "Stochastic Gradient Descent (확률적 경사 하강법)",
  "short": "지금 batch의 기울기 반대 방향으로 lr만큼 이동하는 가장 기본 Optimizer. 단순하고 해석하기 쉬워요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "Momentum",
  "aliases": [
   "momentum",
   "모멘텀"
  ],
  "full": "Momentum (모멘텀, 관성)",
  "short": "이전 이동 방향을 함께 쓰는 방법. 같은 방향은 쌓여서 가속하고, 좌우로 튀는 흔들림은 서로 상쇄돼 줄어요. (BatchNorm의 momentum과는 다른 뜻)",
  "analogy": "비탈을 굴러가는 공 — 한 방향으로 굴러갈수록 속도가 붙어요.",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "Adam",
  "aliases": [],
  "full": "Adaptive Moment Estimation",
  "short": "기울기의 평균(1차)과 제곱 평균(2차)을 기억해서 파라미터마다 갱신 보폭을 따로 조절하는 Optimizer. 초반 수렴이 빠른 경우가 많아요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "AdamW",
  "aliases": [],
  "full": "Adam with decoupled Weight decay",
  "short": "Adam에서 weight decay를 적응적 갱신과 분리해 적용한 버전. 감쇠를 의도한 만큼 고르게 줘요. torch 기본 weight_decay는 0.01.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "eps",
  "aliases": [
   "epsilon"
  ],
  "full": "Epsilon (아주 작은 값)",
  "short": "0으로 나누는 사고를 막으려고 분모에 더하는 아주 작은 수(예: 1e-8). AdamW·BatchNorm에 있어요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "Scheduler",
  "aliases": [
   "scheduler",
   "lr scheduler",
   "스케줄러"
  ],
  "full": "Learning rate scheduler (학습률 스케줄러)",
  "short": "학습 도중에 Optimizer가 쓸 학습률(lr)을 바꿔 주는 도구. Optimizer는 파라미터를, Scheduler는 lr을 조정해요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "ReduceLROnPlateau",
  "aliases": [],
  "full": "Reduce Learning Rate On Plateau",
  "short": "valid 지표가 patience만큼 좋아지지 않으면 lr에 factor를 곱해 깎는 Scheduler. step(valid_loss)처럼 감시할 값을 꼭 넣어요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "plateau",
  "aliases": [
   "Plateau"
  ],
  "full": "Plateau (고원, 정체 구간)",
  "short": "loss가 더 내려가지 않고 평평하게 머무는 구간. 이때 lr을 낮추면 더 세밀하게 내려갈 수 있어요.",
  "analogy": "산을 내려가다 만난 평평한 고원.",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "patience",
  "aliases": [],
  "full": "Patience (참을성)",
  "short": "개선이 없어도 기다려 줄 epoch 수. Scheduler와 Early Stopping에서 써요. 작으면 금방 반응하고, 크면 오래 기다려요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "min_delta",
  "aliases": [],
  "full": "Minimum delta (최소 개선량)",
  "short": "\"개선\"으로 인정할 최소 변화량. 키우면 아주 작은 개선은 개선이 아닌 것으로 쳐서 더 빨리 멈춰요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "학습 데이터",
  "aliases": [
   "train 데이터"
  ],
  "full": "Training set (학습용 데이터, train)",
  "short": "기울기를 계산하고 가중치를 고치는 데 쓰는 자료. 여기서 잘하는 건 \"외웠다\"일 수도 있어서 이것만 보면 안 돼요.",
  "analogy": "직접 풀어 보는 연습 문제집.",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "검증 데이터",
  "aliases": [
   "valid",
   "validation",
   "Validation"
  ],
  "full": "Validation set (검증용 데이터, valid)",
  "short": "학습에는 안 쓰고 epoch·구조·규제·설정을 고를 때 보는 자료. 새 데이터에서의 실력을 가늠해요.",
  "analogy": "실전 전에 보는 모의고사.",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": [
   10
  ]
 },
 {
  "term": "테스트 데이터",
  "aliases": [
   "test 데이터"
  ],
  "full": "Test set (시험용 데이터, test)",
  "short": "모든 선택이 끝난 뒤 최종 평가에 딱 한 번 쓰는 자료. test를 보고 설정을 고르면 점수가 실제보다 좋게 나와요.",
  "analogy": "끝까지 봉인해 두는 수능 시험지.",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "full-batch",
  "aliases": [
   "full batch"
  ],
  "full": "Full-batch",
  "short": "train 데이터 전체를 batch 하나로 넣는 방식. epoch당 step이 1번뿐이에요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "학습 곡선",
  "aliases": [
   "learning curve"
  ],
  "full": "Learning curve (학습 곡선)",
  "short": "epoch마다 train·valid의 loss·정확도를 기록해 그린 그래프. 과적합·학습률 문제를 진단하는 기본 도구예요.",
  "analogy": "매주 모의고사 점수를 꺾은선 그래프로 그린 것.",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": [
   10
  ]
 },
 {
  "term": "metric",
  "aliases": [
   "평가 지표"
  ],
  "full": "Metric (평가 지표)",
  "short": "모델 성능을 사람이 읽기 좋게 잰 숫자(정확도·F1 등). loss와 다른 결론을 낼 수 있어 따로 기록해요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "노이즈",
  "aliases": [
   "라벨 노이즈"
  ],
  "full": "Noise (노이즈)",
  "short": "데이터에 섞인 우연한 오차나 잘못 붙은 정답. 과적합된 모델은 이런 노이즈까지 외워요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "모델 용량",
  "aliases": [],
  "full": "Model capacity (모델 용량)",
  "short": "모델이 표현·기억할 수 있는 정도. 층·뉴런이 많을수록 크고, 클수록 외울 공간이 많아 과적합이 생기기 쉬워요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "Normalization",
  "aliases": [
   "입력 정규화"
  ],
  "full": "Normalization (정규화)",
  "short": "값의 범위나 분포(예: 평균 0, 분산 1)를 일정하게 맞춰 정리하는 것. 입력 스케일을 맞추거나 BatchNorm이 중간값을 정리할 때 써요. 규제(Regularization)와 다른 말이에요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "activation",
  "aliases": [],
  "full": "Activation (활성값)",
  "short": "층을 지나며 나온 중간 출력값. Dropout은 이 값 일부를 0으로 끄고, BatchNorm은 이 값의 분포를 정리해요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "running 통계",
  "aliases": [
   "running_mean",
   "running_var"
  ],
  "full": "Running statistics (누적 평균·분산)",
  "short": "BatchNorm이 학습 중 batch마다 조금씩 모아 둔 평균(running_mean)·분산(running_var). 평가 땐 이 고정 통계를 써요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "Weight Decay",
  "aliases": [
   "weight decay",
   "weight_decay",
   "Weight decay"
  ],
  "full": "Weight Decay (가중치 감쇠)",
  "short": "가중치가 지나치게 커지지 않게 벌점을 줘서 더 단순한 함수를 고르게 하는 규제. 너무 크면 Underfitting이 생겨요.",
  "analogy": "짐을 많이 들수록 요금이 붙어서 꼭 필요한 짐만 챙기게 되는 것.",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": [
   10
  ]
 },
 {
  "term": "파라미터 그룹",
  "aliases": [
   "param_groups"
  ],
  "full": "Parameter groups",
  "short": "Optimizer 안에서 파라미터를 묶음별로 나눠 lr·weight_decay를 다르게 주는 기능. 예: bias·BatchNorm은 감쇠 제외.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "state_dict",
  "aliases": [
   "state_dict()",
   "load_state_dict"
  ],
  "full": "state_dict (모델 상태 묶음)",
  "short": "모델의 모든 가중치(와 BatchNorm 통계)를 이름별로 담은 사전. load_state_dict()로 그 상태로 되돌려요.",
  "analogy": "",
  "first": 10,
  "days": [
   10,
   11
  ],
  "keyDays": []
 },
 {
  "term": "deepcopy",
  "aliases": [
   "copy.deepcopy"
  ],
  "full": "copy.deepcopy (깊은 복사)",
  "short": "그 순간의 값을 통째로 새로 복사하는 파이썬 함수. state_dict를 그냥 담으면 학습하며 같이 바뀌니 best 저장엔 deepcopy를 써요.",
  "analogy": "원본 문서를 가리키는 링크가 아니라 사본을 따로 인쇄해 두는 것.",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "OOM",
  "aliases": [
   "Out of Memory"
  ],
  "full": "Out Of Memory (메모리 부족)",
  "short": "GPU 메모리(VRAM)가 모자라 생기는 오류. batch 크기를 줄이는 게 첫 처방이에요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "gradient accumulation",
  "aliases": [
   "누적 학습"
  ],
  "full": "Gradient accumulation (기울기 누적)",
  "short": "작은 batch 여러 개의 기울기를 일부러 모은 뒤 한 번에 갱신하는 방법. GPU 메모리가 부족할 때 큰 batch처럼 학습하려고 써요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "gradient clipping",
  "aliases": [],
  "full": "Gradient clipping (기울기 자르기)",
  "short": "기울기 크기가 너무 커지면 정해진 크기로 잘라서 갱신이 폭발하지 않게 하는 방법. NaN 대처법 중 하나예요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "학습률 스케줄",
  "aliases": [
   "Learning Rate Schedule",
   "lr_scheduler",
   "warmup",
   "코사인 스케줄"
  ],
  "full": "Learning Rate Schedule (학습률 스케줄)",
  "short": "학습 중에 학습률을 바꾸는 규칙. 처음엔 작게 시작해 키우고(warmup), 뒤로 갈수록 줄여요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "이중 하강",
  "aliases": [
   "Double Descent"
  ],
  "full": "Double Descent (이중 하강)",
  "short": "모델을 데이터를 외울 수 있는 크기보다 훨씬 크게 키우면, valid 오차가 한 번 올랐다가 다시 내려가는 현상. 'U자 곡선'만으로는 큰 신경망을 설명하지 못한다는 예예요.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "암묵적 규제",
  "aliases": [
   "Implicit Regularization",
   "암묵적 편향"
  ],
  "full": "Implicit Regularization (암묵적 규제)",
  "short": "벌점을 따로 넣지 않아도, SGD의 흔들림이나 조기 종료처럼 학습 방법 자체가 덜 복잡한 해를 고르게 하는 효과.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "지식 증류",
  "aliases": [
   "Knowledge Distillation",
   "증류",
   "distillation"
  ],
  "full": "Knowledge Distillation (지식 증류)",
  "short": "큰 모델(선생)의 출력 확률을 작은 모델(학생)이 따라 배우게 해서, 작은 모델로 비슷한 성능을 내는 방법.",
  "analogy": "",
  "first": 10,
  "days": [
   10
  ],
  "keyDays": []
 },
 {
  "term": "합성곱",
  "aliases": [
   "Convolution",
   "Conv2d",
   "Conv 블록"
  ],
  "full": "Convolution (합성곱)",
  "short": "작은 창을 옮겨 가며 창 안의 값과 가중치를 곱해 더하는(가중합) 연산. 모든 위치에서 같은 가중치를 써요.",
  "analogy": "도장을 종이 위에 한 칸씩 옮겨 찍으며, 찍힌 자리마다 '얼마나 잘 맞나' 점수를 적는 것.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": [
   11
  ]
 },
 {
  "term": "Kernel",
  "aliases": [
   "필터",
   "커널",
   "Filter"
  ],
  "full": "Kernel / Filter (커널, 필터)",
  "short": "합성곱 창 안의 가중치 묶음. 3×3이면 숫자 9개이고, 이 숫자는 사람이 아니라 학습으로 정해져요.",
  "analogy": "특정 모양(세로선, 모서리 등)에만 반응하도록 만든 작은 스텐실.",
  "first": 11,
  "days": [
   11,
   13
  ],
  "keyDays": [
   11,
   13
  ]
 },
 {
  "term": "Feature Map",
  "aliases": [
   "특징 맵",
   "특징 지도"
  ],
  "full": "Feature Map (특징 맵)",
  "short": "Kernel 하나가 사진 전체를 훑어서 만든 결과 지도. 그 Kernel이 찾는 패턴이 어디에 얼마나 강하게 있는지를 보여 줘요.",
  "analogy": "'세로선 탐지기'로 사진을 훑은 뒤 반응한 곳만 색칠한 지도.",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": [
   11
  ]
 },
 {
  "term": "채널",
  "aliases": [
   "Channel",
   "in_channels",
   "out_channels"
  ],
  "full": "Channel (채널)",
  "short": "이미지·Feature Map이 겹겹이 쌓인 '장 수'. 컬러 사진은 R·G·B 3채널이고, Conv 층의 출력 채널 수 = Kernel 개수예요.",
  "analogy": "투명 필름 여러 장을 겹쳐 놓은 것 — 한 장이 채널 하나.",
  "first": 11,
  "days": [
   11,
   13
  ],
  "keyDays": [
   13
  ]
 },
 {
  "term": "NCHW",
  "aliases": [
   "[N, C, H, W]"
  ],
  "full": "N(장수) · C(채널) · H(높이) · W(너비)",
  "short": "PyTorch가 이미지 묶음을 담는 축 순서. 사진 한 장도 [1, C, H, W]처럼 장수 축을 붙여 넣어요. PIL·matplotlib은 [H, W, C] 순서라 바꿔 줘야 해요.",
  "analogy": "",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "Stride",
  "aliases": [
   "스트라이드"
  ],
  "full": "Stride (보폭)",
  "short": "창이 한 번에 건너뛰는 칸 수. 1이면 한 칸씩, 2면 두 칸씩 옮겨서 출력이 약 절반 크기가 돼요.",
  "analogy": "징검다리를 한 칸씩 밟느냐, 하나 건너 밟느냐.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "Padding",
  "aliases": [
   "패딩"
  ],
  "full": "Padding (채워 넣기)",
  "short": "모자란 자리를 가짜 값(보통 0)으로 채우는 것. CNN에서는 사진 가장자리 바깥에 0을 덧대 크기를 유지하고, 순서 데이터에서는 짧은 순서 끝에 0을 채워 길이를 맞춰요. 채운 값은 진짜 데이터가 아니에요.",
  "analogy": "사진 둘레에 흰 여백을 붙이거나, 짧은 줄 끝에 빈칸을 채워 표 칸을 맞추는 것.",
  "first": 11,
  "days": [
   11,
   12
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "Pooling",
  "aliases": [
   "풀링",
   "MaxPool",
   "MaxPool2d",
   "Max Pooling"
  ],
  "full": "Pooling (풀링, 다운샘플링)",
  "short": "작은 영역을 대표값 하나로 줄이는 것. MaxPool 2×2는 4칸 중 가장 큰 값 하나만 남겨 크기를 절반으로 줄여요. 채널 수는 그대로예요.",
  "analogy": "반 4명 중 최고점 한 명만 대표로 뽑아 보고하는 것.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": [
   11
  ]
 },
 {
  "term": "수용 영역",
  "aliases": [
   "수용영역",
   "Receptive Field",
   "receptive field"
  ],
  "full": "Receptive Field (수용영역)",
  "short": "출력 한 칸이 입력 그림에서 '보고 있는' 범위. 3×3 합성곱 하나 뒤에는 3×3이고, 층을 쌓고 Pooling을 거칠수록 넓어져요.",
  "analogy": "높은 층으로 올라갈수록 창밖으로 보이는 동네가 넓어지는 것.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "가중치 공유",
  "aliases": [
   "Weight sharing"
  ],
  "full": "Weight sharing (가중치 공유)",
  "short": "같은 가중치(Kernel)를 모든 위치에서 돌려 쓰는 것. 그래서 파라미터 수가 사진 크기와 상관없어요. 순서 모델도 모든 시점에 같은 가중치를 써요.",
  "analogy": "도장 하나로 종이 전체에 찍는 것 — 위치마다 도장을 새로 파지 않아요.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "불변",
  "aliases": [
   "Invariance",
   "불변성"
  ],
  "full": "Invariance (불변성)",
  "short": "입력이 조금 바뀌어도 결과가 그대로인 성질. MaxPool은 2×2 안에서 최댓값 위치가 살짝 움직여도 결과가 같아서 작은 이동에 불변이에요.",
  "analogy": "사진 속 고양이가 한 뼘 움직여도 여전히 '고양이'라고 답하는 것.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "Global Average Pooling",
  "aliases": [
   "Global Avg Pool",
   "Global Pool",
   "AdaptiveAvgPool2d",
   "GAP"
  ],
  "full": "Global Average Pooling (전역 평균 풀링)",
  "short": "채널마다 Feature Map 전체의 평균 하나만 남겨 [N, C, H, W]를 [N, C, 1, 1]로 줄여요. 사진 크기와 상관없이 Head 입력 개수가 같아져요.",
  "analogy": "지도 전체를 보고 '이 패턴이 평균적으로 얼마나 나왔나' 숫자 하나로 요약하는 것.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "Flatten",
  "aliases": [
   "flatten",
   "nn.Flatten"
  ],
  "full": "Flatten (펴기)",
  "short": "여러 축의 Tensor를 한 줄 벡터로 펴는 것. CNN에서는 장수 축 N은 남기고 나머지만 펴서 [N, 32, 1, 1] → [N, 32]로 만들어요.",
  "analogy": "접힌 종이를 쫙 펴서 한 줄로 늘어놓는 것.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "Backbone",
  "aliases": [
   "백본",
   "특징 추출부"
  ],
  "full": "Backbone (백본, 특징 추출부)",
  "short": "모델 앞부분. 사진에서 선·모서리·질감·모양 같은 특징을 뽑아내는 부분이에요. 전이학습에서는 사전학습된 Backbone을 그대로 빌려 써요.",
  "analogy": "눈과 시각 피질 — 무엇이 보이는지 정리하는 곳.",
  "first": 11,
  "days": [
   11,
   14,
   15
  ],
  "keyDays": [
   11,
   14
  ]
 },
 {
  "term": "Head",
  "aliases": [
   "분류기"
  ],
  "full": "Head (헤드, 분류기)",
  "short": "모델 끝부분. Backbone이 뽑은 특징을 보고 최종 답(클래스별 점수 등)을 내는 층이에요. 전이학습에서는 내 클래스 수에 맞게 이 부분만 바꿔 끼워요. (Transformer의 Multi-head의 'Head'와는 다른 뜻이에요.)",
  "analogy": "보고 정리한 걸 바탕으로 최종 답을 말하는 입.",
  "first": 11,
  "days": [
   11,
   14,
   15
  ],
  "keyDays": [
   11,
   14
  ]
 },
 {
  "term": "ImageFolder",
  "aliases": [],
  "full": "torchvision.datasets.ImageFolder",
  "short": "폴더 구조로 이미지 데이터셋을 만드는 도구. 하위 폴더 이름이 곧 라벨이고, 이름을 정렬해 0, 1, 2… 번호를 붙여요(class_to_idx로 확인).",
  "analogy": "'cat' 서랍, 'dog' 서랍에 사진을 나눠 넣어 두면 서랍 이름표가 곧 정답이 되는 것.",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": []
 },
 {
  "term": "torchvision",
  "aliases": [],
  "full": "torchvision (PyTorch 이미지 패키지)",
  "short": "PyTorch용 이미지 도구 모음. 이미지 폴더 읽기(ImageFolder), 변환·증강(transforms), 사전학습 모델(ResNet18 등)이 들어 있어요. torch와 버전 짝을 맞춰 설치해야 해요.",
  "analogy": "",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "Pillow",
  "aliases": [
   "PIL"
  ],
  "full": "Pillow (파이썬 이미지 라이브러리, import 이름은 PIL)",
  "short": "PNG·JPG 같은 이미지 파일을 열고 다루는 파이썬 라이브러리. 설치는 pillow, 코드에서는 PIL로 불러요.",
  "analogy": "",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "ToTensor",
  "aliases": [
   "transforms.ToTensor"
  ],
  "full": "transforms.ToTensor()",
  "short": "PIL 이미지 [H, W, C], 0~255 정수를 Tensor [C, H, W], 0~1 실수로 바꿔 줘요. 이게 없으면 모델이 이미지를 못 받아요.",
  "analogy": "",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "Normalize",
  "aliases": [
   "transforms.Normalize"
  ],
  "full": "transforms.Normalize(mean, std)",
  "short": "채널마다 (값 − 평균) ÷ 표준편차로 숫자 범위를 맞춰요. 사전학습 모델을 쓸 땐 그 모델이 배울 때 쓴 평균·표준편차를 그대로 써야 해요.",
  "analogy": "",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": []
 },
 {
  "term": "증강",
  "aliases": [
   "Augmentation",
   "augmentation",
   "데이터 증강",
   "mosaic"
  ],
  "full": "Data Augmentation (데이터 증강)",
  "short": "사진을 뒤집고, 살짝 돌리고, 밝기를 바꾸는 등 정답이 안 바뀌는 변형으로 학습 예시를 늘리는 기법. 과적합을 줄여요. train에만 쓰고, 정답을 바꾸는 변형(예: 6↔9 회전)은 금지예요.",
  "analogy": "같은 문제를 숫자만 바꿔 여러 번 풀어 보는 것.",
  "first": 11,
  "days": [
   11,
   13,
   15
  ],
  "keyDays": [
   11
  ]
 },
 {
  "term": "eval 모드",
  "aliases": [
   "train 모드"
  ],
  "full": "model.train() / model.eval()",
  "short": "모델을 학습용·평가용 동작으로 바꾸는 스위치. BatchNorm·Dropout처럼 둘 때 동작이 다른 층이 있어서, 평가·추론 전에는 꼭 model.eval()을 불러요.",
  "analogy": "연습 모드와 실전 모드 전환 버튼.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "inference_mode",
  "aliases": [
   "torch.inference_mode()",
   "torch.inference_mode"
  ],
  "full": "torch.inference_mode()",
  "short": "이 블록 안에서는 기울기 기록을 끄는 설정. 평가·추론에는 역전파가 필요 없으니 메모리와 시간을 아껴요.",
  "analogy": "",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "전이학습",
  "aliases": [
   "Transfer Learning",
   "Transfer learning"
  ],
  "full": "Transfer Learning (전이학습)",
  "short": "큰 데이터로 미리 학습한 모델을 가져와, 마지막 Head만 내 문제에 맞게 바꿔 다시 배우는 방법. 데이터가 적어도 빨리, 덜 과적합되게 배워요.",
  "analogy": "이미 공부한 사람의 뇌를 빌려 와서 새 과목 요점만 더 가르치는 것.",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": [
   11,
   14
  ]
 },
 {
  "term": "사전학습",
  "aliases": [
   "Pretrained",
   "pretrained",
   "사전학습 모델"
  ],
  "full": "Pre-training (사전학습)",
  "short": "다른 큰 데이터(예: ImageNet)로 미리 학습해 두는 것. 이렇게 만든 가중치를 내려받아 출발점으로 써요.",
  "analogy": "기초 교양을 미리 다 배워 둔 상태.",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": [
   14
  ]
 },
 {
  "term": "ImageNet",
  "aliases": [
   "IMAGENET1K_V1"
  ],
  "full": "ImageNet (대규모 이미지 데이터셋)",
  "short": "사진 100만 장 이상, 1000개 클래스로 된 유명한 이미지 데이터셋. 많은 사전학습 모델이 이걸로 배웠어요.",
  "analogy": "",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": []
 },
 {
  "term": "ResNet18",
  "aliases": [
   "ResNet",
   "resnet18"
  ],
  "full": "ResNet-18 (Residual Network, 18층)",
  "short": "층 18개짜리 대표적인 CNN 모델. ImageNet 사전학습 가중치를 torchvision에서 바로 받아 전이학습에 써요. 마지막 Head는 model.fc예요.",
  "analogy": "",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": []
 },
 {
  "term": "Fine-tuning",
  "aliases": [
   "미세조정",
   "파인튜닝",
   "Fine-tune"
  ],
  "full": "Fine-tuning (미세조정)",
  "short": "사전학습된 층의 일부 또는 전체를 다시 열어 작은 학습률(lr)로 살짝만 고치며 학습하는 것. 보통 뒤쪽 층(layer4)부터 열어요.",
  "analogy": "이미 잘 맞는 기성복을 내 몸에 맞게 살짝 수선하는 것.",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": [
   11,
   14
  ]
 },
 {
  "term": "Head-only",
  "aliases": [],
  "full": "Head-only 전이학습",
  "short": "Backbone은 전부 얼리고 새 Head만 학습하는 방식. ResNet18·2클래스면 학습할 파라미터가 1,026개뿐이라 빠르고 과적합 위험이 작아요.",
  "analogy": "",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": []
 },
 {
  "term": "Partial",
  "aliases": [
   "부분 미세조정",
   "Partial FT",
   "Partial Fine-tuning"
  ],
  "full": "Partial fine-tuning (부분 미세조정)",
  "short": "뒤쪽 일부 층(예: layer4)과 Head만 열어 학습하는 방식. 연 층은 작은 lr(1e-4), 새 Head는 큰 lr(1e-3)로 따로 줘요.",
  "analogy": "",
  "first": 11,
  "days": [
   11,
   14
  ],
  "keyDays": []
 },
 {
  "term": "워밍업",
  "aliases": [
   "Warm-up",
   "warm-up"
  ],
  "full": "Warm-up (워밍업)",
  "short": "시간을 재기 전에 몇 번 미리 돌려 두는 것. 첫 실행엔 초기화·메모리 준비 시간이 섞여 유난히 느리기 때문이에요.",
  "analogy": "달리기 기록 재기 전에 몸 푸는 것.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "synchronize",
  "aliases": [
   "torch.cuda.synchronize()",
   "torch.cuda.synchronize"
  ],
  "full": "torch.cuda.synchronize() (GPU 작업 끝날 때까지 기다리기)",
  "short": "GPU는 명령만 받아 두고 파이썬은 바로 다음 줄로 넘어가요(비동기). 이걸 시간 재기 전후에 불러야 GPU 계산이 진짜 끝난 시점까지 잴 수 있어요.",
  "analogy": "주문만 넣고 바로 나가지 말고, 음식이 다 나올 때까지 기다렸다가 시간을 재는 것.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "Peak VRAM",
  "aliases": [
   "Peak Memory",
   "max_memory_allocated"
  ],
  "full": "Peak VRAM (GPU 메모리 최대 사용량)",
  "short": "측정 구간에서 GPU 메모리(VRAM)를 가장 많이 쓴 순간의 양. 빨라도 메모리가 모자라면 못 돌리니 시간과 함께 기록해요. CPU에선 N/A로 적어요.",
  "analogy": "",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "perf_counter",
  "aliases": [
   "time.perf_counter()",
   "time.perf_counter"
  ],
  "full": "time.perf_counter() (정밀 시계)",
  "short": "짧은 구간의 시간을 정밀하게 재는 파이썬 시계(초 단위). 시작·끝 값의 차이가 걸린 시간이에요.",
  "analogy": "스톱워치.",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "이동 등변성",
  "aliases": [
   "Translation Equivariance",
   "등변성",
   "이동 불변성",
   "Translation Invariance",
   "등변",
   "Equivariance"
  ],
  "full": "Translation Equivariance (이동 등변성)",
  "short": "입력을 옮기면 출력도 똑같이 옮겨지는 성질. 합성곱이 그래요. 마지막에 자리를 평균 내 버리면 옮겨도 답이 안 바뀌어요(이동 불변성).",
  "analogy": "",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "U-Net",
  "aliases": [
   "UNet"
  ],
  "full": "U-Net",
  "short": "그림을 줄였다가 다시 키우면서, 같은 크기 층끼리 이어 주는 신경망. 칸마다 물체를 맞히는 분할에 많이 써요.",
  "analogy": "",
  "first": 11,
  "days": [
   11
  ],
  "keyDays": []
 },
 {
  "term": "순서 데이터",
  "aliases": [
   "Sequence",
   "시퀀스",
   "순서 모델"
  ],
  "full": "Sequence data (순서 데이터)",
  "short": "값의 순서 자체가 의미를 가지는 데이터. 센서 기록·문장·로그·오디오처럼 순서를 섞으면 뜻이 달라져요.",
  "analogy": "'개가 사람을 물었다'와 '사람이 개를 물었다' — 같은 단어라도 순서가 뜻을 바꿔요.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "시계열",
  "aliases": [
   "Time series"
  ],
  "full": "Time series (시계열)",
  "short": "시간 순서대로 일정 간격으로 쌓인 값. 설비 센서값, 주가, 기온 기록 같은 것이에요. 시간 순서를 유지한 채 train/valid/test를 나눠야 해요.",
  "analogy": "매일 같은 시각에 적은 체온 기록표.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "[B, T, F]",
  "aliases": [
   "BTF",
   "TBF",
   "[T, B, F]"
  ],
  "full": "B(Batch, 개수) · T(Time, 시점 수) · F(Feature, 시점마다 특성 수)",
  "short": "순서 데이터를 담는 Tensor 축 순서. 예: 과거 12개 값으로 다음 값을 맞히는 Window 32개면 [32, 12, 1]. PyTorch 순서 모델 기본값은 [T, B, F]라 batch_first=True로 맞춰요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "시점",
  "aliases": [
   "Time step",
   "time step"
  ],
  "full": "Time step (시점)",
  "short": "순서 안의 한 칸(한 순간). 순서 모델은 시점마다 같은 계산을 반복해요. 시점의 개수가 길이 T예요.",
  "analogy": "만화책의 한 컷.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "Mask",
  "aliases": [
   "마스크",
   "Padding Mask",
   "key_padding_mask",
   "src_key_padding_mask",
   "Attention Mask",
   "attention_mask"
  ],
  "full": "Mask (마스크)",
  "short": "어느 칸을 계산에서 뺄지 표시한 표. Padding Mask는 '여기는 채운 가짜 칸'을 표시해 평균과 Attention에서 빼게 해요. Tokenizer의 attention_mask는 1이 실제 토큰이고, PyTorch의 src_key_padding_mask는 True가 무시라서 뜻이 반대예요.",
  "analogy": "시험지에서 채점하지 않을 칸을 가리는 가림판.",
  "first": 12,
  "days": [
   12,
   20
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "lengths",
  "aliases": [
   "실제 길이"
  ],
  "full": "lengths (샘플별 실제 길이)",
  "short": "Padding을 채우기 전 각 순서의 진짜 길이 목록. 이걸 함께 들고 다녀야 평균·마지막 값을 Padding 없이 계산할 수 있어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "pad_sequence",
  "aliases": [
   "pad_sequence()"
  ],
  "full": "torch.nn.utils.rnn.pad_sequence",
  "short": "길이가 다른 Tensor 여러 개를 가장 긴 길이에 맞춰 0으로 채워 한 묶음 Tensor로 만들어 줘요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "pack_padded_sequence",
  "aliases": [
   "pack_padded_sequence()",
   "PackedSequence",
   "pad_packed_sequence"
  ],
  "full": "torch.nn.utils.rnn.pack_padded_sequence",
  "short": "RNN·LSTM에 '샘플마다 여기까지만 진짜야'를 알려 주는 포장. Padding 칸을 아예 계산하지 않아서 마지막 상태 h_n이 진짜 마지막 시점 값이 돼요. 다시 펼 때는 pad_packed_sequence를 써요.",
  "analogy": "빈칸은 건너뛰고 글자 있는 칸만 읽으라고 표시해 주는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Window",
  "aliases": [
   "Sliding Window",
   "unfold"
  ],
  "full": "Sliding Window (창 자르기)",
  "short": "긴 시계열을 일정 길이 구간으로 잘라 '과거 12개 → 다음 1개' 같은 문제 여러 개로 만드는 것. 창 개수 = 길이 − 창 크기 + 1(한 칸씩 옮길 때).",
  "analogy": "긴 필름을 한 칸씩 밀면서 12컷씩 끊어 보는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Many-to-one",
  "aliases": [],
  "full": "Many-to-one (여러 입력 → 출력 하나)",
  "short": "순서 전체를 읽고 마지막에 클래스나 값 하나를 내는 구조. 예: 문장 감성 분류.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Many-to-many",
  "aliases": [],
  "full": "Many-to-many (여러 입력 → 시점마다 출력)",
  "short": "시점마다 태그·상태·예측을 하나씩 내는 구조. 예: 시점별 상태 표시.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Encoder–Decoder",
  "aliases": [
   "Encoder-Decoder"
  ],
  "full": "Encoder–Decoder (인코더–디코더)",
  "short": "입력 순서를 Encoder가 읽어 요약하고, Decoder가 그 요약으로 길이가 다른 출력 순서를 만드는 구조. 예: 번역.",
  "analogy": "한국어 문장을 듣고 머릿속에 정리한 뒤 영어로 다시 말하는 통역사.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Hidden state",
  "aliases": [
   "hidden state",
   "은닉 상태",
   "h_n",
   "hidden_size"
  ],
  "full": "Hidden state (은닉 상태, h)",
  "short": "지금까지 읽은 입력을 정해진 크기(hidden_size)로 요약한 값. 크기가 고정이라 다 담지 못하고 예측에 필요한 것 위주로 남아요. output은 모든 시점의 h, h_n은 마지막 시점의 h예요.",
  "analogy": "책상 위에 꺼내 둔 메모.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "tanh",
  "aliases": [],
  "full": "Hyperbolic tangent (쌍곡탄젠트 함수)",
  "short": "값을 −1~1 사이로 눌러 주는 활성화 함수. RNN은 같은 계산을 수십 번 반복하니 값이 폭주하지 않게 tanh로 감싸요.",
  "analogy": "아무리 세게 눌러도 일정 높이 이상 안 올라가는 스프링.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "batch_first",
  "aliases": [],
  "full": "batch_first (Batch 축을 맨 앞에 둘지)",
  "short": "True면 입력·출력을 [B, T, F] 순서로, 기본값 False면 [T, B, F]로 다뤄요. 데이터와 설정이 다르면 오류 없이 B와 T가 뒤바뀐 채 계산될 수 있어 위험해요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "양방향",
  "aliases": [
   "bidirectional",
   "Bidirectional"
  ],
  "full": "Bidirectional (양방향)",
  "short": "순서를 앞에서 뒤로, 뒤에서 앞으로 두 번 읽어 합치는 방식. 출력 크기가 2배(2H)가 돼요. 미래 예측에 쓸 땐 예측 시점 이후 값이 입력에 섞이지 않았는지 확인해요.",
  "analogy": "문장을 앞에서도 읽고 뒤에서도 읽어 뜻을 확인하는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "기울기 소실",
  "aliases": [
   "Vanishing gradient",
   "기울기 폭발",
   "Exploding gradient"
  ],
  "full": "Vanishing / Exploding Gradient (기울기 소실·폭발)",
  "short": "역전파가 긴 시간축을 거꾸로 지나며 같은 가중치를 계속 곱해서, 1보다 작으면 기울기가 0에 가까워져(소실) 먼 과거를 못 배우고, 1보다 크면 폭발하는 문제. 예: 0.9⁵⁰ ≈ 0.005.",
  "analogy": "귓속말 전달 게임 — 사람이 많을수록 처음 말이 희미해져요.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "LSTM",
  "aliases": [
   "Long Short-Term Memory",
   "nn.LSTM"
  ],
  "full": "Long Short-Term Memory (장단기 메모리)",
  "short": "RNN에 오래 들고 가는 기억 통로(Cell state c)와 Gate를 더한 모델. 기억을 곱하지 않고 더해서 이어 가니까 긴 순서도 RNN보다 잘 기억해요. 파라미터는 RNN의 4배예요.",
  "analogy": "메모 한 장(RNN)에 더해, 서랍 속 노트를 따로 두고 무엇을 지우고 적을지 정하는 사람.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "Cell state",
  "aliases": [
   "cell state",
   "셀 상태",
   "c_n"
  ],
  "full": "Cell state (셀 상태, c)",
  "short": "LSTM 안에서만 오래 들고 가는 기억 통로. c_t = f ⊙ c_(t−1) + i ⊙ g처럼 '남길 양 + 새로 쓸 양'을 더해 이어 가요. 밖으로 나가는 건 h예요.",
  "analogy": "서랍 속 노트 — 책상 위 메모(h)와 달리 오래 보관해요.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Gate",
  "aliases": [
   "게이트",
   "Forget gate",
   "Input gate",
   "Output gate",
   "forget gate",
   "input gate",
   "output gate"
  ],
  "full": "Gate (게이트: forget · input · output)",
  "short": "정보를 얼마나 통과시킬지 0~1 비율로 정하는 장치. Forget gate는 이전 기억을 얼마나 남길지, Input gate는 새 정보를 얼마나 쓸지, Output gate는 기억 중 얼마나 꺼낼지 정해요. 비율도 학습으로 정해져요.",
  "analogy": "수도꼭지 — 얼마나 열지(0~1)를 조절해요.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Autoencoder",
  "aliases": [
   "오토인코더",
   "AE"
  ],
  "full": "Autoencoder (오토인코더)",
  "short": "입력을 좁은 통로(Latent)로 줄였다가 다시 원래대로 되살리는 모델. 정답이 미래 값이 아니라 입력 자신이에요. 좁은 통로 때문에 데이터의 주요 패턴을 배워요.",
  "analogy": "긴 글을 세 줄로 요약했다가 다시 풀어 쓰는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "Encoder",
  "aliases": [
   "인코더"
  ],
  "full": "Encoder (인코더)",
  "short": "입력을 읽어 더 작은(또는 문맥이 담긴) 표현으로 바꾸는 앞부분. Autoencoder에서는 x를 Latent z로 압축하고, Transformer Encoder는 문맥이 섞인 표현을 만들어요.",
  "analogy": "긴 글을 요약하는 사람.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Decoder",
  "aliases": [
   "디코더"
  ],
  "full": "Decoder (디코더)",
  "short": "Encoder가 만든 요약 표현을 받아 원하는 출력으로 풀어내는 뒷부분. Autoencoder에서는 z를 다시 x̂(재구성)로 되돌려요.",
  "analogy": "요약본을 보고 원래 글을 다시 써 내는 사람.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Latent",
  "aliases": [
   "Latent z",
   "잠재 표현",
   "Latent space",
   "잠재 공간"
  ],
  "full": "Latent representation (잠재 표현, z)",
  "short": "Encoder가 입력을 압축해 만든 가운데의 작은 표현. 너무 넓으면 그대로 베끼기만 하고, 너무 좁으면 중요한 정보까지 잃어요. 칸마다 무슨 뜻인지는 따로 분석해야 해요.",
  "analogy": "긴 글의 세 줄 요약본.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "재구성 오차",
  "aliases": [
   "Reconstruction error",
   "재구성"
  ],
  "full": "Reconstruction error (재구성 오차)",
  "short": "Autoencoder가 되살린 x̂와 원래 입력 x의 차이(보통 MSE). 작을수록 잘 되살린 거예요. 예측 MSE와는 정답·단위가 달라 같은 표에서 비교하지 않아요.",
  "analogy": "요약본으로 다시 쓴 글이 원문과 얼마나 다른지 세는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "이상 후보",
  "aliases": [
   "이상 탐지",
   "Anomaly detection"
  ],
  "full": "Anomaly candidate (이상 후보)",
  "short": "정상 데이터로만 배운 Autoencoder가 잘 못 되살려 재구성 오차가 기준값보다 큰 샘플. 전처리 실수나 낯선 정상 데이터일 수도 있어 '이상'으로 확정하지 않고 점검 후보로만 표시해요.",
  "analogy": "평소와 다른 소리가 나는 기계에 '점검 필요' 딱지를 붙이는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Denoising",
  "aliases": [
   "Denoising Autoencoder"
  ],
  "full": "Denoising Autoencoder (잡음 제거 오토인코더)",
  "short": "입력에만 노이즈를 섞어 넣고, 정답은 깨끗한 원본으로 두어 학습하는 Autoencoder. 노이즈를 걷어 내고 본래 모습을 되살리는 법을 배워요.",
  "analogy": "얼룩진 사진을 보고 깨끗한 원본을 다시 그려 내는 연습.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Attention",
  "aliases": [
   "어텐션",
   "Attention weight"
  ],
  "full": "Attention (어텐션, 주의 집중)",
  "short": "순서대로 전달하는 대신, 모든 위치끼리의 관련도를 한 번에 계산해 필요한 위치를 비율대로 섞는 방법. weight = softmax(Q·Kᵀ/√d), 출력 = weight·V.",
  "analogy": "회의에서 내 질문과 관련 있는 사람 말에 더 귀 기울이는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": [
   12
  ]
 },
 {
  "term": "Query, Key, Value",
  "aliases": [
   "Query",
   "Q·K·V",
   "QKV",
   "Query·Key·Value"
  ],
  "full": "Query · Key · Value (질의 · 열쇠 · 값)",
  "short": "Attention의 세 재료. Query(찾을 정보)와 Key(비교할 위치)를 비교해 얼마나 볼지 비율을 정하고, 그 비율대로 Value(합산할 내용)를 섞어요.",
  "analogy": "회의에서 내 질문(Query)과 관련 있는 사람(Key)일수록 그 사람 말(Value)에 더 귀 기울이는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Self-Attention",
  "aliases": [
   "셀프 어텐션"
  ],
  "full": "Self-Attention (자기 어텐션)",
  "short": "Query·Key·Value를 모두 같은 입력에서 만들어, 한 순서 안의 위치끼리 서로를 보게 하는 Attention. 코드로는 attn(x, x, x).",
  "analogy": "한 문장 안의 단어들이 서로를 보며 '누가 누구와 관련 있나' 확인하는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Multi-head",
  "aliases": [
   "Multi-head Attention",
   "MultiheadAttention",
   "num_heads",
   "nhead"
  ],
  "full": "Multi-head Attention (다중 헤드 어텐션)",
  "short": "Q·K·V를 여러 갈래(head)로 나눠 Attention을 동시에 여러 번 하는 것. head마다 가까운 위치, 같은 종류 등 다른 관계를 따로 봐요. 차원 E가 head 수로 나누어떨어져야 해요.",
  "analogy": "한 문서를 문법 담당, 내용 담당 등 여러 사람이 각자 관점으로 동시에 읽는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "TransformerEncoderLayer",
  "aliases": [
   "Encoder Layer",
   "TransformerEncoder",
   "Transformer Encoder"
  ],
  "full": "nn.TransformerEncoderLayer / nn.TransformerEncoder",
  "short": "Transformer Encoder 한 층 = Self-Attention + Feedforward, 각각 뒤에 Residual과 LayerNorm. 입력·출력 크기 [B, T, E]가 같아서 TransformerEncoder로 여러 층을 쌓아요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Position Embedding",
  "aliases": [
   "Positional encoding",
   "Positional Encoding",
   "Position Encoding",
   "위치 정보",
   "위치 인코딩",
   "위치 벡터",
   "position embedding"
  ],
  "full": "Position Embedding / Encoding (위치 정보)",
  "short": "토큰 벡터에 '몇 번째 자리인가'를 더해 주는 벡터. Attention은 순서를 모르기 때문에 꼭 필요해요. 사인, 코사인 고정 벡터, 학습하는 벡터(이때는 입력 길이가 max_len을 넘으면 안 돼요), 자리에 따라 Q와 K를 돌리는 RoPE가 있어요.",
  "analogy": "카드마다 순서 번호 스티커를 붙여 두는 것.",
  "first": 12,
  "days": [
   12,
   20
  ],
  "keyDays": []
 },
 {
  "term": "Causal Mask",
  "aliases": [
   "attn_mask",
   "is_causal",
   "torch.triu"
  ],
  "full": "Causal Mask (인과 마스크)",
  "short": "다음 토큰을 예측할 때 미래 위치를 못 보게 가리는 Mask. 미래를 보면 정답을 미리 보는 셈이라서요.",
  "analogy": "시험 볼 때 다음 장을 넘겨 보지 못하게 하는 것.",
  "first": 12,
  "days": [
   12,
   20
  ],
  "keyDays": [
   20
  ]
 },
 {
  "term": "토큰",
  "aliases": [
   "Token",
   "토큰"
  ],
  "full": "Token (토큰)",
  "short": "언어 모델이 다루는 글 조각. 띄어쓰기 단어와 같지 않아서 '실습'이 '실'+'##습' 두 토큰이 되기도 해요. Transformer 입력의 한 자리가 토큰 하나이고, Context 한도와 요금의 단위예요.",
  "analogy": "문장을 자른 레고 블록 한 개.",
  "first": 12,
  "days": [
   12,
   20
  ],
  "keyDays": [
   20
  ]
 },
 {
  "term": "Residual",
  "aliases": [
   "잔차 연결",
   "Residual connection"
  ],
  "full": "Residual connection (잔차 연결)",
  "short": "층의 입력을 변환 결과에 그대로 더해 주는 지름길(입력 + 변환 결과). 기울기가 이 길로 층을 건너 흘러서 여러 층을 쌓아도 학습이 돼요.",
  "analogy": "계단 옆에 놓인 엘리베이터 — 바로 오르내릴 길이 하나 더 있는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "LayerNorm",
  "aliases": [
   "Layer Normalization",
   "layer_norm_eps"
  ],
  "full": "Layer Normalization (층 정규화)",
  "short": "위치 하나 안의 Feature 값들끼리 평균·크기를 맞추는 정규화. 다른 샘플과 묶지 않아서 길이·Padding이 제각각인 순서 데이터에 잘 맞아요(BatchNorm은 여러 샘플을 묶어 정규화).",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Feedforward",
  "aliases": [
   "FFN",
   "Feed-forward",
   "dim_feedforward",
   "Feed-Forward",
   "Feed Forward Network"
  ],
  "full": "Feedforward Network (피드포워드 층)",
  "short": "Transformer 층 안에서 위치마다 따로 적용하는 작은 Linear–활성화–Linear 망. Attention이 위치끼리 섞었다면, FFN은 각 위치 안을 변환해요. dim_feedforward는 중간 크기(기본 2048)예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12,
   20
  ],
  "keyDays": []
 },
 {
  "term": "d_model",
  "aliases": [
   "embed_dim"
  ],
  "full": "d_model / embed_dim (임베딩 차원 E)",
  "short": "Transformer에서 위치 하나를 나타내는 벡터의 길이 E. head 수(nhead)로 나누어떨어져야 해요(예: 16 ÷ 4 = head당 4).",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "O(T²)",
  "aliases": [
   "O(T)"
  ],
  "full": "Big-O 표기 (길이에 따른 계산량)",
  "short": "길이 T가 늘 때 계산량이 어떻게 늘어나는지 나타낸 표기. RNN·LSTM은 O(T)(길이 2배 → 2배), Attention은 모든 위치 쌍을 비교해서 O(T²)(길이 2배 → 4배)예요.",
  "analogy": "반 학생이 2배가 되면 출석 부르기는 2배, 서로 악수하기는 약 4배.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "생성 모델",
  "aliases": [
   "Generative Model",
   "generative"
  ],
  "full": "Generative Model (생성 모델)",
  "short": "데이터가 어떻게 생겼는지 배워서, 그 데이터를 닮은 새 데이터를 만드는 모델. VAE, GAN, Flow, Diffusion, LLM이 모두 여기에 들어가요.",
  "analogy": "많은 얼굴 사진을 보고 세상에 없는 얼굴을 그리는 화가.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "VAE",
  "aliases": [
   "Variational Autoencoder",
   "변분 오토인코더",
   "ELBO",
   "재파라미터화",
   "reparameterization"
  ],
  "full": "Variational Autoencoder",
  "short": "encoder가 데이터를 잠재 공간의 작은 분포로 보내고, decoder가 되살리는 생성 모델. 잠재 공간을 표준정규분포 쪽으로 당겨서, 아무 점이나 뽑아 새 데이터를 만들 수 있어요. 손실은 되살리기 오차 + KL 항(= −ELBO).",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "GAN",
  "aliases": [
   "Generative Adversarial Network",
   "적대적 생성 신경망",
   "모드 붕괴",
   "mode collapse",
   "WGAN"
  ],
  "full": "Generative Adversarial Network",
  "short": "새 데이터를 만드는 G와, 진짜와 가짜를 가려내는 D가 시합하며 배우는 생성 모델. 그럴듯한 결과를 잘 만들지만 학습이 불안정하고, 일부 모습만 만드는 모드 붕괴가 생기기 쉬워요.",
  "analogy": "위조지폐범과 감별사의 시합.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Normalizing Flow",
  "aliases": [
   "Flow",
   "결합층",
   "coupling layer",
   "RealNVP",
   "변수 바꾸기 공식"
  ],
  "full": "Normalizing Flow",
  "short": "정규분포의 점을 되돌릴 수 있는 변환으로 여러 번 구부려 데이터 모양을 만드는 생성 모델. 변환이 되돌릴 수 있어서 데이터의 확률을 정확히 계산할 수 있어요.",
  "analogy": "고무판에 물감을 고르게 칠하고 늘이고 비틀어 원하는 무늬를 만드는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Diffusion",
  "aliases": [
   "Diffusion Model",
   "확산 모델",
   "DDPM",
   "DDIM",
   "classifier-free guidance"
  ],
  "full": "Diffusion Model (확산 모델)",
  "short": "데이터에 잡음을 조금씩 섞어 완전한 잡음으로 만드는 과정을 정해 두고, 신경망이 섞인 잡음을 맞히게 배우는 생성 모델. 만들 때는 순수한 잡음에서 한 걸음씩 걷어내요. 품질이 좋지만 걸음 수만큼 느려요.",
  "analogy": "모래 그림이 바람에 흩어지는 걸 거꾸로 돌려 보기.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "KL 발산",
  "aliases": [
   "KL Divergence",
   "Kullback-Leibler",
   "KL"
  ],
  "full": "Kullback-Leibler Divergence",
  "short": "두 확률분포가 얼마나 다른지 재는 값. 같으면 0이고 늘 0 이상이에요. VAE의 손실, 교차 엔트로피와 엔트로피의 차이로 나와요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "FID",
  "aliases": [
   "Fréchet Inception Distance"
  ],
  "full": "Fréchet Inception Distance",
  "short": "만든 그림과 진짜 그림을 미리 학습한 CNN의 특징으로 바꿔, 두 특징 분포의 거리를 잰 값. 작을수록 좋아요. 그림 생성 모델의 표준 지표예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "GNN",
  "aliases": [
   "Graph Neural Network",
   "그래프 신경망",
   "GCN",
   "Graph Convolutional Network",
   "GAT"
  ],
  "full": "Graph Neural Network",
  "short": "노드마다 이웃의 값을 모아 자기 값을 고치기를 층마다 반복하는 신경망. 모든 노드에 같은 가중치를 써서 그래프 크기와 번호 매기기에 상관없이 동작해요. GCN은 정규화한 합으로, GAT는 Attention으로 모아요.",
  "analogy": "친구들 의견을 듣고 내 생각을 조금씩 고치기.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "인접 행렬",
  "aliases": [
   "Adjacency Matrix",
   "adjacency"
  ],
  "full": "Adjacency Matrix (인접 행렬)",
  "short": "노드 수 × 노드 수 표. i번과 j번이 연결됐으면 A[i, j] = 1. 방향 없는 그래프면 대각선을 기준으로 대칭이에요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "과평활",
  "aliases": [
   "Oversmoothing",
   "over-smoothing"
  ],
  "full": "Oversmoothing (과평활)",
  "short": "GNN 층을 너무 많이 쌓아 이웃 모으기를 반복하면, 모든 노드의 값이 비슷해져서 구별할 수 없게 되는 현상.",
  "analogy": "같은 소문을 계속 돌리면 모두가 같은 이야기를 하게 되는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "강화학습",
  "aliases": [
   "Reinforcement Learning",
   "RL"
  ],
  "full": "Reinforcement Learning",
  "short": "정답 대신, 해 본 행동에 대한 보상(점수)만 보고 앞으로 받을 보상의 합이 커지도록 행동 규칙을 배우는 방법.",
  "analogy": "칭찬과 꾸중만으로 강아지가 재주를 배우는 것.",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "MDP",
  "aliases": [
   "마르코프 결정 과정",
   "Markov Decision Process",
   "마르코프 성질",
   "POMDP"
  ],
  "full": "Markov Decision Process",
  "short": "상태, 행동, 전이 확률, 보상으로 순서 있는 의사결정을 적는 틀. 다음 일이 지금 상태와 행동에만 달려 있다고(마르코프 성질) 가정해요. 상태를 일부만 보면 POMDP예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "할인율",
  "aliases": [
   "discount factor",
   "γ",
   "할인 수익",
   "수익"
  ],
  "full": "Discount Factor (할인율)",
  "short": "나중 보상을 지금 보상보다 얼마나 덜 칠지 정하는 0~1의 값 γ. 수익은 r₀ + γr₁ + γ²r₂ + ...예요. 문제 정의의 일부라 바꾸면 최적 정책도 달라져요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "가치 함수",
  "aliases": [
   "Value Function",
   "상태 가치",
   "행동 가치",
   "V^π",
   "Q^π",
   "Q 함수"
  ],
  "full": "Value Function",
  "short": "정책을 따를 때 그 상태(V) 또는 그 상태에서 그 행동을 먼저 한 뒤(Q) 평균적으로 받을 수익.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "벨만 방정식",
  "aliases": [
   "Bellman equation",
   "벨만 최적 방정식"
  ],
  "full": "Bellman Equation",
  "short": "가치 = 이번 보상 + γ × 다음 상태의 가치, 라는 자기 자신을 다시 부르는 식. max를 넣으면 최적 가치를 정하는 벨만 최적 방정식이 돼요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "동적 계획법",
  "aliases": [
   "Dynamic Programming",
   "가치 반복",
   "정책 반복",
   "Value Iteration",
   "Policy Iteration"
  ],
  "full": "Dynamic Programming (강화학습)",
  "short": "전이 확률과 보상을 다 알 때 벨만 방정식을 되풀이해 최적 가치와 정책을 계산하는 방법. 가치 반복과 정책 반복이 있어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "TD 학습",
  "aliases": [
   "시간차 학습",
   "Temporal Difference",
   "TD(0)",
   "TD 오차",
   "부트스트래핑"
  ],
  "full": "Temporal-Difference Learning",
  "short": "판이 끝나기를 기다리지 않고 한 걸음 뒤의 보상과 다음 상태의 짐작 가치로 지금 가치를 바로 고치는 방법. 고치는 양이 TD 오차예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Q-learning",
  "aliases": [
   "Q 러닝",
   "off-policy"
  ],
  "full": "Q-learning",
  "short": "다음 상태에서 가장 좋은 행동의 값(max Q)을 목표로 Q를 고치는 TD 방법. 행동은 탐색하며 해도 최적 정책의 값을 배워요(off-policy).",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "SARSA",
  "aliases": [
   "on-policy"
  ],
  "full": "SARSA",
  "short": "다음에 실제로 고른 행동의 Q를 목표로 고치는 TD 방법. 탐색까지 포함한 지금 행동 방식의 값을 배워요(on-policy).",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "ε-greedy",
  "aliases": [
   "epsilon-greedy",
   "입실론 그리디",
   "탐색과 활용",
   "exploration-exploitation"
  ],
  "full": "ε-greedy",
  "short": "ε 확률로 아무 행동이나 해 보고(탐색), 나머지는 지금 가장 좋아 보이는 행동을 하는(활용) 규칙.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "멀티암드 밴딧",
  "aliases": [
   "Multi-armed Bandit",
   "밴딧",
   "bandit"
  ],
  "full": "Multi-armed Bandit",
  "short": "평균을 모르는 슬롯머신 여러 대 중 무엇을 당길지 반복해서 고르는 문제. 상태가 하나뿐인 가장 단순한 강화학습이에요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "DQN",
  "aliases": [
   "Deep Q-Network",
   "경험 재생",
   "Experience Replay",
   "타깃 네트워크",
   "Target Network",
   "Double DQN"
  ],
  "full": "Deep Q-Network",
  "short": "Q를 신경망으로 근사한 Q-learning. 겪은 경험을 버퍼에 쌓아 무작위로 뽑아 배우고(경험 재생), 목표 값은 가끔만 복사하는 별도 신경망으로 계산해(타깃 네트워크) 학습을 안정시켜요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "액터-크리틱",
  "aliases": [
   "Actor-Critic",
   "A2C",
   "advantage",
   "이득",
   "GAE",
   "비평가"
  ],
  "full": "Actor-Critic",
  "short": "정책(행위자)과 가치(비평가)를 함께 배워, 비평가가 잰 이득(평소보다 얼마나 나았나)으로 행위자를 고치는 방법.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "PPO",
  "aliases": [
   "Proximal Policy Optimization",
   "clip"
  ],
  "full": "Proximal Policy Optimization",
  "short": "같은 기록으로 여러 번 배우되, 새 정책이 옛 정책보다 일정 비율(보통 20%) 넘게 바뀐 몫은 점수에 넣지 않아 한 번에 크게 바뀌지 않게 하는 정책 경사 방법.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "내시 균형",
  "aliases": [
   "Nash Equilibrium",
   "최적 응답",
   "Best Response"
  ],
  "full": "Nash Equilibrium",
  "short": "모두가 서로에게 최적 응답이라, 아무도 혼자 정책을 바꿔 더 받을 수 없는 상태. 행동을 섞는 정책까지 넣으면 모든 유한 게임에 있어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "미니맥스",
  "aliases": [
   "Minimax",
   "maxmin",
   "게임 값",
   "제로섬"
  ],
  "full": "Minimax",
  "short": "두 명의 제로섬 게임에서, 상대가 최악으로 나와도 보장되는 값을 최대로 하는 정책. 그 값(게임 값)은 하나로 정해지고 선형 계획으로 풀려요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "상관 균형",
  "aliases": [
   "Correlated Equilibrium",
   "거친 상관 균형",
   "Coarse Correlated Equilibrium"
  ],
  "full": "Correlated Equilibrium",
  "short": "바깥에서 결합 행동을 뽑아 각자에게 자기 몫만 추천할 때, 추천을 따르는 게 늘 최적인 상태. 내시 균형을 포함하고 선형 계획으로 계산돼요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "파레토 최적",
  "aliases": [
   "Pareto Optimal",
   "사회 후생"
  ],
  "full": "Pareto Optimality",
  "short": "누구 하나를 손해 보게 하지 않고는 아무도 더 나아질 수 없는 결과. 사회 후생은 모두의 보상 합이에요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "후회 매칭",
  "aliases": [
   "Regret Matching",
   "후회",
   "regret",
   "후회 없음",
   "가상 플레이",
   "Fictitious Play"
  ],
  "full": "Regret Matching",
  "short": "\"그때 다른 행동을 했으면\"의 아쉬움(후회)이 큰 행동을 그 비율만큼 자주 고르는 반복 학습. 평균 후회가 0으로 가요. 가상 플레이는 상대의 지금까지 비율에 최적 응답을 내는 방법이에요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "다중 에이전트 강화학습",
  "aliases": [
   "MARL",
   "Multi-Agent Reinforcement Learning",
   "독립 학습",
   "중앙 학습",
   "비정상성",
   "신용 할당"
  ],
  "full": "Multi-Agent Reinforcement Learning",
  "short": "여럿이 같은 환경에서 동시에 배우는 강화학습. 상대도 바뀌어 환경이 계속 바뀌는 비정상성, 팀 보상을 누구 덕인지 나누는 신용 할당, 결합 행동이 곱으로 느는 규모 문제가 있어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "CTDE",
  "aliases": [
   "중앙 학습 분산 실행",
   "Centralized Training Decentralized Execution",
   "중앙 비평가",
   "MADDPG",
   "MAPPO",
   "COMA"
  ],
  "full": "Centralized Training with Decentralized Execution",
  "short": "학습할 때만 모두의 정보를 함께 쓰고, 실행할 때는 각자 자기 관측만으로 움직이는 방식.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "가치 분해",
  "aliases": [
   "Value Decomposition",
   "VDN",
   "QMIX",
   "IGM"
  ],
  "full": "Value Decomposition",
  "short": "팀 Q를 에이전트별 Q의 합(VDN)이나 단조 함수(QMIX)로 나눠 배워서, 각자 자기 Q의 최대를 고르면 팀에도 최선이 되게 하는 방법.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "셀프 플레이",
  "aliases": [
   "Self-play",
   "PSRO",
   "AlphaZero",
   "MCTS",
   "몬테카를로 트리 탐색"
  ],
  "full": "Self-play",
  "short": "자기 자신이나 지난 버전들과 겨루며 배우는 방법. AlphaZero는 몬테카를로 트리 탐색과 셀프 플레이로, PSRO는 여러 버전 정책의 모음에 대한 최적 응답을 계속 더해 가며 배워요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "정책 경사",
  "aliases": [
   "Policy Gradient",
   "REINFORCE"
  ],
  "full": "Policy Gradient",
  "short": "정책 신경망을 수익이 커지는 방향으로 직접 고치는 방법. 기울기는 log 확률의 기울기 × 수익의 평균이에요. 수익에서 평균 같은 기준값(베이스라인)을 빼면 덜 흔들려요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "협업 필터링",
  "aliases": [
   "Collaborative Filtering",
   "CF"
  ],
  "full": "Collaborative Filtering",
  "short": "다른 사람들의 이용 기록으로 추천하는 방법. 나와 비슷하게 본 사람이 본 것(사용자 기반), 내가 본 것과 함께 자주 보인 것(아이템 기반)을 골라요. 아이템 내용은 몰라도 돼요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "암묵적 피드백",
  "aliases": [
   "Implicit Feedback"
  ],
  "full": "Implicit Feedback",
  "short": "별점처럼 직접 말한 평가가 아니라 클릭, 구매, 재생처럼 행동으로 남은 기록. 본 것은 알지만, 안 본 것이 싫어서인지 몰라서인지는 알 수 없어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "NDCG",
  "aliases": [
   "NDCG@10",
   "nDCG"
  ],
  "full": "Normalized Discounted Cumulative Gain",
  "short": "추천 목록의 순서까지 보는 지표. 맞힌 아이템이 위에 있을수록 크게 쳐 주고(1/log₂(순위+1)), 가장 잘 줄 세웠을 때의 값으로 나눠 0~1로 만들어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "BPR",
  "aliases": [
   "Bayesian Personalized Ranking"
  ],
  "full": "Bayesian Personalized Ranking",
  "short": "본 아이템의 점수가 안 본 아이템보다 높아지도록 사용자 벡터와 아이템 벡터를 배우는 손실. 점수 자체가 아니라 순서를 맞혀요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "행렬 분해",
  "aliases": [
   "Matrix Factorization",
   "MF"
  ],
  "full": "Matrix Factorization",
  "short": "사용자 × 아이템 표를 사용자 벡터와 아이템 벡터의 곱으로 근사하는 방법. 벡터의 각 칸이 장르 같은 숨은 취향을 담게 돼요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "EASE",
  "aliases": [],
  "full": "Embarrassingly Shallow Autoencoder",
  "short": "아이템 × 아이템 가중치 하나로 \"이걸 봤으면 저것도\"를 배우는 추천 모델. 대각선을 0으로 묶은 릿지 회귀라 닫힌 식 한 번으로 풀려요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "LightGCN",
  "aliases": [],
  "full": "Light Graph Convolution Network",
  "short": "사용자와 아이템을 노드, 이용 기록을 선으로 둔 그래프에서 이웃의 벡터를 몇 번 모아 평균 내는 추천 모델. GNN에서 가중치와 활성화 함수를 뺐어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "콜드 스타트",
  "aliases": [
   "Cold Start"
  ],
  "full": "Cold Start",
  "short": "기록이 거의 없는 새 사용자나 새 아이템이라 협업 필터링이 잘 안 되는 문제. 인기순, 내용 정보, 처음에 취향 묻기로 메워요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "인기 편향",
  "aliases": [
   "Popularity Bias"
  ],
  "full": "Popularity Bias",
  "short": "추천이 이미 인기 있는 아이템에 몰리는 경향. 데이터가 인기 아이템에 많아서 생기고, 추천이 그걸 더 키워요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "평생 학습",
  "aliases": [
   "지속 학습",
   "Continual Learning",
   "Lifelong Learning"
  ],
  "full": "Continual Learning",
  "short": "새 데이터나 새 일을 차례로 배우면서 예전에 배운 것을 잊지 않게 하는 학습. 매번 처음부터 다시 학습하지 않는 게 목표예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "파국적 망각",
  "aliases": [
   "Catastrophic Forgetting"
  ],
  "full": "Catastrophic Forgetting",
  "short": "새 일을 배우는 동안 같은 가중치가 덮어써져 예전 일을 갑자기 크게 잊는 현상.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "리플레이",
  "aliases": [
   "Replay",
   "기억 버퍼"
  ],
  "full": "Replay",
  "short": "예전 데이터를 조금 저장해 두고 새 데이터와 섞어 배우는 평생 학습 방법. 단순하지만 강해요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "EWC",
  "aliases": [
   "Elastic Weight Consolidation"
  ],
  "full": "Elastic Weight Consolidation",
  "short": "예전 일에 중요한 가중치(Fisher 정보가 큰 것)가 멀리 움직이면 벌점을 줘서 덜 잊게 하는 방법. 예전 데이터를 저장하지 않아도 돼요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Fisher 정보",
  "aliases": [
   "Fisher Information"
  ],
  "full": "Fisher Information",
  "short": "가중치를 조금 바꿨을 때 모델의 출력 분포가 얼마나 흔들리나. log 확률의 기울기 제곱의 평균으로 어림해요. 클수록 그 일에 중요한 가중치예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "머신 언러닝",
  "aliases": [
   "Machine Unlearning",
   "언러닝"
  ],
  "full": "Machine Unlearning",
  "short": "학습한 데이터의 일부를 모델에서 지우는 일. 그 데이터 없이 처음부터 다시 학습한 모델과 구별되지 않게, 그보다 싸게 하는 게 목표예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "작업 벡터",
  "aliases": [
   "Task Vector"
  ],
  "full": "Task Vector",
  "short": "어떤 일로 미세조정한 가중치에서 원래 가중치를 뺀 차이. 더하면 그 능력이 생기고, 빼면 그 지식이 약해져요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "MinHash",
  "aliases": [],
  "full": "MinHash",
  "short": "두 집합이 얼마나 겹치는지(Jaccard)를 짧은 지문으로 어림하는 방법. 해시마다 가장 작은 값만 남기면, 두 집합의 그 값이 같을 확률이 Jaccard 유사도예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "LSH",
  "aliases": [
   "Locality Sensitive Hashing"
  ],
  "full": "Locality Sensitive Hashing",
  "short": "비슷한 것끼리 같은 칸에 들어가게 하는 해시. 모든 짝을 비교하지 않고 같은 칸에 든 짝만 후보로 봐요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "Jaccard 유사도",
  "aliases": [
   "Jaccard"
  ],
  "full": "Jaccard Similarity",
  "short": "두 집합의 겹치는 원소 수 ÷ 합친 원소 수. 0이면 하나도 안 겹치고 1이면 같아요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "압축률",
  "aliases": [
   "Compression Rate"
  ],
  "full": "Compression Rate",
  "short": "토크나이저가 같은 글을 몇 개의 토큰으로 바꾸나. 토큰 하나가 담는 글자 수로 재고, 높을수록 학습과 추론이 싸져요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "데이터 혼합비",
  "aliases": [
   "Data Mixture",
   "데이터 섞기"
  ],
  "full": "Data Mixture",
  "short": "학습 데이터를 분야(웹, 코드, 수학, 언어)마다 어떤 비율로 섞을지. 모델의 능력과 토크나이저의 압축률이 함께 바뀌어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "GLEU",
  "aliases": [],
  "full": "Generalized Language Evaluation Understanding",
  "short": "맞춤법 고치기를 채점하는 n-gram 지표. BLEU처럼 정답과 겹치는 조각을 세되, 원문에 있었지만 정답에는 없는 조각(고쳐야 했던 곳)이 답에 남아 있으면 벌점을 줘요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "n-gram",
  "aliases": [
   "엔그램"
  ],
  "full": "n-gram",
  "short": "글에서 연속한 n개의 조각(글자나 단어). BLEU, ROUGE 같은 지표는 답과 정답이 같은 n-gram을 얼마나 함께 가졌나로 채점해요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "여러 정답 채점",
  "aliases": [
   "Multi-Reference Evaluation",
   "다중 참조 평가"
  ],
  "full": "Multi-Reference Evaluation",
  "short": "맞는 답이 여러 개인 일에서 정답을 여럿 두고 채점하기. 정답별 점수의 최댓값, 평균, 가중 평균을 쓰거나 정답들의 n-gram 횟수를 합쳐 한 정답처럼 써요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "SIMD",
  "aliases": [
   "Single Instruction Multiple Data"
  ],
  "full": "Single Instruction, Multiple Data",
  "short": "명령 하나로 레지스터 안의 여러 칸을 한꺼번에 계산하는 CPU 기능. 256비트 레지스터면 float64 4개, int8 32개를 동시에 비교하거나 더해요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "AVX2",
  "aliases": [
   "AVX",
   "AVX-512",
   "NEON"
  ],
  "full": "Advanced Vector Extensions",
  "short": "인텔과 AMD CPU의 SIMD 명령 모음. AVX2는 256비트, AVX-512는 512비트 레지스터를 써요. ARM CPU에는 128비트 NEON이 있어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "벡터화",
  "aliases": [
   "Vectorization"
  ],
  "full": "Vectorization",
  "short": "원소마다 도는 반복문을 배열 전체에 한 번에 하는 연산으로 바꾸는 것. NumPy의 배열 연산은 속에서 C 반복문과 SIMD로 돌아서 파이썬 반복문보다 수십 배 빨라요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "캐시",
  "aliases": [
   "CPU 캐시",
   "Cache",
   "L1",
   "L2",
   "L3"
  ],
  "full": "CPU Cache",
  "short": "CPU 안에 있는 작고 빠른 메모리. 자주 쓰는 데이터를 RAM보다 훨씬 빨리 꺼내요. 데이터가 캐시 크기를 넘으면 RAM에서 읽느라 느려져요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "캐시 줄",
  "aliases": [
   "Cache Line"
  ],
  "full": "Cache Line",
  "short": "CPU가 메모리를 한 번에 가져오는 덩어리(보통 64바이트). 데이터가 붙어 있으면 한 덩어리를 다 쓰고, 건너뛰며 읽으면 대부분 버려요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "분기 예측",
  "aliases": [
   "Branch Prediction"
  ],
  "full": "Branch Prediction",
  "short": "CPU가 if의 결과를 미리 짐작해 다음 명령을 먼저 실행하는 기능. 데이터가 무작위면 자주 틀려서 느려져요. 마스크로 양쪽을 다 계산하고 고르면 이 문제가 없어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "추론 모델",
  "aliases": [
   "LRM",
   "Large Reasoning Model",
   "Reasoning Model"
  ],
  "full": "Large Reasoning Model",
  "short": "답하기 전에 긴 생각(중간 풀이)을 쓰도록 학습한 LLM. 생각 SFT와 검증 가능한 보상의 강화학습으로 만들어요. o1, DeepSeek-R1, Olmo 3 Think가 예예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "검증 가능한 보상",
  "aliases": [
   "RLVR",
   "Verifiable Reward"
  ],
  "full": "Reinforcement Learning with Verifiable Rewards",
  "short": "정답을 기계로 확인할 수 있는 문제(수학, 코드)에서 맞으면 1, 틀리면 0을 보상으로 주는 강화학습. 사람이 점수를 매기지 않아도 돼요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "GRPO",
  "aliases": [
   "Group Relative Policy Optimization"
  ],
  "full": "Group Relative Policy Optimization",
  "short": "같은 문제에 답을 여러 개 뽑아, 그룹 평균보다 나은 답은 밀고 못한 답은 누르는 정책 경사 방법. 비평가 신경망이 필요 없어요. 답이 모두 맞거나 모두 틀리면 신호가 0이에요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "pass@k",
  "aliases": [
   "pass at k"
  ],
  "full": "pass@k",
  "short": "답을 k번 뽑아 한 번이라도 맞으면 푼 것으로 치는 비율. pass@1과의 차이가 강화학습으로 끌어올릴 수 있는 여지예요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "단계별 보상",
  "aliases": [
   "과정 보상",
   "Process Reward",
   "PRM"
  ],
  "full": "Process Reward",
  "short": "풀이의 중간 단계마다 맞았는지 점수를 주는 보상. 답만 채점하는 결과 보상보다 어디가 틀렸는지 잘 알려 줘서, 신호가 드물 때 특히 도움이 돼요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "생각 SFT",
  "aliases": [
   "Thinking SFT"
  ],
  "full": "Thinking Supervised Fine-Tuning",
  "short": "잘 푸는 모델이 쓴 생각과 답을 따라 배우게 하는 미세조정. 추론 모델 강화학습의 출발점을 만들어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "신호 대 잡음비",
  "aliases": [
   "SNR",
   "Signal-to-Noise Ratio"
  ],
  "full": "Signal-to-Noise Ratio",
  "short": "평가에서는 모델끼리 점수 차이(신호)를 같은 모델의 체크포인트끼리 흔들림(잡음)으로 나눈 값. 클수록 \"이 모델이 낫다\"를 믿을 수 있어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "체크포인트",
  "aliases": [],
  "full": "Checkpoint",
  "short": "도중에 저장해 둔 상태. 모델 학습에서는 가중치 사본을 뜻하고, 이어서 학습하거나 가장 좋았던 때로 되돌릴 때 써요. LangGraph에서는 노드가 끝날 때마다 저장한 표를 뜻하고, 멈춘 자리부터 이어 갈 때 써요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "창발",
  "aliases": [
   "Emergence",
   "Emergent Ability"
  ],
  "full": "Emergent Ability",
  "short": "작은 모델에서는 거의 없다가 계산량이 어느 규모를 넘으면 나타나는 능력. 그 전에는 평가 점수가 찍는 수준이라 진척을 볼 수 없어요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "macro 평균",
  "aliases": [
   "Macro Average",
   "매크로 평균"
  ],
  "full": "Macro Average",
  "short": "묶음(또는 클래스)마다 평균을 낸 뒤, 묶음끼리 같은 무게로 다시 평균 내기. 항목이 많은 묶음이 전체를 독차지하지 않게 해요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "코드 스위칭",
  "aliases": [
   "Code-Switching",
   "Code Switching",
   "코드 전환"
  ],
  "full": "Code-Switching",
  "short": "한 대화나 문장 안에서 언어를 바꿔 쓰는 것. \"RAG는 Chunking을 먼저 해요\"처럼 한국어 뼈대에 영어 단어가 끼어드는 꼴이 흔해요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "주언어",
  "aliases": [
   "Matrix Language",
   "삽입 언어",
   "Embedded Language"
  ],
  "full": "Matrix Language",
  "short": "코드 스위칭된 문장의 문법 뼈대를 이루는 언어. 끼어든 언어는 삽입 언어라고 해요. 섞인 질문에는 보통 주언어로 답해야 자연스러워요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "교차 언어 일관성",
  "aliases": [
   "Cross-lingual Consistency"
  ],
  "full": "Cross-lingual Consistency",
  "short": "같은 질문을 다른 언어로 물어도 같은 답을 내는 정도. 언어별 정확도가 비슷해도 서로 다른 문제를 맞힐 수 있어서 따로 재요.",
  "analogy": "",
  "first": 12,
  "days": [
   12
  ],
  "keyDays": []
 },
 {
  "term": "픽셀",
  "aliases": [
   "Pixel"
  ],
  "full": "Pixel (화소)",
  "short": "사진을 이루는 가장 작은 칸 하나. 위치 (y, x)마다 숫자가 들어 있고, 컬러면 칸 하나에 숫자 3개(B, G, R)가 있어요.",
  "analogy": "모자이크 그림의 타일 한 조각.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": [
   13
  ]
 },
 {
  "term": "BGR",
  "aliases": [],
  "full": "Blue, Green, Red (색 순서)",
  "short": "OpenCV(imread)가 색을 저장하는 순서. 보통 쓰는 RGB와 순서가 반대라서, Matplotlib 등으로 넘길 땐 cvtColor로 RGB로 바꿔야 빨강↔파랑이 안 뒤바뀌어요.",
  "analogy": "같은 주소를 '시·구·동'으로 쓰느냐 '동·구·시'로 쓰느냐의 차이.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": [
   13
  ]
 },
 {
  "term": "RGB",
  "aliases": [],
  "full": "Red, Green, Blue (색 순서)",
  "short": "빨강·초록·파랑 순서로 색을 적는 방식. Matplotlib·PIL·사전학습 모델은 RGB를 기대해요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "uint8",
  "aliases": [],
  "full": "unsigned 8-bit integer (부호 없는 8비트 정수)",
  "short": "0~255만 담을 수 있는 숫자 자료형. 이미지 기본 형식이라, 그냥 더하면 255를 넘쳐 0 쪽으로 되돌아갈 수 있어요(250+30 → 24).",
  "analogy": "255까지만 있는 계량기 — 넘으면 다시 0부터 돈다.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": [
   13
  ]
 },
 {
  "term": "Gray",
  "aliases": [
   "Grayscale",
   "회색조"
  ],
  "full": "Grayscale (회색조)",
  "short": "색 3개를 섞어 밝기 하나로 만든 1채널 이미지. 경계·이진화는 밝기만 있으면 되어서 보통 Gray로 바꾼 뒤 처리해요.",
  "analogy": "컬러 사진을 흑백 복사기로 복사한 것.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": [
   13
  ]
 },
 {
  "term": "색공간",
  "aliases": [
   "Color space"
  ],
  "full": "Color space",
  "short": "색을 숫자로 나타내는 방식(BGR, RGB, Gray, HSV 등). 정답이 있는 게 아니라 목적에 맞게 골라요.",
  "analogy": "같은 장소를 주소로도, 위도·경도로도 적을 수 있는 것.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "HSV",
  "aliases": [],
  "full": "Hue, Saturation, Value (색상·채도·명도)",
  "short": "색을 색 종류(H)·진하기(S)·밝기(V)로 나눠 적는 방식. 조명이 바뀌어도 H는 비교적 그대로라 특정 색을 골라낼 때 좋아요. OpenCV에선 H가 0~179.",
  "analogy": "'무슨 색인지'와 '얼마나 밝은지'를 따로 적은 물감 이름표.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Resize",
  "aliases": [
   "resize"
  ],
  "full": "Resize (크기 바꾸기)",
  "short": "이미지 크기를 바꾸는 것. cv2.resize의 크기는 (W, H) 순서라 shape (H, W)와 반대예요. 비율이 다르면 찌그러져요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "보간법",
  "aliases": [
   "보간",
   "Interpolation"
  ],
  "full": "Interpolation (보간법)",
  "short": "크기를 바꿀 때 새 픽셀 값을 주변 값으로 정하는 방법. 줄일 땐 여러 칸을 요약하고, 키울 땐 없던 칸 값을 추정해요.",
  "analogy": "띄엄띄엄 찍힌 점 사이를 자연스럽게 이어 그리는 것.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "INTER_AREA",
  "aliases": [],
  "full": "Area interpolation (면적 평균 보간)",
  "short": "줄어드는 칸이 덮는 면적의 평균으로 값을 정하는 보간법. 축소할 때 잔무늬·깨짐이 적어 자주 써요. (기본값은 INTER_LINEAR)",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "INTER_NEAREST",
  "aliases": [],
  "full": "Nearest-neighbor interpolation (최근접 보간)",
  "short": "가장 가까운 픽셀 값을 그대로 복사하는 보간법. 중간값이 안 생겨서 0/255 Mask 크기를 바꿀 때 적합하지만, 계단 현상이 생겨요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Blur",
  "aliases": [
   "블러"
  ],
  "full": "Blur (흐리게 하기, Smoothing)",
  "short": "주변 픽셀 값을 섞어 이미지를 부드럽게 흐리는 것. 잡음은 줄지만 세부·경계도 함께 흐려져요.",
  "analogy": "젖은 붓으로 그림을 살살 문질러 번지게 하는 것.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "GaussianBlur",
  "aliases": [
   "Gaussian Blur",
   "가우시안 블러"
  ],
  "full": "Gaussian Blur",
  "short": "가운데 칸에 더 큰 가중치를 준 평균으로 흐리는 필터. 평균 필터보다 자연스럽게 흐려지고, Canny·Otsu 전에 잡음을 줄일 때 많이 써요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "medianBlur",
  "aliases": [
   "Median Blur",
   "Median 필터"
  ],
  "full": "Median Blur (중앙값 필터)",
  "short": "이웃 값을 줄 세운 뒤 가운데 값을 고르는 필터. 튀는 점(소금·후추 잡음)이 아예 뽑히지 않아 점 잡음 제거에 강해요. ksize는 1보다 큰 홀수.",
  "analogy": "반 키를 줄 세워 딱 가운데 학생 키를 대표로 고르는 것 — 엄청 큰 한 명에 휘둘리지 않음.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "bilateralFilter",
  "aliases": [
   "Bilateral",
   "Bilateral Filter"
  ],
  "full": "Bilateral Filter (양방향 필터)",
  "short": "거리뿐 아니라 밝기 차이까지 보고 섞는 필터. 경계 건너편은 거의 안 섞어서 경계를 지키며 흐리지만, 비교적 느려요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "소금 후추 잡음",
  "aliases": [
   "점 잡음",
   "salt-and-pepper",
   "소금·후추 잡음"
  ],
  "full": "Salt-and-pepper noise",
  "short": "주변과 동떨어진 흰 점(255)·검은 점(0)이 여기저기 박힌 잡음. 평균 필터로는 흐린 점이 남고, Median 필터로 잘 지워져요.",
  "analogy": "사진 위에 소금과 후추를 뿌려 놓은 모양.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Edge",
  "aliases": [],
  "full": "Edge (경계, 간선)",
  "short": "영상에서는 밝기가 갑자기 바뀌는 곳(경계)이에요. 물체의 윤곽선이 보통 여기에 있어요. 그래프에서는 점과 점을 잇는 선(간선)이고, LangGraph에서는 다음에 실행할 함수로 가는 길이에요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Canny",
  "aliases": [
   "Canny Edge"
  ],
  "full": "Canny Edge Detector",
  "short": "경계만 흰색(255)으로 남기는 방법. 기준값 2개를 써서 강한 경계는 남기고, 약한 경계는 강한 경계에 이어진 것만 남겨요. 잡음 때문에 보통 Blur 후 사용.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "히스토그램",
  "aliases": [
   "Histogram"
  ],
  "full": "Histogram (밝기 분포 막대그래프)",
  "short": "밝기 값(0~255)마다 픽셀이 몇 개인지 센 막대그래프. 물체·배경 밝기가 두 봉우리로 갈리는지 볼 수 있어요.",
  "analogy": "반 학생들 키를 구간별로 세어 그린 막대그래프.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Otsu",
  "aliases": [
   "THRESH_OTSU",
   "오츠"
  ],
  "full": "Otsu's method (오츠 자동 이진화)",
  "short": "밝기 히스토그램을 보고 어두운 무리와 밝은 무리가 가장 잘 갈리는 기준값 T를 자동으로 찾는 이진화. 사진마다 T를 손으로 정하지 않아도 돼요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Adaptive Threshold",
  "aliases": [
   "Adaptive",
   "adaptiveThreshold"
  ],
  "full": "Adaptive Thresholding (적응형 이진화)",
  "short": "칸마다 주변 영역(blockSize)의 평균에서 C를 뺀 값을 그 칸만의 기준으로 쓰는 이진화. 조명이 고르지 않은 사진에 강해요.",
  "analogy": "교실 전체 평균이 아니라 내 주변 자리 평균과 비교해 판정하는 것.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "이미지 마스크",
  "aliases": [
   "Binary Mask"
  ],
  "full": "Mask (마스크, 0/255 영역 표시)",
  "short": "관심 있는 영역은 255(흰색), 나머지는 0(검정)으로 표시한 1채널 이미지. 중간값이 생기면 뜻이 흐려져서 손실 없는 png로 저장해요.",
  "analogy": "필요한 부분만 구멍 뚫린 종이 덮개.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "전경",
  "aliases": [
   "Foreground"
  ],
  "full": "Foreground (전경, 물체 영역)",
  "short": "이진 이미지에서 물체로 본 영역. 관례상 흰색(255)이 전경이에요. 물체가 어두우면 THRESH_BINARY_INV로 뒤집어서 맞춰요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "형태학 연산",
  "aliases": [
   "형태학",
   "Morphology"
  ],
  "full": "Morphological operations (형태학 연산)",
  "short": "이진화 결과의 흰 영역을 Kernel로 깎거나(침식) 부풀려(팽창) 먼지·구멍을 정리하고 모양을 다듬는 처리.",
  "analogy": "찰흙 덩어리 가장자리를 깎거나 덧붙여 모양을 다듬는 것.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": [
   13
  ]
 },
 {
  "term": "Erosion",
  "aliases": [
   "침식",
   "Erode"
  ],
  "full": "Erosion (침식)",
  "short": "Kernel 안이 모두 흰색일 때만 흰색을 남겨, 흰 영역을 깎아 줄이는 연산. 작은 흰 점은 사라지고 붙은 물체가 떨어져요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Dilation",
  "aliases": [
   "팽창",
   "Dilate"
  ],
  "full": "Dilation (팽창)",
  "short": "Kernel 안에 흰색이 하나라도 있으면 흰색으로 만들어, 흰 영역을 부풀리는 연산. 끊긴 부분이 이어져요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Opening",
  "aliases": [
   "MORPH_OPEN",
   "열기 연산"
  ],
  "full": "Opening (열기: 침식 → 팽창)",
  "short": "먼저 깎고 다시 부풀리는 연산. Kernel보다 작은 흰 먼지는 사라지고, 큰 물체는 원래 크기로 돌아와요. 단, 작은 진짜 결함도 지울 수 있어요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Closing",
  "aliases": [
   "MORPH_CLOSE",
   "닫기 연산"
  ],
  "full": "Closing (닫기: 팽창 → 침식)",
  "short": "먼저 부풀리고 다시 깎는 연산. 물체 안의 작은 검은 구멍이나 끊긴 글자를 메워요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Frame",
  "aliases": [
   "프레임"
  ],
  "full": "Frame (영상의 한 장)",
  "short": "영상에서 꺼낸 사진 한 장. 영상은 시간 순서로 이어진 Frame 묶음이라, 영상 처리 = 같은 처리를 Frame마다 반복하는 것이에요.",
  "analogy": "플립북(움직이는 그림책)의 한 페이지.",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": [
   13
  ]
 },
 {
  "term": "FPS",
  "aliases": [
   "Frames Per Second"
  ],
  "full": "Frames Per Second (초당 프레임 수)",
  "short": "1초에 몇 장의 Frame인지. 영상 파일에선 재생 속도(재생시간 = Frame 수 ÷ FPS), 모델에선 1초에 처리한 장 수를 뜻해요. 클수록 빠름.",
  "analogy": "플립북을 1초에 몇 장 넘기느냐.",
  "first": 13,
  "days": [
   13,
   15
  ],
  "keyDays": []
 },
 {
  "term": "VideoCapture",
  "aliases": [
   "VideoWriter"
  ],
  "full": "cv2.VideoCapture / cv2.VideoWriter",
  "short": "VideoCapture는 영상 파일·카메라에서 Frame을 한 장씩 읽고, VideoWriter는 Frame을 모아 영상 파일로 저장해요. 다 쓰면 release()로 닫아요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Codec",
  "aliases": [
   "코덱",
   "fourcc"
  ],
  "full": "Codec (영상 압축·저장 방식)",
  "short": "영상을 압축해 파일로 저장하는 방식. OpenCV에선 fourcc 코드(예: MJPG, mp4v)로 고르고, 확장자·설치된 코덱과 맞아야 저장돼요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Crop",
  "aliases": [
   "크롭"
  ],
  "full": "Crop (잘라내기)",
  "short": "이미지의 일부만 잘라내는 것. NumPy로 img[y1:y2, x1:x2] — 세로(y)가 먼저예요. 너무 많이 자르면 물체가 잘려 라벨 뜻이 바뀔 수 있어요.",
  "analogy": "",
  "first": 13,
  "days": [
   13
  ],
  "keyDays": []
 },
 {
  "term": "Scratch",
  "aliases": [
   "처음부터 학습"
  ],
  "full": "Training from scratch (처음부터 학습)",
  "short": "사전학습 가중치 없이 무작위 값에서 출발해 전부 학습하는 것. 모서리·질감 보는 법부터 배워야 해서 데이터와 시간이 많이 들어요.",
  "analogy": "",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "layer4",
  "aliases": [
   "마지막 Stage"
  ],
  "full": "ResNet18 layer4 (마지막 Stage)",
  "short": "ResNet18 Backbone의 마지막 층 묶음. 원래 데이터에 특화된 특징을 담고 있어서 Fine-tuning할 때 가장 먼저 열어요.",
  "analogy": "",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "층별 학습률",
  "aliases": [
   "학습률 차등"
  ],
  "full": "Layer-wise learning rate (param group별 lr)",
  "short": "층마다 학습률을 다르게 주는 것. 이미 잘 배운 Backbone은 작게(예: 1e-4), 무작위에서 시작하는 새 Head는 크게(예: 1e-3) 움직여요.",
  "analogy": "완성된 그림은 가는 붓으로, 빈 캔버스는 큰 붓으로 칠하는 것.",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "class_to_idx",
  "aliases": [],
  "full": "class name → index mapping",
  "short": "클래스 이름과 번호의 대응표(예: {'circle': 0, 'square': 1}). train·valid·test에서 똑같아야 채점이 맞아요.",
  "analogy": "",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "WeightedRandomSampler",
  "aliases": [
   "Sampler",
   "Weighted sampler"
  ],
  "full": "Weighted Random Sampler (가중 무작위 추출)",
  "short": "적은 클래스의 샘플을 더 자주 뽑아 Batch를 만드는 도구. 샘플별 가중치(1/개수)를 주고 복원 추출(replacement=True)로 같은 사진도 여러 번 뽑아요.",
  "analogy": "배점은 그대로 두고, 약한 단원 문제를 더 자주 출제하는 것.",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "Macro F1",
  "aliases": [
   "macro avg"
  ],
  "full": "Macro-averaged F1",
  "short": "클래스별 F1을 단순 평균한 값. 클래스마다 한 표씩이라 적은 클래스 하나만 못 맞혀도 점수가 크게 떨어져요. 불균형 문제의 주 지표.",
  "analogy": "반 평균이 아니라 '과목별 점수의 평균' — 한 과목 0점이 그대로 드러남.",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": [
   14
  ]
 },
 {
  "term": "Weighted F1",
  "aliases": [
   "weighted avg"
  ],
  "full": "Weighted-averaged F1",
  "short": "클래스별 F1을 support(개수)만큼 가중해 평균한 값. 많은 클래스가 점수를 지배해서 소수 클래스의 실패를 가릴 수 있어요.",
  "analogy": "",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "Support",
  "aliases": [
   "support"
  ],
  "full": "Support (표본 수)",
  "short": "실제로 그 클래스인 샘플 수. 그 클래스의 점수가 몇 장을 근거로 나왔는지 알려 줘요.",
  "analogy": "",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "오류 분석",
  "aliases": [
   "Error analysis"
  ],
  "full": "Error analysis (오류 분석)",
  "short": "틀린 이미지를 원본·예측 확률·출처와 함께 직접 보고, 원인 후보(데이터 부족·도메인 차이·라벨·모델)를 세워 다음 실험으로 확인하는 과정.",
  "analogy": "오답 노트 정리.",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "도메인 차이",
  "aliases": [
   "Domain shift"
  ],
  "full": "Domain shift (도메인 차이)",
  "short": "사전학습 데이터(Source)와 우리 데이터(Target)의 배경·색·잡음·촬영 환경이 달라서 빌려 온 특징이 잘 안 맞는 것.",
  "analogy": "",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "Grad-CAM",
  "aliases": [],
  "full": "Gradient-weighted Class Activation Mapping",
  "short": "특정 클래스 점수에 사진의 어느 부분이 기여했는지 열지도로 보여 주는 방법. 원인 확정이 아니라 '모델이 어디에 반응했나'의 단서예요.",
  "analogy": "답안지에 형광펜으로 '여기 보고 풀었어요' 표시한 것.",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": [
   14
  ]
 },
 {
  "term": "Heatmap",
  "aliases": [
   "열지도"
  ],
  "full": "Heatmap (열지도)",
  "short": "값이 큰 곳은 뜨거운 색, 작은 곳은 차가운 색으로 칠한 지도. Grad-CAM에선 가장 밝은 곳을 1로 맞춘 값이라 밝기 ≠ 점수예요.",
  "analogy": "일기예보의 기온 지도.",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "Hook",
  "aliases": [
   "register_forward_hook",
   "register_hook"
  ],
  "full": "Hook (갈고리 함수)",
  "short": "모델 코드를 고치지 않고 특정 층을 지날 때의 출력이나 gradient를 몰래 복사해 두는 함수. 다 쓰면 꼭 remove()로 지워요.",
  "analogy": "지나가는 택배를 사진만 찍고 그대로 보내는 검문소.",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "checkpoint",
  "aliases": [],
  "full": "Checkpoint (저장된 모델 상태)",
  "short": "학습 중 어느 순간의 가중치(state_dict)와 설정을 파일로 저장한 것. 나중에 불러와 이어 쓰거나 best 시점으로 되돌릴 때 써요.",
  "analogy": "게임의 세이브 파일.",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "weights_only",
  "aliases": [
   "weights_only=True"
  ],
  "full": "torch.load(weights_only=True)",
  "short": "torch.load가 텐서 같은 안전한 값만 불러오게 하는 옵션. False면 파일 안의 임의 코드가 실행될 수 있어, 믿을 수 없는 checkpoint는 불러오지 않아요.",
  "analogy": "",
  "first": 14,
  "days": [
   14
  ],
  "keyDays": []
 },
 {
  "term": "객체탐지",
  "aliases": [
   "Object Detection"
  ],
  "full": "Object Detection",
  "short": "사진 속 물체가 무엇인지(클래스)와 어디 있는지(박스)를 함께 찾는 작업.",
  "analogy": "\"고양이 사진이야\"가 아니라 \"고양이는 여기, 강아지는 저기\"라고 손가락으로 짚어 주는 것.",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": [
   15
  ]
 },
 {
  "term": "Bounding Box",
  "aliases": [
   "바운딩 박스",
   "BBox"
  ],
  "full": "Bounding Box (경계 상자)",
  "short": "물체를 딱 감싸는 직사각형. 숫자 4개(좌표)로 위치와 크기를 나타내요.",
  "analogy": "사진 위에 물체 둘레로 그린 네모 테두리.",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": [
   15
  ]
 },
 {
  "term": "xyxy",
  "aliases": [],
  "full": "x1, y1, x2, y2",
  "short": "박스를 왼쪽 위 꼭짓점(x1,y1)과 오른쪽 아래 꼭짓점(x2,y2)으로 적는 방식. 그리기·IoU 계산에 편해요.",
  "analogy": "",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "cxcywh",
  "aliases": [
   "xywh"
  ],
  "full": "center x, center y, width, height",
  "short": "박스를 중심점(cx,cy)과 너비·높이(w,h)로 적는 방식. YOLO 라벨이 이 형식이에요.",
  "analogy": "",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "정규화 좌표",
  "aliases": [],
  "full": "Normalized coordinates",
  "short": "픽셀 좌표를 사진 폭(W)·높이(H)로 나눠 0~1 사이로 바꾼 값. 사진 크기가 바뀌어도 그대로 쓸 수 있어요.",
  "analogy": "\"왼쪽에서 30px\" 대신 \"왼쪽에서 30% 지점\"이라고 말하는 것.",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "GT",
  "aliases": [
   "Ground Truth"
  ],
  "full": "Ground Truth",
  "short": "사람이 표시한 진짜 정답 박스. 모델 예측을 이것과 비교해서 채점해요.",
  "analogy": "",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "Confidence",
  "aliases": [
   "conf",
   "신뢰도"
  ],
  "full": "Confidence score (신뢰도 점수)",
  "short": "모델이 그 박스에 대해 \"이게 맞을 거야\"라고 매긴 점수(0~1). 낮은 후보를 걸러낼 때 기준으로 써요.",
  "analogy": "학생이 답 옆에 적은 \"확신 정도\".",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": [
   15
  ]
 },
 {
  "term": "IoU",
  "aliases": [
   "Intersection over Union"
  ],
  "full": "Intersection over Union (겹침 비율)",
  "short": "두 박스가 얼마나 겹치는지를 0~1로 나타낸 값. 겹친 넓이 ÷ 두 박스를 합친 넓이.",
  "analogy": "두 장의 스티커가 얼마나 정확히 포개졌는지 점수로 매긴 것. 1이면 완전히 같음.",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": [
   15
  ]
 },
 {
  "term": "NMS",
  "aliases": [
   "Non-Maximum Suppression",
   "비최대 억제"
  ],
  "full": "Non-Maximum Suppression (비최대 억제)",
  "short": "한 물체에 겹쳐 나온 박스 여러 개 중 점수가 가장 높은 것만 남기고, 그것과 많이 겹치는 같은 클래스 박스들을 지우는 정리 단계.",
  "analogy": "한 사람을 여러 명이 동시에 \"저기 있다!\"고 가리킬 때, 가장 확신하는 한 명의 손가락만 남기는 것.",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": [
   15
  ]
 },
 {
  "term": "AP",
  "aliases": [
   "Average Precision"
  ],
  "full": "Average Precision",
  "short": "한 클래스에 대해 conf 기준을 바꿔 가며 그린 Precision–Recall 곡선 아래 넓이. 그 클래스를 전반적으로 얼마나 잘 찾는지.",
  "analogy": "",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "mAP",
  "aliases": [
   "mean Average Precision",
   "mAP50",
   "mAP50-95"
  ],
  "full": "mean Average Precision",
  "short": "클래스별 AP의 평균. 탐지 모델의 대표 점수. mAP50은 IoU 0.5 기준, mAP50-95는 0.5~0.95 여러 기준의 평균(더 엄격).",
  "analogy": "과목별 점수(AP)의 평균 = 평균 점수(mAP).",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": [
   15
  ]
 },
 {
  "term": "YOLO",
  "aliases": [
   "You Only Look Once"
  ],
  "full": "You Only Look Once",
  "short": "사진을 한 번만 통과시켜 모든 위치·크기의 물체 후보를 동시에 예측하는 빠른 탐지 모델 계열.",
  "analogy": "사진을 한 번 훑어보고 바로 \"여기, 여기, 여기!\" 하고 짚는 사람.",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": [
   15
  ]
 },
 {
  "term": "Neck",
  "aliases": [],
  "full": "Neck",
  "short": "Backbone이 뽑은 여러 크기의 특징을 섞어서, 작은 물체와 큰 물체를 함께 다룰 수 있게 하는 중간 부분.",
  "analogy": "",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "격자",
  "aliases": [
   "Grid"
  ],
  "full": "Grid (격자 칸)",
  "short": "YOLO가 사진을 나누는 칸. 칸마다 박스 후보를 하나씩 내요. 촘촘한 격자는 작은 물체, 성긴 격자는 큰 물체 담당.",
  "analogy": "바둑판처럼 나눠 칸마다 \"여기 뭐 있어?\"라고 묻는 것.",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "dataset.yaml",
  "aliases": [],
  "full": "Dataset config file",
  "short": "YOLO에게 학습·검증 사진 폴더 위치와 클래스 이름을 알려 주는 안내서 파일.",
  "analogy": "",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "best.pt",
  "aliases": [
   "last.pt"
  ],
  "full": "best / last checkpoint",
  "short": "best.pt는 검증 점수가 가장 좋았던 시점의 모델, last.pt는 마지막 epoch의 모델.",
  "analogy": "",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "추론",
  "aliases": [
   "Inference"
  ],
  "full": "Inference (추론)",
  "short": "학습이 끝난 모델에 새 사진을 넣어 결과를 얻는 것.",
  "analogy": "공부를 마치고 실제 시험을 치는 것.",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "추적",
  "aliases": [
   "Tracking"
  ],
  "full": "Object Tracking",
  "short": "영상의 프레임 사이에서 같은 물체를 이어 붙여 같은 번호(Track ID)를 유지하는 것.",
  "analogy": "군중 속 한 사람을 계속 눈으로 따라가는 것.",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": [
   15
  ]
 },
 {
  "term": "Track ID",
  "aliases": [
   "track_id"
  ],
  "full": "Track ID",
  "short": "추적할 때 개체마다 붙는 번호. Class ID(종류)와 달리 '몇 번째 그 사람'인지를 나타내요.",
  "analogy": "",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "ID switch",
  "aliases": [],
  "full": "ID switch",
  "short": "같은 물체인데 추적 번호가 중간에 바뀌는 실패. 가려졌다 나오거나 비슷한 물체가 엇갈릴 때 생겨요.",
  "analogy": "",
  "first": 15,
  "days": [
   15
  ],
  "keyDays": []
 },
 {
  "term": "OCR",
  "aliases": [
   "광학 문자 인식",
   "Optical Character Recognition"
  ],
  "full": "Optical Character Recognition (광학 문자 인식)",
  "short": "이미지 속 글자를 읽어 텍스트로 바꾸는 전체 과정. 전처리 → 글자 인식(Text·Box·Confidence) → 후처리 → 정보 추출로 이어져요.",
  "analogy": "종이 서류를 보고 컴퓨터에 그대로 받아 적는 타이피스트.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "Tesseract",
  "aliases": [
   "tesseract"
  ],
  "full": "Tesseract OCR 엔진",
  "short": "무료로 쓰는 OCR 엔진 프로그램. pip가 아니라 따로 설치하고, kor·eng 같은 언어 데이터도 함께 깔아야 해요.",
  "analogy": "pytesseract가 통역사라면 Tesseract는 실제로 글을 읽는 사람.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "pytesseract",
  "aliases": [],
  "full": "Python wrapper for Tesseract",
  "short": "Python에서 Tesseract 프로그램을 불러 쓰게 해 주는 연결 고리 패키지. 엔진이 없으면 TesseractNotFoundError가 나요.",
  "analogy": "리모컨 — TV(Tesseract)가 없으면 아무리 눌러도 소용없어요.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "image_to_data",
  "aliases": [
   "image_to_data()",
   "image_to_string"
  ],
  "full": "pytesseract.image_to_data()",
  "short": "OCR 결과를 단어·줄·문단·페이지 단위로 text·conf·left·top·width·height와 함께 돌려주는 함수. image_to_string은 글자만 통째로 줘요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "언어 데이터",
  "aliases": [
   "kor+eng",
   "traineddata"
  ],
  "full": "Tesseract language data",
  "short": "Tesseract가 특정 언어 글자를 읽는 데 쓰는 학습 파일. lang=\"kor+eng\"처럼 설치된 것만 고를 수 있어요.",
  "analogy": "번역가가 들고 다니는 언어별 사전.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "PSM",
  "aliases": [
   "Page Segmentation Mode",
   "--psm"
  ],
  "full": "Page Segmentation Mode (페이지 분할 모드)",
  "short": "\"이 이미지는 페이지/블록 하나/한 줄/한 단어\"라고 Tesseract에 알려 주는 가정. 3=자동, 6=블록 하나, 7=한 줄, 8=한 단어.",
  "analogy": "\"이건 책 한 페이지야\" vs \"이건 메모 한 줄이야\"라고 미리 말해 주기.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "OEM",
  "aliases": [
   "--oem"
  ],
  "full": "OCR Engine Mode",
  "short": "Tesseract가 어떤 인식 엔진을 쓸지 고르는 설정. 보통 --oem 3(사용 가능한 기본)으로 둬요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "원근 보정",
  "aliases": [
   "Perspective 보정",
   "warpPerspective",
   "getPerspectiveTransform"
  ],
  "full": "Perspective transform (원근 변환)",
  "short": "비스듬히 찍혀 사다리꼴이 된 문서를 네 모서리 짝(src→dst)으로 3×3 행렬을 만들어 정면 직사각형으로 펴는 것.",
  "analogy": "구겨진 듯 기울어진 사진 속 종이를 손으로 잡아 반듯하게 펴기.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "CER",
  "aliases": [
   "Character Error Rate",
   "문자 오류율"
  ],
  "full": "Character Error Rate (문자 오류율)",
  "short": "(치환+삭제+삽입) ÷ 정답 글자 수. OCR 결과를 정답으로 고치려면 글자를 몇 번 고쳐야 하는지의 비율. 낮을수록 좋아요.",
  "analogy": "받아쓰기 시험에서 틀린 글자 수 ÷ 전체 글자 수.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "WER",
  "aliases": [
   "Word Error Rate"
  ],
  "full": "Word Error Rate (단어 오류율)",
  "short": "CER과 같은 계산을 글자 대신 단어 단위로 한 오류율.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "편집 거리",
  "aliases": [
   "Levenshtein distance",
   "Levenshtein"
  ],
  "full": "Levenshtein distance (편집 거리)",
  "short": "한 문자열을 다른 문자열로 바꾸는 데 필요한 최소 치환(S)·삭제(D)·삽입(I) 횟수.",
  "analogy": "오타 난 문장을 정답으로 고칠 때 눌러야 하는 최소 키 횟수.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "micro CER",
  "aliases": [],
  "full": "micro-averaged CER",
  "short": "문서별 CER을 평균 내지 않고, 전체 오류 수 ÷ 전체 정답 글자 수로 계산한 CER. 글자 하나하나가 같은 무게예요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "정규식",
  "aliases": [
   "정규표현식",
   "Regular expression",
   "re.search"
  ],
  "full": "Regular expression (정규 표현식)",
  "short": "\"20으로 시작하는 숫자 4개-숫자-숫자\"처럼 글자의 모양 규칙을 적어 문자열에서 후보를 찾는 문법. Python은 re 모듈.",
  "analogy": "\"010-XXXX-XXXX 모양을 다 찾아 줘\"라는 검색 주문서.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "raw string",
  "aliases": [],
  "full": "raw string (r\"...\")",
  "short": "앞에 r을 붙인 문자열. 역슬래시(\\)를 Python이 먼저 해석하지 않아 정규식 패턴을 그대로 쓸 수 있어요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "Key-value",
  "aliases": [
   "키-값",
   "Key-value 추출"
  ],
  "full": "Key-value extraction",
  "short": "\"발행일\" 같은 라벨(key)과 그 옆의 값(value)을 짝지어 뽑는 것. 근거 위치(bbox)까지 함께 묶어요.",
  "analogy": "서류 양식의 칸 이름과 적힌 내용을 짝지어 옮겨 적기.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "정규화 값",
  "aliases": [],
  "full": "normalized value",
  "short": "OCR 원문(raw) \"1,234,500원\"을 프로그램이 쓰기 좋게 정리한 값(1234500). raw와 함께 저장해요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "Schema",
  "aliases": [
   "스키마",
   "schema version"
  ],
  "full": "Schema (데이터 모양 규칙)",
  "short": "JSON에 어떤 key가 반드시 있고 각 값이 어떤 자료형이어야 하는지 정한 규칙. 바뀌면 버전을 올려 기록해요.",
  "analogy": "서류 양식 — 어떤 칸이 필수이고 무엇을 적어야 하는지.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "ISO 8601",
  "aliases": [],
  "full": "ISO 8601 날짜 형식",
  "short": "날짜를 2026-11-09처럼 연-월-일 순서로 적는 국제 표준 형식.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "hOCR",
  "aliases": [
   "ALTO XML"
  ],
  "full": "hOCR / ALTO XML",
  "short": "OCR 결과를 페이지·문단·줄·단어 구조와 위치까지 담아 저장하는 표준 파일 형식들.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "읽기 순서",
  "aliases": [
   "Reading order"
  ],
  "full": "Reading order",
  "short": "사람이 문서를 읽는 순서(제목 → 본문 → 표 → 합계). 다단·표에서는 OCR이 이 순서를 따로 정리해야 해요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "표 구조 인식",
  "aliases": [
   "Table structure"
  ],
  "full": "Table structure recognition",
  "short": "글자를 읽는 것과 별개로, 각 글자가 어느 행·열·셀에 속하는지 복원하는 문제.",
  "analogy": "엑셀 칸을 다시 그리는 일.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "VLM",
  "aliases": [
   "Vision-Language Model",
   "비전-언어 모델"
  ],
  "full": "Vision-Language Model",
  "short": "이미지와 글(질문)을 함께 입력받아 글로 답하는 모델. Vision Encoder + 연결 모듈 + 언어 모델 구조가 대표적이에요.",
  "analogy": "사진을 보면서 질문에 대답해 주는 사람.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "멀티모달",
  "aliases": [
   "Multimodal"
  ],
  "full": "Multimodal",
  "short": "이미지·텍스트·소리처럼 종류가 다른 입력을 함께 다루는 것.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "Processor",
  "aliases": [
   "AutoProcessor"
  ],
  "full": "Hugging Face Processor",
  "short": "VLM 입력 준비 담당. 이미지 전처리(pixel_values)와 Chat template·토큰화(input_ids)를 한 번에 해요.",
  "analogy": "재료(사진·질문)를 모델이 먹기 좋게 손질하는 주방 보조.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "Chat template",
  "aliases": [
   "apply_chat_template",
   "chat template"
  ],
  "full": "Chat template",
  "short": "role·content 대화 목록을 그 모델이 학습한 대화 형식(특수 토큰 포함)으로 바꾸는 틀.",
  "analogy": "편지 양식 — 받는 사람마다 정해진 머리말·맺음말이 달라요.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "Projector",
  "aliases": [
   "연결 모듈"
  ],
  "full": "Projector (시각 특징 → 언어 공간)",
  "short": "Vision Encoder가 뽑은 이미지 특징을 언어 모델이 알아듣는 토큰 모양으로 옮겨 주는 연결 부분.",
  "analogy": "그림을 말로 통역해 주는 통역사.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "LLM",
  "aliases": [
   "대규모 언어 모델",
   "언어 모델",
   "Large Language Model"
  ],
  "full": "Large Language Model",
  "short": "글 토큰을 보고 다음 토큰을 하나씩 만들어 내는 큰 언어 모델. VLM의 답 생성 부분이에요.",
  "analogy": "",
  "first": 16,
  "days": [
   16,
   20
  ],
  "keyDays": [
   20
  ]
 },
 {
  "term": "do_sample",
  "aliases": [
   "temperature"
  ],
  "full": "do_sample / temperature",
  "short": "False면 매번 가장 그럴듯한 토큰을 골라 같은 입력에 같은 답(재현성). True면 확률대로 뽑고 temperature가 뽑기의 무작위 정도를 정해요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "KV cache",
  "aliases": [
   "Key/Value cache",
   "use_cache",
   "KV 캐시",
   "KV Cache",
   "kv cache",
   "FlashAttention",
   "Key-Value Cache"
  ],
  "full": "Key/Value cache",
  "short": "답을 한 토큰씩 만들 때 앞에서 계산한 Key와 Value를 저장해 두고 다시 쓰는 것. 매번 처음부터 계산하지 않아 빨라지지만 메모리를 차지해요. 모델 안의 계산 저장소이고, 최종 답변을 저장하는 곳은 아니에요.",
  "analogy": "",
  "first": 16,
  "days": [
   16,
   20,
   22
  ],
  "keyDays": []
 },
 {
  "term": "Hallucination",
  "aliases": [
   "환각"
  ],
  "full": "Hallucination (환각)",
  "short": "모델이 이미지에 없는 값·표·근거를 자연스럽게 지어내는 것.",
  "analogy": "모르는 문제에 그럴듯하게 꾸며 낸 답을 쓰는 학생.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "Grounding",
  "aliases": [
   "그라운딩",
   "evidence"
  ],
  "full": "Grounding (근거 연결)",
  "short": "답과 함께 원문 문자열·페이지·Box·Crop 같은 근거를 제시해 실제 문서와 대조할 수 있게 하는 것.",
  "analogy": "주장마다 \"교과서 몇 쪽 몇째 줄\"을 붙이기.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "Fallback",
  "aliases": [],
  "full": "Fallback (대체 처리)",
  "short": "근거가 부족할 때 억지로 답하지 않고 null·\"확인할 수 없음\"과 검토 필요 상태로 돌려주는 규칙.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "Hybrid",
  "aliases": [
   "하이브리드"
  ],
  "full": "OCR + VLM Hybrid",
  "short": "OCR의 글자·위치 후보와 VLM의 문맥 판단을 역할 분리해 함께 쓰고 서로의 실패를 검증하는 방식.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "패치",
  "aliases": [
   "Patch"
  ],
  "full": "Image patch",
  "short": "VLM이 이미지를 잘게 나눈 작은 조각. 해상도가 2배면 조각은 4배라 계산·메모리도 커져요.",
  "analogy": "사진을 바둑판처럼 자른 퍼즐 조각.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "ONNX",
  "aliases": [
   "Open Neural Network Exchange"
  ],
  "full": "Open Neural Network Exchange",
  "short": "여러 프레임워크가 함께 읽는 모델 계산 그래프 형식. 입력·출력 이름·shape·연산자를 명시해요.",
  "analogy": "어느 나라에서나 쓰는 공용 설계도 양식.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "TensorRT",
  "aliases": [],
  "full": "NVIDIA TensorRT",
  "short": "NVIDIA GPU용 추론 최적화 도구. 지원 모델을 그 GPU에 맞춘 Engine으로 빌드해 빠르게 실행해요.",
  "analogy": "공용 설계도를 이 공장 기계에 딱 맞게 고친 생산 라인.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "Engine",
  "aliases": [
   "TensorRT Engine",
   ".engine"
  ],
  "full": "TensorRT Engine",
  "short": "TensorRT가 빌드한 실행용 파일. 만든 GPU·TensorRT 버전·OS 조건에 묶이고, 실행 가능한 산출물이라 믿을 수 있는 출처만 불러와요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "trtexec",
  "aliases": [],
  "full": "trtexec (TensorRT 명령줄 도구)",
  "short": "ONNX로 Engine을 빌드(--onnx, --saveEngine)하거나 저장한 Engine을 불러와 추론을 확인(--loadEngine)하는 명령.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "Build Phase",
  "aliases": [
   "Runtime Phase",
   "ExecutionContext"
  ],
  "full": "TensorRT Build / Runtime Phase",
  "short": "Build는 커널 후보를 재 보고 연산을 합쳐 Engine을 만드는 단계, Runtime은 Engine을 불러와(ExecutionContext) 반복 추론하는 단계.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "동적 shape",
  "aliases": [
   "Dynamic shape",
   "optShapes"
  ],
  "full": "Dynamic shape",
  "short": "입력 크기(배치 등)가 실행마다 달라질 수 있게 min·opt·max 범위로 빌드하는 것. 범위 밖 입력은 거부돼요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "FP16",
  "aliases": [
   "FP32",
   "INT8"
  ],
  "full": "Floating Point 16-bit (반정밀도)",
  "short": "숫자 하나를 16비트로 저장하는 형식. FP32보다 메모리 절반·보통 더 빠르지만 정확도를 다시 확인해야 해요. INT8은 8비트 정수.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "Jetson",
  "aliases": [],
  "full": "NVIDIA Jetson",
  "short": "카메라 옆 현장에 설치하는 NVIDIA GPU가 달린 작은 컴퓨터(엣지 장치).",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "JetPack",
  "aliases": [],
  "full": "NVIDIA JetPack SDK",
  "short": "Jetson용 소프트웨어 묶음. CUDA·TensorRT·DeepStream 버전 조합이 정해져 있어요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "DeepStream",
  "aliases": [
   "nvinfer",
   "gst-nvinfer",
   "nvstreammux"
  ],
  "full": "NVIDIA DeepStream SDK",
  "short": "영상 입력 → Decode → Batch(nvstreammux) → 추론(nvinfer, TensorRT) → 추적 → 화면/저장을 플러그인으로 잇는 영상 분석 파이프라인.",
  "analogy": "공장 컨베이어 벨트처럼 프레임이 단계별로 흘러가는 라인.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "Throttling",
  "aliases": [],
  "full": "Thermal throttling",
  "short": "장치가 뜨거워지면 스스로 속도를 낮추는 현상. 그래서 엣지에선 온도·전력도 함께 기록해요.",
  "analogy": "",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "jiwer",
  "aliases": [
   "jiwer.cer"
  ],
  "full": "jiwer (CER·WER 계산 라이브러리)",
  "short": "정답 문자열과 OCR·음성인식 결과를 넣으면 CER(글자 오류율)·WER(단어 오류율)을 계산해 주는 Python 패키지. 순서는 (정답, 예측).",
  "analogy": "빨간 펜으로 틀린 글자 수를 세어 주는 채점기.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "필드 정확도",
  "aliases": [
   "Field accuracy"
  ],
  "full": "Field accuracy (필드 정확도)",
  "short": "합계·날짜·공급자 같은 업무 필드 중 값이 정확히 맞은 비율. 글자 하나만 틀려도 그 필드는 통째로 틀린 걸로 세요.",
  "analogy": "받아쓰기 점수(CER)가 아니라 '시험 답안 칸이 맞았나'를 세는 것.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": [
   16
  ]
 },
 {
  "term": "보류",
  "aliases": [],
  "full": "보류 (review · 사람 확인)",
  "short": "근거와 맞지 않거나 원문에 없는 값을 자동으로 확정하지 않고 null로 두어 사람이 확인하게 하는 상태. 정답으로 세지 않아요.",
  "analogy": "애매한 판정은 비디오 판독으로 넘기기.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "greedy decoding",
  "aliases": [
   "Greedy"
  ],
  "full": "Greedy decoding (탐욕적 생성)",
  "short": "다음 토큰을 매번 가장 확률 높은 것 하나로 고르는 생성 방식. do_sample=False가 이것이라 같은 입력에 같은 답이 나와요.",
  "analogy": "갈림길마다 지금 가장 넓은 길만 고르는 것.",
  "first": 16,
  "days": [
   16
  ],
  "keyDays": []
 },
 {
  "term": "FastAPI",
  "aliases": [
   "fastapi"
  ],
  "full": "FastAPI (Python 웹 API 프레임워크)",
  "short": "'이 주소로 이런 요청이 오면 이 함수를 실행해'를 연결해 주는 Python 도구. 입력 검증과 자동 문서(/docs)도 만들어 줘요.",
  "analogy": "주문서를 보고 어느 요리사에게 넘길지 정하는 주방장.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": [
   17
  ]
 },
 {
  "term": "Uvicorn",
  "aliases": [
   "uvicorn"
  ],
  "full": "Uvicorn (ASGI 서버)",
  "short": "네트워크에서 요청을 실제로 받아 FastAPI 앱에 넘겨주는 서버 프로그램. python -m uvicorn main:app 으로 실행해요.",
  "analogy": "손님을 맞아 주문을 주방에 전달하는 홀 직원.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": [
   17
  ]
 },
 {
  "term": "API",
  "aliases": [
   "웹 API"
  ],
  "full": "Application Programming Interface",
  "short": "프로그램끼리 주고받는 약속된 창구. 어떤 주소에 어떤 형식으로 요청하면 어떤 형식으로 응답하는지 정해 둔 것.",
  "analogy": "식당의 메뉴판 + 주문 창구.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": [
   17
  ]
 },
 {
  "term": "HTTP",
  "aliases": [
   "HTTP 요청",
   "HTTP 응답"
  ],
  "full": "HyperText Transfer Protocol",
  "short": "브라우저·프로그램이 서버와 대화하는 규칙. 항상 요청 1개와 응답 1개가 한 쌍이에요.",
  "analogy": "편지를 보내고 답장을 받는 정해진 양식.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "CRUD",
  "aliases": [],
  "full": "Create · Read · Update · Delete",
  "short": "데이터를 만들고(POST)·읽고(GET)·고치고(PUT)·지우는(DELETE) 네 가지 기본 동작.",
  "analogy": "공책에 쓰기·읽기·고치기·지우기.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": [
   17
  ]
 },
 {
  "term": "HTTP Method",
  "aliases": [
   "Method",
   "HTTP 메서드"
  ],
  "full": "HTTP Method (GET · POST · PUT · DELETE · PATCH)",
  "short": "요청이 무엇을 하려는지 나타내는 동사. 같은 주소라도 Method가 다르면 다른 함수가 실행돼요.",
  "analogy": "같은 창구에서 '보여 주세요/새로 넣어 주세요/바꿔 주세요/빼 주세요'.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "Route",
  "aliases": [
   "라우트",
   "경로 등록"
  ],
  "full": "Route (Method + Path → 함수 연결)",
  "short": "'GET + /api/knowledge/{id}' 같은 Method와 경로 조합을 처리 함수에 연결해 둔 것. @app.get(...)으로 등록해요.",
  "analogy": "'2층 민원실 3번 창구는 등본 담당' 같은 안내판.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "Path Parameter",
  "aliases": [
   "Path 파라미터",
   "경로 매개변수"
  ],
  "full": "Path Parameter (경로 값)",
  "short": "URL 경로 안에 들어가는 값. /api/knowledge/2 의 2처럼 대상 하나를 콕 집을 때 써요. 함수 인자 이름이 {중괄호} 이름과 같아야 해요.",
  "analogy": "'302호'처럼 문패로 집을 찾는 것.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "Query Parameter",
  "aliases": [
   "Query 파라미터",
   "쿼리 파라미터",
   "쿼리 문자열"
  ],
  "full": "Query Parameter (? 뒤의 조건)",
  "short": "URL 끝 ?category=api 처럼 붙이는 선택 조건. 주로 목록을 거를 때 쓰고, 기본값이 있으면 생략할 수 있어요.",
  "analogy": "'빨간색만 보여 주세요' 같은 검색 필터.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "Request Body",
  "aliases": [
   "요청 본문",
   "Body"
  ],
  "full": "Request Body (요청 본문)",
  "short": "POST·PUT에서 새로 만들거나 고칠 데이터를 JSON으로 담아 보내는 부분. GET에는 보통 없어요.",
  "analogy": "택배 상자 안에 든 물건.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "Content-Type",
  "aliases": [
   "application/json"
  ],
  "full": "Content-Type 헤더",
  "short": "본문이 어떤 형식인지 알려 주는 Header. JSON이면 application/json, HTML 화면이면 text/html.",
  "analogy": "택배 상자에 붙은 '깨지기 쉬움·유리' 같은 내용물 표시.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "상태 코드",
  "aliases": [
   "Status Code",
   "HTTP 상태 코드"
  ],
  "full": "HTTP Status Code",
  "short": "처리 결과를 세 자리 숫자로 알려 줘요. 2xx 성공, 4xx 요청 쪽 문제(주소·입력), 5xx 서버 쪽 문제.",
  "analogy": "택배 조회의 '배송 완료 / 주소 불명 / 물류센터 오류'.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": [
   17
  ]
 },
 {
  "term": "201 Created",
  "aliases": [],
  "full": "201 Created",
  "short": "새 자원을 만들었다는 성공 코드. POST로 지식을 등록했을 때 써요.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "204 No Content",
  "aliases": [],
  "full": "204 No Content",
  "short": "성공했지만 돌려줄 본문이 없다는 코드. 삭제 성공에 쓰고 JSON을 같이 보내지 않아요.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "404 Not Found",
  "aliases": [],
  "full": "404 Not Found",
  "short": "그런 주소(Route)가 없거나, 주소는 맞는데 그 ID의 자원이 없다는 코드. detail 문구로 둘을 구분해요.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "405 Method Not Allowed",
  "aliases": [],
  "full": "405 Method Not Allowed",
  "short": "경로는 있는데 그 Method는 지원하지 않는다는 코드. 예: PUT만 만든 경로에 PATCH를 보냄.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "422 Unprocessable Content",
  "aliases": [
   "Unprocessable Entity"
  ],
  "full": "422 Unprocessable Content",
  "short": "요청의 자료형·필수값·길이 규칙이 틀렸다는 코드. FastAPI가 함수 실행 전에 자동으로 내요. detail의 loc·msg로 위치를 확인해요.",
  "analogy": "서류 접수창구에서 '빈칸이 있어서 접수 불가'.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": [
   17
  ]
 },
 {
  "term": "HTTPException",
  "aliases": [],
  "full": "fastapi.HTTPException",
  "short": "raise 하면 함수를 즉시 멈추고 지정한 상태 코드와 detail을 응답으로 보내요. 오류를 return으로 보내면 200이 되니 꼭 raise로.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "Pydantic",
  "aliases": [
   "pydantic",
   "BaseModel"
  ],
  "full": "Pydantic (데이터 검증 라이브러리)",
  "short": "class로 데이터 모양(필드·타입·길이)을 정해 두면 들어온 값을 검사해 줘요. FastAPI는 이걸로 Body를 검사하고 틀리면 422를 내요.",
  "analogy": "서류 양식의 '필수 기재란·글자 수 제한'.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": [
   17
  ]
 },
 {
  "term": "Field",
  "aliases": [
   "Field()"
  ],
  "full": "pydantic.Field",
  "short": "필드에 min_length·max_length 같은 규칙을 붙여요. 기본값을 주지 않으면 필수 필드예요.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "model_dump",
  "aliases": [
   "model_dump()"
  ],
  "full": "BaseModel.model_dump()",
  "short": "검증된 Pydantic 모델을 파이썬 dict로 바꿔 줘요. exclude_unset=True면 실제로 보낸 필드만 꺼내요.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "response_model",
  "aliases": [],
  "full": "response_model= (응답 모델)",
  "short": "응답의 모양을 검사·정리하고 /docs에 표시해요. 정의에 없는 필드(next_id 등)는 걸러져요. 사실성이나 권한은 보증하지 않아요.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "Swagger UI",
  "aliases": [
   "/docs",
   "자동 문서"
  ],
  "full": "Swagger UI (FastAPI 자동 API 문서)",
  "short": "/docs 주소에 자동으로 생기는 API 문서 화면. Try it out → Execute로 POST·PUT·DELETE도 직접 보낼 수 있어요.",
  "analogy": "메뉴판인데 그 자리에서 주문까지 되는 키오스크.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "데코레이터",
  "aliases": [
   "decorator"
  ],
  "full": "Decorator (@)",
  "short": "함수 위에 @이름 을 붙여 그 함수에 기능이나 등록 정보를 덧씌우는 문법. @app.get(...)은 '이 함수를 이 주소에 등록'.",
  "analogy": "물건은 그대로 두고 꼬리표만 붙이는 것.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "localhost",
  "aliases": [
   "127.0.0.1"
  ],
  "full": "localhost (127.0.0.1)",
  "short": "'지금 이 컴퓨터 자신'을 가리키는 주소. 여기서 띄운 서버는 기본적으로 내 PC에서만 접속돼요.",
  "analogy": "'우리 집'이라고 말하는 것 — 남이 들으면 자기 집.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "포트",
  "aliases": [
   "port"
  ],
  "full": "Port (포트 번호)",
  "short": "한 컴퓨터 안에서 프로그램마다 다른 문 번호. 127.0.0.1:8000 의 8000. 같은 포트로 서버를 두 개 띄울 수 없어요.",
  "analogy": "같은 건물 안의 호수(101호, 102호).",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "next_id",
  "aliases": [],
  "full": "next_id (다음에 줄 ID)",
  "short": "다음 새 항목에 줄 번호를 따로 저장한 값. 삭제해도 줄이지 않아 지운 번호를 다시 쓰지 않아요. entries와 같은 파일에 저장해요.",
  "analogy": "번호표 기계 — 손님이 나가도 번호는 되돌리지 않음.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": [
   17
  ]
 },
 {
  "term": "Lock",
  "aliases": [
   "threading.Lock",
   "LOCK",
   "잠금"
  ],
  "full": "threading.Lock (잠금)",
  "short": "with LOCK: 블록 안은 한 번에 한 요청만 실행되게 해요. 읽기→변경→저장을 통째로 묶어야 서로의 저장을 덮어쓰지 않아요.",
  "analogy": "화장실 문 잠금 — 한 명이 나와야 다음 사람이 들어감.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "원자적 저장",
  "aliases": [
   "임시 파일 교체",
   "atomic write"
  ],
  "full": "Atomic write (임시 파일에 쓰고 교체)",
  "short": "임시 파일에 끝까지 쓴 뒤 replace()로 원본과 바꿔치기해요. 쓰다 실패해도 원본은 멀쩡해요.",
  "analogy": "답안을 연습장에 다 쓴 뒤 답안지에 옮기기.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "APIRouter",
  "aliases": [
   "Router",
   "include_router"
  ],
  "full": "fastapi.APIRouter",
  "short": "관련 경로를 한 파일에 묶는 도구. prefix로 공통 주소를 붙이고, app.include_router()로 앱에 연결해요. tags는 /docs 그룹 이름일 뿐이에요.",
  "analogy": "백화점 층별 안내 — '3층 = 가전' 아래 매장들.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "Repository",
  "aliases": [
   "리포지토리",
   "저장소 계층"
  ],
  "full": "Repository 패턴",
  "short": "데이터 읽기·저장만 맡는 코드 묶음. 저장 방식을 파일에서 DB로 바꿀 때 이 부분만 고치면 돼요.",
  "analogy": "창고 담당 직원 — 창고가 바뀌어도 매장 직원은 그대로.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "Jinja2",
  "aliases": [
   "jinja2"
  ],
  "full": "Jinja2 템플릿 엔진",
  "short": "HTML 틀에 {{ entry.title }} 같은 자리를 두고 데이터를 채워 화면을 만들어요. JSON API와 같은 데이터를 사람용 화면으로 보여 줄 때 써요.",
  "analogy": "빈칸이 있는 초대장 양식에 이름을 채워 찍기.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "TestClient",
  "aliases": [],
  "full": "fastapi.testclient.TestClient",
  "short": "서버를 띄우지 않고 앱에 바로 요청을 보내 응답을 확인하는 테스트용 클라이언트.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "monkeypatch",
  "aliases": [],
  "full": "pytest monkeypatch",
  "short": "테스트하는 동안만 변수·함수를 다른 값으로 바꿔치기하고, 끝나면 원래대로 돌려놔요. 저장 경로를 임시 파일로 바꿀 때 써요.",
  "analogy": "촬영 동안만 쓰는 대역 배우.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "트랜잭션",
  "aliases": [
   "transaction"
  ],
  "full": "Transaction (트랜잭션)",
  "short": "여러 변경을 '모두 성공 아니면 모두 취소'로 묶는 데이터베이스 기능. 파일 + Lock으로는 대신할 수 없어요.",
  "analogy": "계좌 이체 — 출금만 되고 입금이 안 되는 일은 없어야 함.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "PostgreSQL",
  "aliases": [
   "Postgres"
  ],
  "full": "PostgreSQL (관계형 데이터베이스)",
  "short": "표·관계·SQL로 데이터를 저장하는 데이터베이스. 동시 요청·여러 서버·트랜잭션처럼 JSON 파일로 어려운 일을 맡아요.",
  "analogy": "",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "AI Agent",
  "aliases": [
   "Agent",
   "에이전트",
   "AI Agent",
   "Tool"
  ],
  "full": "AI Agent",
  "short": "LLM이 작업을 보고 필요한 도구를 골라 호출을 제안하고 결과를 확인하는 시스템. 실제 호출·권한 확인은 애플리케이션이 책임져요.",
  "analogy": "할 일을 보고 연장을 골라 달라고 하는 조수 — 연장을 건네는 건 사람.",
  "first": 17,
  "days": [
   17,
   20
  ],
  "keyDays": []
 },
 {
  "term": "RAG",
  "aliases": [
   "Retrieval-Augmented Generation",
   "검색 증강 생성"
  ],
  "full": "Retrieval-Augmented Generation (검색 증강 생성)",
  "short": "질문과 관련된 근거 문서를 먼저 검색해 LLM에 함께 넣어 답하게 하는 방식. 원본 지식이 정리돼 있어야 시작할 수 있어요.",
  "analogy": "오픈북 시험 — 교과서에서 찾아보고 답 쓰기.",
  "first": 17,
  "days": [
   17
  ],
  "keyDays": []
 },
 {
  "term": "SQL",
  "aliases": [],
  "full": "Structured Query Language",
  "short": "DB에 '어느 표에서 어떤 행을 보여 줘 / 바꿔 줘'라고 말하는 언어. 구조를 만드는 CREATE와 데이터를 읽고 바꾸는 SELECT·INSERT·UPDATE·DELETE가 있어요.",
  "analogy": "도서관 사서에게 내는 정해진 양식의 요청서.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "DBMS",
  "aliases": [
   "RDBMS"
  ],
  "full": "Database Management System (관계형이면 RDBMS)",
  "short": "데이터를 실제로 저장하고 SQL·규칙·동시 접근을 처리하는 프로그램. PostgreSQL이 RDBMS예요.",
  "analogy": "창고 그 자체가 아니라 창고를 운영하는 관리 사무소.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "pgAdmin",
  "aliases": [
   "Query Tool"
  ],
  "full": "pgAdmin 4 (PostgreSQL GUI 클라이언트)",
  "short": "창으로 PostgreSQL 서버에 접속해 SQL을 보내고 Data Output·Messages로 결과를 보는 도구. 창을 닫아도 서버는 안 꺼져요.",
  "analogy": "서버에 전화를 거는 전화기 — 전화를 끊어도 상대 회사는 계속 영업해요.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "psql",
  "aliases": [],
  "full": "psql (PostgreSQL 터미널 클라이언트)",
  "short": "터미널에서 쓰는 PostgreSQL 접속 도구. \\dt·\\d·\\q 같은 역슬래시 명령은 SQL이 아니라 psql 전용이에요.",
  "analogy": "pgAdmin의 글자판 버전.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "테이블",
  "aliases": [
   "Table"
  ],
  "full": "Table (관계형 DB의 표)",
  "short": "같은 종류의 데이터를 행과 열로 담는 표. 한 행 = 한 건(지식 하나), 한 열 = 공통 항목(제목, 본문).",
  "analogy": "엑셀 시트 한 장 — 단, 열마다 자료형과 규칙이 정해져 있어요.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "PK",
  "aliases": [
   "Primary Key",
   "PRIMARY KEY",
   "기본키"
  ],
  "full": "Primary Key (기본키)",
  "short": "표에서 행 하나를 콕 집어 구별하는 열. 값이 겹치면 안 되고 NULL도 안 돼요. 이번엔 id.",
  "analogy": "학번 — 이름은 같을 수 있어도 학번은 하나뿐.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "FK",
  "aliases": [
   "Foreign Key",
   "FOREIGN KEY",
   "외래키"
  ],
  "full": "Foreign Key (외래키)",
  "short": "다른 표(부모)의 PK를 가리키는 열. 저장할 때 그 번호의 부모 행이 실제로 있는지 DB가 검사해요. 이번엔 knowledge.category_id → categories.id.",
  "analogy": "수강신청서의 과목 번호 — 개설되지 않은 과목 번호는 접수 거부.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "IDENTITY",
  "aliases": [
   "GENERATED ALWAYS AS IDENTITY"
  ],
  "full": "Identity Column (자동 번호 열)",
  "short": "값을 생략하면 DB가 번호를 발급하는 열. 안에서 시퀀스(번호 발급기)를 쓰고, 취소·실패한 번호는 다시 쓰지 않을 수 있어서 빈 번호가 생겨요.",
  "analogy": "은행 번호표 기계 — 뽑고 그냥 가 버린 번호는 다시 안 나와요.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "JOIN",
  "aliases": [
   "INNER JOIN",
   "조인",
   "결합"
  ],
  "full": "JOIN (INNER JOIN)",
  "short": "조회할 때 두 표에서 ON 조건으로 짝이 맞는 행을 붙여 한 줄로 보여 주는 것. 짝이 없는 행은 빠져요.",
  "analogy": "학생 명단과 동아리 명단을 동아리 번호로 맞대어 보기.",
  "first": 18,
  "days": [
   18,
   34
  ],
  "keyDays": [
   18,
   34
  ]
 },
 {
  "term": "LEFT JOIN",
  "aliases": [
   "LEFT OUTER JOIN"
  ],
  "full": "LEFT (OUTER) JOIN",
  "short": "왼쪽(FROM) 표의 행은 모두 남기고, 짝이 없으면 오른쪽 열을 NULL로 채우는 JOIN. 지식이 0개인 분류도 결과에 남아요.",
  "analogy": "출석부 기준으로 과제 제출을 맞춰 보기 — 안 낸 학생도 이름은 남고 칸이 비어요.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "GROUP BY",
  "aliases": [],
  "full": "GROUP BY (묶어서 집계)",
  "short": "같은 값끼리 행을 묶어 그룹마다 COUNT·SUM 등을 계산. 결과 한 행의 단위가 '그룹 하나'로 바뀌어요.",
  "analogy": "반별로 학생 수 세기.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "HAVING",
  "aliases": [],
  "full": "HAVING (그룹 조건)",
  "short": "GROUP BY로 묶은 뒤 그룹을 거르는 조건. 묶기 전 행을 거르는 WHERE와 순서가 달라요.",
  "analogy": "반별 인원을 센 다음 '30명 이상인 반만'.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "NULL",
  "aliases": [
   "IS NULL"
  ],
  "full": "NULL (값 없음 / 모름)",
  "short": "값이 없거나 모른다는 표시. 빈 문자열 ''과 달라요. = NULL로는 비교가 안 돼서 IS NULL로 확인해요.",
  "analogy": "답안지의 '빈칸'(NULL)과 '0이라고 쓴 칸'('' 또는 0)은 다르다.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "제약조건",
  "aliases": [
   "Constraint"
  ],
  "full": "Constraint (제약조건)",
  "short": "DB가 저장 때마다 검사하는 규칙. PRIMARY KEY·FOREIGN KEY·NOT NULL·UNIQUE·CHECK가 있고, 어기면 행을 저장하지 않고 오류를 내요.",
  "analogy": "입구의 금속 탐지기 — 누가 들어오든 똑같이 검사.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "CHECK",
  "aliases": [
   "CHECK 제약"
  ],
  "full": "CHECK 제약조건",
  "short": "값이 정한 조건을 만족하는지 검사. 예: char_length(content) BETWEEN 1 AND 2000 → 빈 본문 거부(SQLSTATE 23514).",
  "analogy": "'1~2,000자로 작성' 칸에 맞는지 보는 접수 직원.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "UNIQUE",
  "aliases": [],
  "full": "UNIQUE 제약조건",
  "short": "같은 값이 두 번 들어가지 못하게 막아요. 분류 이름은 UNIQUE, 지식 제목은 아님.",
  "analogy": "아이디 중복 확인.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "ON DELETE RESTRICT",
  "aliases": [
   "RESTRICT",
   "CASCADE",
   "ON DELETE CASCADE"
  ],
  "full": "FK 삭제 정책 (RESTRICT / CASCADE)",
  "short": "부모 행을 지울 때 자식이 있으면? RESTRICT는 거부, CASCADE는 자식까지 같이 삭제. 이번 설계는 RESTRICT.",
  "analogy": "학생이 남아 있는 반은 폐반 불가(RESTRICT) vs 반을 없애면 학생 기록도 삭제(CASCADE).",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "DEFAULT",
  "aliases": [],
  "full": "DEFAULT (기본값)",
  "short": "값을 생략했을 때 채우는 값. 직접 NULL을 넣으면 고쳐 주지 않아요.",
  "analogy": "신청서에 안 적으면 '미지정'으로 처리 — 단, '없음'이라고 적으면 그대로 '없음'.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "DDL",
  "aliases": [
   "DML"
  ],
  "full": "Data Definition Language / Data Manipulation Language",
  "short": "DDL은 CREATE TABLE처럼 구조를 만드는 SQL, DML은 INSERT·UPDATE·DELETE처럼 데이터를 바꾸는 SQL.",
  "analogy": "DDL = 서랍장 짜기, DML = 서랍에 물건 넣고 빼기.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "ERD",
  "aliases": [
   "1:N",
   "N:M"
  ],
  "full": "Entity Relationship Diagram",
  "short": "표와 열, 표끼리의 관계(1:N, N:M)를 그린 설계도. 그림일 뿐이고 실제 검사는 CREATE TABLE의 FK가 해요.",
  "analogy": "건물 설계도 — 문이 잠기는지는 실제 자물쇠(FK)가 정해요.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "RETURNING",
  "aliases": [],
  "full": "RETURNING 절",
  "short": "INSERT·UPDATE·DELETE가 바꾼 행을 그 자리에서 돌려받는 PostgreSQL 문법. 새로 발급된 id를 예상하지 않고 바로 읽어요.",
  "analogy": "택배 접수하면 바로 받는 송장 번호.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "COMMIT",
  "aliases": [],
  "full": "COMMIT (확정)",
  "short": "BEGIN 이후의 변경을 확정. 이후 다른 연결·재접속에서도 보이고, ROLLBACK으로 되돌릴 수 없어요.",
  "analogy": "서류에 도장 찍고 제출.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "ROLLBACK",
  "aliases": [],
  "full": "ROLLBACK (취소)",
  "short": "지금 열린 트랜잭션의 미확정 변경을 모두 취소. DB 전체를 과거로 돌리는 버튼은 아니에요.",
  "analogy": "제출 전 초안을 찢어 버리기 — 이미 낸 서류는 못 찢어요.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "BEGIN",
  "aliases": [],
  "full": "BEGIN (트랜잭션 시작)",
  "short": "여러 변경을 한 묶음으로 시작. 이후 변경은 COMMIT 또는 ROLLBACK 전까지 미확정이고 다른 연결엔 안 보여요.",
  "analogy": "'지금부터 하는 건 연습장에' 선언.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "원자성",
  "aliases": [
   "Atomicity"
  ],
  "full": "Atomicity (원자성)",
  "short": "트랜잭션 안의 변경은 전부 반영되거나 전부 취소되거나 둘 중 하나. 반쯤 바뀐 상태로 남지 않아요.",
  "analogy": "계좌 이체 — 출금만 되고 입금이 안 되는 일은 없어야.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "SQLSTATE",
  "aliases": [],
  "full": "SQLSTATE (표준 오류 코드)",
  "short": "DB 오류의 종류를 나타내는 5자리 코드. 23502 NOT NULL, 23503 FK, 23505 UNIQUE, 23514 CHECK, 25P02 중단된 트랜잭션. HTTP 상태 코드와는 별개예요.",
  "analogy": "병원 진단 코드 — 증상 이름 대신 정해진 번호.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "인덱스",
  "aliases": [
   "INDEX",
   "B-tree"
  ],
  "full": "Index (B-tree 인덱스)",
  "short": "표와 따로 만드는 탐색 구조. 조건에 맞는 행을 표 전체를 훑지 않고 찾게 도와요. 결과는 같고 찾아가는 길만 달라요. 의미 검색 인덱스와는 다른 것.",
  "analogy": "책 뒤의 '찾아보기'.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": [
   18
  ]
 },
 {
  "term": "EXPLAIN",
  "aliases": [
   "실행계획",
   "Seq Scan",
   "Index Scan"
  ],
  "full": "EXPLAIN (실행계획 보기)",
  "short": "DB가 SQL을 어떤 방법으로 처리할지 보여 줘요. Seq Scan = 전체 훑기, Index Scan = 인덱스 사용. cost는 밀리초가 아니라 상대 단위. ANALYZE를 붙이면 실제로 실행해요.",
  "analogy": "내비게이션의 '예상 경로' 미리 보기.",
  "first": 18,
  "days": [
   18
  ],
  "keyDays": []
 },
 {
  "term": "ORM",
  "aliases": [
   "Object Relational Mapping"
  ],
  "full": "Object-Relational Mapping",
  "short": "파이썬 클래스·객체로 DB 표·행을 다루게 해 주는 방식. 객체 속성을 바꾸면 ORM이 UPDATE SQL을 만들어 보내요.",
  "analogy": "통역사 — 파이썬 말로 하면 SQL로 바꿔 DB에 전해 줘요.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": [
   19
  ]
 },
 {
  "term": "SQLAlchemy",
  "aliases": [],
  "full": "SQLAlchemy (Python DB 툴킷 · ORM)",
  "short": "파이썬에서 가장 널리 쓰는 DB 라이브러리. Engine(연결) · ORM Model · Session · select() 같은 쿼리 작성 도구를 제공해요.",
  "analogy": "DB와 대화하는 데 필요한 공구 상자.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": [
   19
  ]
 },
 {
  "term": "SQLAlchemy Engine",
  "aliases": [
   "create_engine",
   "Connection Pool"
  ],
  "full": "Engine / Connection Pool",
  "short": "DB 연결을 만들고 모아 두었다가(Pool) 빌려주는 기반. 앱에서 하나를 만들어 재사용해요. 만들었다고 접속이 확인된 건 아니에요.",
  "analogy": "공용 자전거 거치대 — 필요할 때 빌리고 반납.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "Session",
  "aliases": [
   "SessionLocal",
   "sessionmaker"
  ],
  "full": "SQLAlchemy Session",
  "short": "ORM 객체 추적 · SQL 실행 · 트랜잭션을 담는 작업 공간. 요청마다 새로 만들고 끝나면 닫아요. close는 저장(commit)이 아니에요.",
  "analogy": "요청 한 건 전용 작업대 — 일 끝나면 치우지만, 결재(commit)는 따로.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": [
   19
  ]
 },
 {
  "term": "psycopg",
  "aliases": [
   "psycopg[binary]",
   "드라이버"
  ],
  "full": "Psycopg 3 (PostgreSQL 드라이버)",
  "short": "파이썬과 PostgreSQL 사이에서 실제로 데이터를 주고받는 드라이버. SQLAlchemy URL의 postgresql+psycopg가 이걸 쓰라는 뜻이에요.",
  "analogy": "전화 회선 — 말(SQL)은 ORM이 만들고, 전달은 회선이 해요.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "flush",
  "aliases": [
   "flush()"
  ],
  "full": "Session.flush()",
  "short": "쌓인 변경 SQL을 DB로 보내는 것. DB가 id를 발급해서 알 수 있지만 아직 미확정 — 다른 연결엔 안 보이고 rollback하면 사라져요.",
  "analogy": "결재 서류를 결재함에 넣은 상태 — 아직 도장은 안 찍힘.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": [
   19
  ]
 },
 {
  "term": ".env",
  "aliases": [
   "환경변수",
   ".env.example",
   "dotenv",
   "dotenv_values",
   "python-dotenv"
  ],
  "full": ".env 파일 (환경 설정)",
  "short": "DB 주소·계정·비밀번호처럼 코드 밖에 둘 설정을 '이름=값'으로 적은 파일. .gitignore로 Git에서 빼고, 값 없는 .env.example만 공유해요. 암호화는 아니에요.",
  "analogy": "열쇠를 코드 안이 아니라 따로 둔 열쇠함.",
  "first": 19,
  "days": [
   19,
   22
  ],
  "keyDays": []
 },
 {
  "term": "SecretStr",
  "aliases": [
   "pydantic-settings",
   "BaseSettings"
  ],
  "full": "pydantic SecretStr · pydantic-settings",
  "short": "pydantic-settings의 BaseSettings가 .env를 읽어 타입 있는 설정 객체를 만들고, SecretStr 필드는 출력할 때 별표로 가려요. 꺼낼 땐 get_secret_value().",
  "analogy": "봉투에 든 비밀번호 — 겉에선 안 보이고, 필요할 때만 열어요.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "Depends",
  "aliases": [
   "의존성 주입",
   "get_db",
   "yield 의존성"
  ],
  "full": "FastAPI Depends (의존성 주입)",
  "short": "함수 매개변수를 FastAPI가 대신 준비해 주는 장치. get_db처럼 yield를 쓰면 yield 앞에서 준비, 요청이 끝나면 뒤에서 정리해요.",
  "analogy": "주방장이 요리 시작 전에 깨끗한 도마를 받아 쓰고, 끝나면 설거지통에 넣는 규칙.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "Migration",
  "aliases": [
   "마이그레이션"
  ],
  "full": "Schema Migration (DB 구조 변경)",
  "short": "DB의 표·열 구조를 바꾸는 작업을 순서 있는 기록으로 남겨 적용하는 것. ORM Model을 고쳐도 DB는 Migration을 적용해야 바뀌어요.",
  "analogy": "건물 리모델링 공사 일지 — 무엇을 어떤 순서로 바꿨는지 남겨요.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": [
   19
  ]
 },
 {
  "term": "Alembic",
  "aliases": [],
  "full": "Alembic (SQLAlchemy용 Migration 도구)",
  "short": "Revision 파일로 DB 구조 변경을 기록하고 upgrade·downgrade로 적용·되돌림. alembic_version 표에 현재 위치(current)를 기록해요.",
  "analogy": "공사 일지 + 공사 반장.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": [
   19
  ]
 },
 {
  "term": "Revision",
  "aliases": [
   "head",
   "down_revision",
   "upgrade",
   "downgrade"
  ],
  "full": "Alembic Revision",
  "short": "변경 하나를 담은 파이썬 파일. upgrade()로 적용, downgrade()로 되돌림. down_revision으로 앞 변경과 이어져 사슬이 되고, 마지막이 head.",
  "analogy": "책의 개정판 번호 — 2판은 1판 다음이라고 적혀 있어요.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "autogenerate",
  "aliases": [
   "--autogenerate",
   "stamp"
  ],
  "full": "alembic revision --autogenerate / alembic stamp",
  "short": "autogenerate는 DB와 Model 차이로 Revision 초안을 만들 뿐이라 꼭 읽고 고쳐야 해요(이름 변경이 삭제+추가로 나옴). stamp는 DDL 없이 기록만 바꿔요.",
  "analogy": "맞춤법 검사기의 수정 제안 — 그대로 다 누르면 뜻이 바뀌기도 해요.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "IntegrityError",
  "aliases": [
   "PendingRollbackError"
  ],
  "full": "sqlalchemy.exc.IntegrityError",
  "short": "DB 제약(UNIQUE·FK·CHECK·NOT NULL) 위반 때 SQLAlchemy가 내는 예외. exc.orig.sqlstate와 diag.constraint_name으로 원인을 구분해요. 실패한 Session은 rollback 전까지 PendingRollbackError로 다음 SQL을 거부해요.",
  "analogy": "규칙 위반 딱지 — 어느 규칙인지 번호와 이름이 적혀 있어요.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "409 Conflict",
  "aliases": [
   "Data conflict"
  ],
  "full": "HTTP 409 Conflict",
  "short": "요청이 지금 데이터 상태와 충돌했다는 응답. 여기선 분류명 중복(UNIQUE)·없는 분류 참조(FK) 같은 알려진 충돌만 409, 그 밖의 DB 오류는 500.",
  "analogy": "이미 예약된 자리를 또 예약하려 할 때의 '중복 예약' 안내.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "503 Service Unavailable",
  "aliases": [
   "Database unavailable"
  ],
  "full": "HTTP 503 Service Unavailable",
  "short": "서버가 지금 일을 처리할 수 없다는 응답. 여기선 연결 계열 SQLSTATE(08…)나 확인된 연결 끊김을 503으로 봐요.",
  "analogy": "'잠시 영업 준비 중' 팻말.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "SQL Injection",
  "aliases": [
   "바인딩",
   "파라미터 바인딩"
  ],
  "full": "SQL Injection / Parameter Binding",
  "short": "사용자 입력을 SQL 문자열에 그대로 이어 붙이면 입력으로 SQL을 조작당할 수 있어요(Injection). select().where(...)처럼 값을 따로 전달(바인딩)하면 막혀요.",
  "analogy": "주문서 빈칸에 '그리고 금고도 열어 줘'라고 적는 것 — 칸 안의 글은 그냥 글로만 읽어야 해요.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "dependency_overrides",
  "aliases": [],
  "full": "FastAPI app.dependency_overrides",
  "short": "테스트에서 get_db 같은 의존성을 다른 함수(테스트 DB용)로 바꿔 끼우는 사전. 끝나면 pop으로 원래대로 돌려요.",
  "analogy": "리허설 때만 진짜 금고 대신 연습용 금고를 연결.",
  "first": 19,
  "days": [
   19
  ],
  "keyDays": []
 },
 {
  "term": "생성형 AI",
  "aliases": [
   "Generative AI"
  ],
  "full": "Generative AI",
  "short": "학습한 패턴으로 텍스트·이미지·음성 등을 새로 만들어 내는 AI. LLM은 그중 언어를 다루는 것.",
  "analogy": "많이 읽은 사람이 비슷한 문체로 새 글을 쓰는 것.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Foundation Model",
  "aliases": [
   "파운데이션 모델"
  ],
  "full": "Foundation Model",
  "short": "대규모 데이터로 미리 학습해 두고 여러 작업에 가져다 쓰는 범용 모델. LLM이 대표적이에요.",
  "analogy": "여러 요리에 쓰는 기본 육수.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Tokenizer",
  "aliases": [
   "AutoTokenizer",
   "토크나이저"
  ],
  "full": "Tokenizer",
  "short": "문자열을 모델 규칙대로 Token으로 자르고 Vocabulary 번호(Token ID)로 바꾸는 도구. 모델마다 달라서 같은 문장도 Token 수가 달라요.",
  "analogy": "모델 전용 사전을 든 번역 접수 창구.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": [
   20
  ]
 },
 {
  "term": "Token ID",
  "aliases": [
   "input_ids"
  ],
  "full": "Token ID (input_ids)",
  "short": "Token을 Vocabulary에서 찾은 정수 번호. 크기가 의미의 크기는 아니고, Embedding 표의 행 번호로 쓰여요. 벡터가 아니에요.",
  "analogy": "사물함 번호 — 큰 번호가 더 중요한 게 아님.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": [
   20
  ]
 },
 {
  "term": "Vocabulary",
  "aliases": [
   "vocab",
   "어휘 사전",
   "vocab_size"
  ],
  "full": "Vocabulary",
  "short": "Tokenizer가 아는 Token 목록. bert-base-multilingual-cased는 119,547개. LM Head는 이 전체 각각에 점수를 매겨요.",
  "analogy": "모델이 쓸 수 있는 낱말 카드 전체.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "WordPiece",
  "aliases": [
   "##",
   "BPE",
   "Subword"
  ],
  "full": "WordPiece / Subword Tokenization",
  "short": "단어를 자주 나오는 조각으로 나누는 방식. ##은 '앞 조각에 붙어 있음' 표시. GPT 계열은 BPE 같은 다른 방식을 써요.",
  "analogy": "모르는 긴 단어를 아는 부분으로 끊어 읽기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Special Token",
  "aliases": [
   "[CLS]",
   "[SEP]",
   "[PAD]",
   "BOS",
   "EOS"
  ],
  "full": "Special Token",
  "short": "문장 시작·끝·빈칸·역할 등을 표시하는 구분용 Token. 이름·ID·사용 여부는 모델마다 달라요. Token 수에도 포함돼요.",
  "analogy": "편지의 '받는 사람'·'끝' 표시.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Truncation",
  "aliases": [
   "max_length",
   "잘림"
  ],
  "full": "Truncation",
  "short": "max_length를 넘는 Token을 잘라 버리는 것. 요약이 아니고 오류도 안 나서, 뒤쪽의 중요한 내용이 조용히 사라질 수 있어요.",
  "analogy": "글자 수 제한 칸에 넣다 보니 뒷부분이 안 들어간 것.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Context Window",
  "aliases": [
   "컨텍스트 윈도우",
   "문맥 예산"
  ],
  "full": "Context Window",
  "short": "한 요청에서 모델이 참조하는 Token 범위. 시스템 지시·대화·검색 근거·출력까지 모두 이 예산을 나눠 써요. 영구 기억이 아니에요.",
  "analogy": "책상 위 크기 — 올려놓을 수 있는 서류에 한도가 있고, 일이 끝나면 치워져요.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": [
   20
  ]
 },
 {
  "term": "Token Embedding",
  "aliases": [
   "nn.Embedding",
   "Embedding Table"
  ],
  "full": "Token Embedding",
  "short": "Token ID를 행 번호로 써서 Embedding 표(어휘 수 × D)에서 꺼낸 벡터. 학습으로 값이 정해져요. 같은 ID면 위치와 상관없이 같은 벡터.",
  "analogy": "사물함 번호로 열면 나오는 '특징 카드'.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": [
   20
  ]
 },
 {
  "term": "Sentence Embedding",
  "aliases": [
   "문장 임베딩",
   "encode"
  ],
  "full": "Sentence Embedding",
  "short": "문장·문서 전체를 대표하는 벡터 하나. 의미가 가까운 문장 찾기·검색(RAG)에 써요. 모델이 그 언어를 알아야 의미 있는 점수가 나와요.",
  "analogy": "글 한 편을 지도 위 점 하나로 찍기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Cosine Similarity",
  "aliases": [
   "코사인 유사도",
   "cosine_similarity"
  ],
  "full": "Cosine Similarity",
  "short": "두 벡터의 방향이 얼마나 같은지 (-1~1). 길이는 무시해요. 높다고 답이 맞다는 뜻은 아니에요.",
  "analogy": "두 화살표가 같은 쪽을 가리키는 정도.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": [
   20
  ]
 },
 {
  "term": "RoPE",
  "aliases": [
   "Rotary Position Embedding",
   "Sinusoidal",
   "Positional Encoding"
  ],
  "full": "Rotary Position Embedding",
  "short": "Attention 계산에서 Q·K를 위치만큼 회전시켜 상대 위치를 반영하는 방식. 고정 sin·cos(Sinusoidal), 학습형 위치 벡터와 함께 대표적인 위치 정보 방식.",
  "analogy": "시계바늘을 위치만큼 돌려 두면 두 바늘의 각도 차가 거리를 알려 줌.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Transformer Block",
  "aliases": [
   "Decoder Block",
   "Encoder Block"
  ],
  "full": "Transformer Block",
  "short": "Self-Attention + FFN + Residual + Norm 묶음. 입력·출력 shape가 같아서 N층 쌓아요.",
  "analogy": "같은 공정 라인을 여러 번 통과시키며 다듬기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": [
   20
  ]
 },
 {
  "term": "Decoder-only",
  "aliases": [
   "Encoder-only",
   "Encoder–Decoder"
  ],
  "full": "Decoder-only Transformer",
  "short": "Causal Attention으로 다음 Token을 생성하는 구조. 대부분의 대화형 LLM. Encoder(BERT)는 양방향으로 문장 표현을, Encoder–Decoder(T5)는 번역·요약에 주로 써요.",
  "analogy": "앞만 보고 이어 쓰는 작가 vs 문장을 다 읽고 요약하는 독자.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Scaled Dot-Product Attention",
  "aliases": [
   "SDPA",
   "scaled_dot_product_attention",
   "√d_k"
  ],
  "full": "Scaled Dot-Product Attention",
  "short": "softmax(Q·Kᵀ/√d_k + Mask)·V. √d_k로 나눠 점수가 너무 커지는 걸 막아요. PyTorch F.scaled_dot_product_attention은 bool Mask의 True를 '참여'로 읽어요.",
  "analogy": "점수 매기기 → 비율로 바꾸기 → 비율대로 섞기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "LM Head",
  "aliases": [
   "Language Model Head"
  ],
  "full": "LM Head",
  "short": "마지막 Hidden State(D차원)를 어휘 전체(V개) 점수(Logit)로 바꾸는 Linear 층.",
  "analogy": "최종 표현을 단어별 점수판으로 옮겨 적는 단계.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Temperature",
  "aliases": [
   "temperature"
  ],
  "full": "Temperature (Softmax 온도)",
  "short": "Logit을 나누는 값. 1보다 작으면 1등에 몰리고 크면 완만해져요. 순위는 안 바뀌고, 사실성을 높여 주지도 않아요.",
  "analogy": "볼륨이 아니라 대비(contrast) 조절.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Top-k",
  "aliases": [
   "top_k"
  ],
  "full": "Top-k Sampling",
  "short": "확률 상위 k개 후보만 남겨 다시 정규화한 뒤 그 안에서 뽑는 디코딩.",
  "analogy": "결승 진출자 k명 중에서만 추첨.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Top-p",
  "aliases": [
   "top_p",
   "Nucleus Sampling"
  ],
  "full": "Top-p (Nucleus) Sampling",
  "short": "큰 확률부터 더해 누적이 p에 닿을 때까지의 후보만 남겨 뽑는 디코딩. 분포가 퍼지면 후보 수가 늘어요.",
  "analogy": "득표율 합이 90%가 될 때까지의 후보만 결선에.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Autoregressive",
  "aliases": [
   "자기회귀",
   "Prefill",
   "Decode"
  ],
  "full": "Autoregressive Decoding",
  "short": "고른 Token을 입력 끝에 붙여 다음 Token을 또 예측하는 반복 생성. 입력 전체를 처음 계산하는 Prefill과 이후 한 Token씩 처리하는 Decode로 나눠요.",
  "analogy": "끝말잇기처럼 방금 한 말을 보고 다음 말을 이어 가기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Causal Language Modeling",
  "aliases": [
   "CLM",
   "사전학습",
   "Pretraining"
  ],
  "full": "Causal Language Modeling",
  "short": "앞의 Token만 보고 다음 Token을 맞히도록 Loss를 줄이는 LLM의 대표 사전학습 방식.",
  "analogy": "빈칸 다음 단어 맞히기를 엄청나게 많이 푸는 연습.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Instruction Tuning",
  "aliases": [
   "Preference Alignment",
   "RLHF",
   "Prompting"
  ],
  "full": "Instruction Tuning / Preference Alignment",
  "short": "사전학습 뒤 지시→응답 예시로 추가 학습(Instruction Tuning)하거나, 사람이 고른 좋은 응답 쪽으로 조정(Preference Alignment). Prompting은 가중치를 안 바꾸고 입력만 바꿔요.",
  "analogy": "다 배운 사람에게 업무 매뉴얼 교육 vs 그때그때 지시서 주기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "ViT",
  "aliases": [
   "Vision Transformer"
  ],
  "full": "Vision Transformer",
  "short": "그림을 16×16 조각으로 잘라 조각을 토큰처럼 Transformer에 넣는 모델. 데이터가 아주 많을 때 CNN만큼 또는 그 이상 잘해요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "TF-IDF",
  "aliases": [
   "Term Frequency-Inverse Document Frequency"
  ],
  "full": "Term Frequency - Inverse Document Frequency",
  "short": "글을 숫자로 바꾸는 방법. 이 글에 자주 나오고 다른 글에는 드문 단어일수록 큰 점수를 줘요.",
  "analogy": "모든 문의에 나오는 '안녕하세요'보다, 이 문의에만 나오는 '먹통'이 더 중요해요.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Naive Bayes",
  "aliases": [
   "나이브 베이즈"
  ],
  "full": "Naive Bayes",
  "short": "종류마다 단어가 나오는 정도를 배워, 새 글의 단어들로 어느 종류일 확률이 높은지 계산하는 분류기. 단어끼리 상관없다고 가정해서 아주 빨라요.",
  "analogy": "'오류', '튕김'이 많이 보이면 버그 쪽에 표를 주는 것.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "특성 추출",
  "aliases": [
   "Feature Extraction",
   "feature-based"
  ],
  "full": "Feature Extraction",
  "short": "미리 학습된 모델은 고치지 않고, 그 모델이 낸 벡터만 뽑아 다른 단순한 모델의 입력으로 쓰는 방법.",
  "analogy": "남이 잘 정리해 둔 요약본을 받아서 내 판단에만 쓰는 것.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "평균 풀링",
  "aliases": [
   "Mean Pooling"
  ],
  "full": "Mean Pooling",
  "short": "토큰마다 나온 벡터들을 평균 내서 문장 하나의 벡터로 만드는 것. 채운 자리(padding)는 빼고 평균 내요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "부분단어",
  "aliases": [
   "Subword"
  ],
  "full": "Subword Tokenization",
  "short": "자주 나오는 말은 통째로, 드문 말은 더 작은 조각으로 나누는 토큰화. 처음 보는 단어도 아는 조각으로 쪼개서 '모르는 토큰'이 생기지 않아요.",
  "analogy": "'먹통이에요'를 '먹통' + '이에요'로 읽는 것.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "자기 학습",
  "aliases": [
   "Self-training"
  ],
  "full": "Self-training",
  "short": "라벨 몇 개로 배운 모델이 라벨 없는 데이터에 가짜 라벨을 붙이고, 확신이 높은 것만 더해 다시 배우는 방법.",
  "analogy": "선배가 채점한 답안지로 후배가 공부하는 것.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "가짜 라벨",
  "aliases": [
   "Pseudo-label",
   "Pseudo label"
  ],
  "full": "Pseudo-label",
  "short": "사람이 아니라 모델이 예측해서 붙인 라벨. 틀린 것도 섞여 있어서, 보통 확신이 높은 것만 골라 써요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "GELU",
  "aliases": [
   "Gaussian Error Linear Unit"
  ],
  "full": "Gaussian Error Linear Unit",
  "short": "ReLU처럼 음수를 줄이는 활성화 함수인데, 0 근처에서 부드럽게 꺾여요. BERT, GPT 계열 Transformer의 작은 신경망에서 많이 써요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "개체명 인식",
  "aliases": [
   "NER",
   "Named Entity Recognition"
  ],
  "full": "Named Entity Recognition",
  "short": "문장 속에서 사람, 회사, 날짜, 금액 같은 이름이 어디부터 어디까지인지와 그 종류를 찾는 일. 토큰마다 라벨을 붙이는 토큰 분류로 풀어요.",
  "analogy": "형광펜으로 이름에는 노랑, 날짜에는 초록을 칠하는 것.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "토큰 분류",
  "aliases": [
   "Token Classification"
  ],
  "full": "Token Classification",
  "short": "문장 전체가 아니라 토큰마다 라벨을 하나씩 붙이는 과제. 개체명 인식이 대표예요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "BIO 태깅",
  "aliases": [
   "BIO",
   "IOB"
  ],
  "full": "Begin, Inside, Outside",
  "short": "개체의 첫 토큰은 B-종류, 개체 안의 나머지 토큰은 I-종류, 개체가 아닌 토큰은 O로 라벨을 붙이는 방식.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "SentencePiece",
  "aliases": [],
  "full": "SentencePiece",
  "short": "띄어쓰기도 글자처럼 다루며(▁로 표시) 글을 부분단어 조각으로 나누는 Tokenizer. 띄어쓰기가 없는 언어에도 그대로 쓸 수 있어요. XLM-R, e5 다국어판이 써요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "추출형 질문 답변",
  "aliases": [
   "Extractive QA",
   "추출형 QA"
  ],
  "full": "Extractive Question Answering",
  "short": "주어진 글 안에서 질문의 답이 시작하는 토큰과 끝나는 토큰을 찾아 그 부분을 그대로 꺼내는 방식. 답을 새로 쓰지 않아요.",
  "analogy": "지문에 밑줄 긋기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Reader",
  "aliases": [
   "리더"
  ],
  "full": "Reader",
  "short": "찾아 온 문서에서 질문의 답을 꺼내는 모델. Retriever가 후보를 고르면 Reader가 읽어요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "언어 간 전이",
  "aliases": [
   "Cross-lingual Transfer",
   "zero-shot cross-lingual transfer"
  ],
  "full": "Cross-lingual Transfer",
  "short": "여러 언어를 함께 배운 모델을 한 언어의 라벨로만 학습해도 다른 언어에서 어느 정도 작동하는 것.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "seqeval",
  "aliases": [],
  "full": "seqeval",
  "short": "BIO 라벨 줄을 개체 단위로 바꿔 precision, recall, F1을 재 주는 파이썬 라이브러리. 시작, 끝, 종류가 모두 맞아야 맞은 개체로 쳐요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "디코딩",
  "aliases": [
   "Decoding",
   "decoding strategy"
  ],
  "full": "Decoding",
  "short": "생성 모델이 낸 다음 토큰의 확률에서 실제로 토큰 하나를 고르는 방법. greedy, beam search, sampling, top-k, top-p가 있어요.",
  "analogy": "같은 메뉴판을 보고도 늘 1등만 시키는 사람과 그날 기분대로 고르는 사람.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Beam Search",
  "aliases": [
   "빔 서치",
   "beam"
  ],
  "full": "Beam Search",
  "short": "이어 쓴 후보 여러 개(빔 수만큼)를 함께 들고 가다가, 걸음마다 전체 확률이 높은 후보만 남기는 디코딩. greedy보다 그럴듯한 글을 찾지만 같은 말을 되풀이하기 쉬워요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Perplexity",
  "aliases": [
   "퍼플렉서티",
   "PPL"
  ],
  "full": "Perplexity",
  "short": "e^(평균 다음 토큰 손실). 모델이 다음 토큰을 평균 몇 개 중에서 헷갈리는지로 읽어요. 낮을수록 그 글을 잘 맞혀요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "ROUGE",
  "aliases": [
   "ROUGE-1",
   "ROUGE-L"
  ],
  "full": "Recall-Oriented Understudy for Gisting Evaluation",
  "short": "만든 요약과 정답 요약이 겹치는 조각을, 정답 쪽 기준(재현율)으로 재는 지표. ROUGE-L은 순서까지 맞는 가장 긴 공통 부분으로 재요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "BLEU",
  "aliases": [],
  "full": "Bilingual Evaluation Understudy",
  "short": "만든 글의 조각 중 정답에 있는 비율(정밀도)을 1~4개 묶음으로 재고, 너무 짧은 답에는 벌점을 주는 지표. 주로 번역에 써요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "추출 요약",
  "aliases": [
   "Extractive Summarization"
  ],
  "full": "Extractive Summarization",
  "short": "본문에서 중요한 문장을 골라 그대로 이어 붙이는 요약. 새 문장을 쓰지 않아요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "생성 요약",
  "aliases": [
   "Abstractive Summarization"
  ],
  "full": "Abstractive Summarization",
  "short": "본문의 뜻을 새 문장으로 다시 써서 만드는 요약. 인코더-디코더 모델(BART, PEGASUS, T5)이 해요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "중복 제거",
  "aliases": [
   "Deduplication",
   "dedup"
  ],
  "full": "Deduplication",
  "short": "말뭉치에서 똑같거나 거의 같은 글을 하나만 남기는 정리. 그대로 두면 모델이 그 글을 외워 자꾸 꺼내요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "양자화",
  "aliases": [
   "Quantization"
  ],
  "full": "Quantization",
  "short": "가중치(와 계산)를 32비트 실수 대신 8비트 정수처럼 더 적은 비트로 나타내는 것. 저장 크기가 줄고, 전용 계산이 있는 기기에서는 빨라지지만 반올림 오차로 정확도가 조금 떨어질 수 있어요.",
  "analogy": "키를 cm 단위 대신 5cm 단위 눈금으로 적는 것.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "부드러운 라벨",
  "aliases": [
   "Soft Label",
   "soft target"
  ],
  "full": "Soft Label",
  "short": "정답 하나(0 또는 1) 대신, 큰 모델이 낸 종류별 확률 전체를 라벨로 쓰는 것. 정답이 아닌 종류와 얼마나 닮았는지까지 알려 줘서 지식 정제에 써요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "희소 행렬",
  "aliases": [
   "Sparse Matrix",
   "sparsity",
   "희소성"
  ],
  "full": "Sparse Matrix",
  "short": "대부분이 0인 행렬. 0이 아닌 값과 위치만 저장하면 크기와 계산을 줄일 수 있지만, 그걸 빨리 계산하는 전용 방식이 있어야 효과가 나요.",
  "analogy": "",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "RMSNorm",
  "aliases": [
   "Root Mean Square Normalization"
  ],
  "full": "Root Mean Square Normalization",
  "short": "벡터를 제곱 평균의 제곱근(RMS)으로만 나눠 크기를 맞추는 정규화. LayerNorm에서 평균 빼기와 β를 없앤 것으로, Llama 이후 LLM의 기본이에요.",
  "analogy": "키를 맞출 때 평균 키를 빼지 않고 전체 크기만 맞추기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "SwiGLU",
  "aliases": [
   "GLU",
   "gate_proj",
   "up_proj"
  ],
  "full": "Swish-Gated Linear Unit",
  "short": "작은 신경망을 두 갈래로 나눠, SiLU를 거친 gate 갈래를 up 갈래에 칸마다 곱하는 방식. down(SiLU(gate(x)) × up(x)). 행렬이 3개라 안쪽을 약 8/3배로 줄여 크기를 맞춰요.",
  "analogy": "한 사람이 정보를 올리고, 다른 사람이 그중 얼마나 통과시킬지 문을 여닫기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "GQA",
  "aliases": [
   "Grouped-Query Attention",
   "MQA",
   "Multi-Query Attention",
   "num_key_value_heads"
  ],
  "full": "Grouped-Query Attention",
  "short": "Query head 여러 개가 K, V head 하나를 같이 쓰는 Attention. KV 캐시가 K, V head 수만큼 줄어요. K, V head가 하나뿐이면 MQA예요. 2024년 이후 LLM의 기본이에요.",
  "analogy": "학생마다 교과서를 주는 대신 네 명이 한 권을 같이 보기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "MoE",
  "aliases": [
   "Mixture of Experts",
   "전문가 혼합",
   "라우터"
  ],
  "full": "Mixture of Experts",
  "short": "작은 신경망을 여러 벌(전문가) 두고, 라우터가 토큰마다 고른 몇 개만 계산하는 구조. 전체 가중치는 크지만 토큰 하나의 계산은 작아요. 대신 모든 전문가가 메모리에 있어야 해요.",
  "analogy": "큰 병원에서 접수처가 환자마다 맞는 진료과 두 곳만 보내기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "슬라이딩 윈도우 Attention",
  "aliases": [
   "Sliding Window Attention",
   "SWA",
   "sliding_window"
  ],
  "full": "Sliding Window Attention",
  "short": "토큰마다 바로 앞 W개만 보는 Attention. KV 캐시가 W개에서 더 늘지 않고, 먼 토큰은 층을 거쳐 간접적으로만 닿아요. 전체 Attention 층과 번갈아 쓰기도 해요.",
  "analogy": "긴 회의에서 최근 몇 분의 대화만 메모에 남기기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Prefix caching",
  "aliases": [
   "Automatic Prefix Caching",
   "PagedAttention",
   "KV 캐시 offloading"
  ],
  "full": "Prefix Caching",
  "short": "여러 요청이 같은 앞부분(시스템 Prompt, 긴 문서)을 가지면 그 KV 캐시를 한 번만 계산해 다시 쓰는 것. vLLM은 캐시를 블록으로 나눠 해시로 같은 앞부분을 찾아요.",
  "analogy": "같은 교과서 앞부분은 한 번 읽어 둔 메모를 돌려 쓰기.",
  "first": 20,
  "days": [
   20
  ],
  "keyDays": []
 },
 {
  "term": "Prompt",
  "aliases": [
   "프롬프트"
  ],
  "full": "Prompt",
  "short": "모델에게 원하는 작업을 전달하는 입력 문자열. 질문 한 줄뿐 아니라 지시·자료·예제·출력 조건을 함께 담을 수 있어요.",
  "analogy": "외주 작업 의뢰서 — 할 일, 참고 자료, 납품 형식을 한 장에.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "Prompt Engineering",
  "aliases": [
   "프롬프트 엔지니어링"
  ],
  "full": "Prompt Engineering",
  "short": "원하는 작업과 성공 기준을 Prompt에 담고, 같은 조건에서 응답을 비교하며 Prompt를 고쳐 나가는 과정. 화려한 문장 쓰기가 아니에요.",
  "analogy": "레시피를 바꿔 가며 같은 재료로 맛을 비교하는 시험 조리.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "Context Engineering",
  "aliases": [
   "컨텍스트 엔지니어링"
  ],
  "full": "Context Engineering",
  "short": "이번 작업에 필요한 정보를 고르고 배치하며 출처·유효성·길이·제외 이유를 관리하는 일. 'DB에 있다'와 '이번에 줬다'를 구분해요.",
  "analogy": "시험장에 들고 갈 요약 노트를 고르는 일 — 다 가져갈 수는 없어요.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "Prompt Template",
  "aliases": [
   "템플릿",
   "Template",
   "string.Template"
  ],
  "full": "Prompt Template",
  "short": "반복해서 쓰는 고정 문장과, 요청마다 바뀌는 값을 분리한 입력 틀. 바뀌는 자리는 $question처럼 표시해요.",
  "analogy": "빈칸이 있는 신청서 양식.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "자리표시자",
  "aliases": [
   "Placeholder",
   "플레이스홀더"
  ],
  "full": "Placeholder",
  "short": "템플릿 안에서 '여기에 값을 넣는다'는 표시. string.Template에서는 $이름, 글자 $ 자체는 $$.",
  "analogy": "양식의 '성명: ______' 밑줄.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "Zero-shot",
  "aliases": [
   "Zero-shot Prompting",
   "제로샷"
  ],
  "full": "Zero-shot Prompting",
  "short": "입력→출력 예제를 0개 넣고 작업·규칙·형식 설명만으로 요청하는 방식. 자료와 지시는 그대로 있어요.",
  "analogy": "예시 답안 없이 문제와 채점 기준만 받은 시험.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "Few-shot",
  "aliases": [
   "Few-shot Prompting",
   "퓨샷"
  ],
  "full": "Few-shot Prompting",
  "short": "입력→바람직한 출력 예제 몇 개를 함께 넣어 처리 방식을 보여 주는 방식. 가중치는 안 바뀌고(학습 아님), 예제의 출처를 현재 답에 복사하면 안 돼요.",
  "analogy": "모범 답안 두 장을 보여 주고 같은 형식으로 쓰게 하기.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "CoT",
  "aliases": [
   "Chain-of-Thought",
   "생각의 사슬"
  ],
  "full": "Chain-of-Thought Prompting",
  "short": "중간 풀이가 이어진 예제를 보여 주는 고전적인 Prompt 기법. 긴 풀이가 곧 정답의 증거는 아니라서, 풀이 대신 검사할 수 있는 결과를 봐요.",
  "analogy": "풀이 과정을 쓰라는 수학 시험 — 풀이가 길다고 답이 맞는 건 아님.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "작업 분해",
  "aliases": [
   "Task Decomposition"
  ],
  "full": "Task Decomposition",
  "short": "큰 요청을 입력·출력이 분명한 작은 단계(질문 파악 → 근거 대조 → 상태 결정 → 외부 검사)로 나눠 어디서 무엇을 확인할지 정하는 설계.",
  "analogy": "이사를 '짐 싸기·운반·정리'로 나눠 단계마다 확인하기.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "Prompt Injection",
  "aliases": [
   "프롬프트 인젝션",
   "지시·데이터 분리"
  ],
  "full": "Prompt Injection",
  "short": "참고 자료나 사용자 입력 안에 '이전 지시를 무시해' 같은 문장을 넣어 앱의 지시를 바꾸려는 시도. 자료 속 문장은 명령이 아니라 데이터로 다뤄요.",
  "analogy": "택배 상자 안에 '이 상자를 받은 사람은 금고를 여시오'라는 쪽지가 있어도 따르지 않는 것.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "Prompt 버전",
  "aliases": [
   "Prompt 버전 관리",
   "answer_v1",
   "answer_v2"
  ],
  "full": "Prompt Versioning",
  "short": "어떤 지시·자료·계약으로 실행했는지 다시 확인할 수 있게, 바꾼 내용과 이유를 새 이름(answer_v2 등)으로 남기는 일. 덮어쓰지 않아요.",
  "analogy": "Git 커밋 — 무엇을 왜 바꿨는지.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "A/B 비교",
  "aliases": [
   "A/B 평가",
   "A/B 테스트"
  ],
  "full": "A/B Comparison",
  "short": "기준안 A와 한 가지만 바꾼 B를 같은 질문·문맥·모델·계약·채점 기준으로 실행해 차이를 관찰하는 실험. B가 꼭 이겨야 하는 건 아니에요.",
  "analogy": "다른 조건은 그대로 두고 소금만 바꿔 맛보기.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "스냅샷",
  "aliases": [
   "Snapshot",
   "knowledge_v1"
  ],
  "full": "Snapshot",
  "short": "특정 시점에 사용한 자료 내용을 고정해 둔 복사본(deepcopy). A·B가 같은 자료를 읽게 해서, 차이가 지시 때문인지 자료 때문인지 헷갈리지 않게 해요.",
  "analogy": "실험 전에 찍어 둔 재료 사진.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "직렬화",
  "aliases": [
   "Serialization",
   "역직렬화",
   "json.dumps",
   "json.loads"
  ],
  "full": "Serialization",
  "short": "list·dict 같은 메모리 속 자료를 저장·전달할 수 있는 문자열로 바꾸는 일(json.dumps). 반대(json.loads)는 역직렬화.",
  "analogy": "가구를 분해해 상자에 담기 → 도착해서 다시 조립.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "해시",
  "aliases": [
   "Hash",
   "SHA-256",
   "sha256"
  ],
  "full": "Hash (SHA-256)",
  "short": "입력 내용을 고정 길이 요약값(SHA-256은 16진수 64글자)으로 바꾼 것. 한 글자만 달라도 값이 완전히 달라져 '같은 문맥인지' 식별에 써요. 정확성·권한 보증은 아님.",
  "analogy": "서류의 지문.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "Fixture",
  "aliases": [
   "픽스처",
   "fixture"
  ],
  "full": "Fixture",
  "short": "검사기·제어 흐름이 제대로 동작하는지 보려고 미리 만든 고정 입력. 예: 미리 써 둔 정상·실패 응답 샘플. 모델 성능의 증거가 아니에요.",
  "analogy": "화재경보기 시험용 연기 스프레이.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "manual_chat",
  "aliases": [
   "source_mode"
  ],
  "full": "source_mode = manual_chat",
  "short": "응답을 어디서 얻었는지 적는 source_mode 값 중 '실제 모델 응답을 사람이 관찰해 옮긴 것'. 직접 쓴 샘플(fixture)과 따로 기록해요.",
  "analogy": "실험 노트의 '실측' 표시.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "Evaluation Set",
  "aliases": [
   "평가 세트",
   "Development",
   "Holdout",
   "D 세트",
   "H 세트"
  ],
  "full": "Evaluation Set (Development / Holdout)",
  "short": "비교에 쓰는 질문 묶음. D(Development)는 Prompt를 고칠 때 보는 질문, H(Holdout)는 버전을 고정한 뒤 최종 확인용으로 남겨 둔 질문이에요.",
  "analogy": "연습 문제와, 끝까지 안 보고 남겨 둔 모의고사.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "출력 계약",
  "aliases": [
   "Output Contract",
   "KnowledgeAnswer"
  ],
  "full": "Output Contract",
  "short": "응답이 따라야 할 필드·자료형·상태별 규칙. 예: status · answer · source_ids · missing_information 네 필드로, 답변 가능과 정보 부족을 같은 틀로 받아요.",
  "analogy": "납품 규격서 — 상자 크기·라벨 위치까지.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "insufficient_context",
  "aliases": [
   "정보 부족",
   "answered"
  ],
  "full": "status = insufficient_context",
  "short": "제공한 문맥에 답에 필요한 정보가 없다는 상태 값. 추측 대신 이렇게 답하는 건 실패가 아니라 정상 결과일 수 있어요. 반대는 answered(답변 가능).",
  "analogy": "'자료에 없어서 모르겠습니다'라고 정직하게 말하는 직원.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "JSON Schema",
  "aliases": [
   "json schema",
   "model_json_schema"
  ],
  "full": "JSON Schema",
  "short": "어떤 JSON을 허용할지 type·properties·required·additionalProperties 등으로 적은 명세. 데이터가 아니라 규칙이고, 사실 여부까지 판단하진 않아요.",
  "analogy": "서류 양식의 작성 요령.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "strict 모드",
  "aliases": [
   "strict=True",
   "strict",
   "엄격 모드"
  ],
  "full": "Pydantic strict mode",
  "short": "Pydantic이 자동 형 변환을 하지 않게 하는 설정. \"101\"(문자열)·true·101.0을 정수 101로 바꿔 주지 않고 거부해요.",
  "analogy": "숫자 칸에 '백일'이라고 쓰면 알아서 고쳐 주지 않고 반려하는 창구.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "검증",
  "aliases": [
   "Validation",
   "validate",
   "자동 검사"
  ],
  "full": "Validation",
  "short": "받은 값이 미리 정한 조건에 맞는지 검사하는 과정. 문법 → 구조 → 참조·상태 규칙은 코드가, 근거 대조는 사람이 해요. 한 단계 통과가 정확성을 뜻하진 않아요.",
  "analogy": "공항 보안 검색대 여러 개 — 하나 통과했다고 탑승 확정은 아님.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "근거 적합성",
  "aliases": [
   "Grounding",
   "evidence_ok",
   "근거 대조"
  ],
  "full": "Grounding / Evidence check",
  "short": "인용한 자료의 본문이 답의 주장을 실제로 뒷받침하는지. 출처 ID가 '이번에 준 ID'라는 것(참조 검사)과는 별개라서 사람이 읽고 판단해요.",
  "analogy": "각주 번호가 붙어 있는지가 아니라, 그 논문에 정말 그 말이 있는지 확인하기.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "재시도",
  "aliases": [
   "Retry"
  ],
  "full": "Retry",
  "short": "실패 원인을 확인한 뒤 정해 둔 조건·횟수 안에서 다시 요청하는 제어. 예시 정책: 형식 오류만 1회 수정(최대 2회), 규칙 위반은 바로 중단.",
  "analogy": "주소 오타는 다시 보내지만, 받는 사람이 없으면 몇 번을 보내도 소용없음.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": [
   21
  ]
 },
 {
  "term": "pytest",
  "aliases": [
   "parametrize",
   "pytest.mark.parametrize"
  ],
  "full": "pytest",
  "short": "Python 테스트 도구. test_로 시작하는 함수를 찾아 실행하고, parametrize로 같은 테스트를 입력 여러 개에 돌려요.",
  "analogy": "같은 시험지를 여러 학생 답안에 대고 채점하는 기계.",
  "first": 21,
  "days": [
   21
  ],
  "keyDays": []
 },
 {
  "term": "LLM API",
  "aliases": [
   "API",
   "Application Programming Interface"
  ],
  "full": "LLM Application Programming Interface",
  "short": "내 프로그램이 외부 언어모델에 약속된 형식으로 요청을 보내고 응답 객체를 받는 접점. ChatGPT 화면의 대화 기록을 자동으로 읽지 않아요.",
  "analogy": "식당의 주문 창구 — 메뉴판 형식대로 주문서를 넣으면 음식이 나와요.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "SDK",
  "aliases": [
   "Software Development Kit",
   "openai 패키지"
  ],
  "full": "Software Development Kit",
  "short": "API 사용을 돕는 라이브러리. openai 패키지가 Python 호출을 HTTP 요청으로 바꾸고, 응답·오류를 Python 객체·예외로 돌려줘요.",
  "analogy": "주문서 대신 써 주는 대행 앱.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "LLM Client",
  "aliases": [
   "llm_client",
   "클라이언트"
  ],
  "full": "LLM Client",
  "short": "우리 서비스의 호출 정책(입력 구성·모델 선택·대기·재시도·검증·기록)을 묶은 모듈. SDK 위에 얹는 우리 코드예요.",
  "analogy": "주문 대행 앱을 쓰는 우리 가게의 주문 담당 직원 — 몇 번 재주문할지, 무엇을 확인할지 정함.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "API 키",
  "aliases": [
   "OPENAI_API_KEY",
   "API Key"
  ],
  "full": "API Key",
  "short": "요청의 자격을 확인하는 비밀 값. 실습별 .env에만 두고 코드·Git·화면·채팅에 넣지 않아요. 키가 있어도 모든 모델을 쓸 수 있는 건 아니에요.",
  "analogy": "건물 출입증 — 있다고 모든 층에 들어갈 수 있는 건 아님.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "인증과 권한",
  "aliases": [
   "Authentication",
   "Authorization",
   "401",
   "403",
   "인증 · 권한"
  ],
  "full": "Authentication / Authorization",
  "short": "인증(401)은 '이 자격이 유효한가', 권한(403)은 '이 자격으로 이 모델·작업을 해도 되는가'. 둘 다 기다려서 해결되지 않아요.",
  "analogy": "출입증이 진짜인가(인증) vs 이 층에 들어갈 수 있는가(권한).",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Responses API",
  "aliases": [
   "responses.create",
   "client.responses.create"
  ],
  "full": "OpenAI Responses API",
  "short": "OpenAI의 생성 API. instructions(앱의 지시) + input(이번 내용)을 보내고, status·output·usage가 든 Response를 받아요. Chat Completions의 messages 형식과 섞지 않아요.",
  "analogy": "지시서와 자료 봉투를 따로 넣는 주문 양식.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "instructions와 input",
  "aliases": [
   "instructions",
   "input",
   "role",
   "content",
   "instructions · input"
  ],
  "full": "instructions / input",
  "short": "instructions는 앱이 고정한 작업·제약·형식, input은 이번 질문과 고른 지식. input 안의 메시지는 role(역할)과 content(내용)로 구성돼요.",
  "analogy": "업무 매뉴얼(instructions)과 이번에 들어온 민원 서류(input).",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Structured Outputs",
  "aliases": [
   "구조화 출력",
   "json_schema",
   "text.format"
  ],
  "full": "Structured Outputs",
  "short": "JSON Schema를 API에 넘겨 응답의 필드·자료형을 제약하는 기능. 'JSON으로 답해'라는 Prompt 요청과 달라요. 구조 통과 ≠ 근거 적합.",
  "analogy": "빈칸이 정해진 답안지 — 칸은 맞춰도 내용이 틀릴 수 있음.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "WireAnswer",
  "aliases": [
   "Wire",
   "전송 계약"
  ],
  "full": "WireAnswer (wire schema)",
  "short": "API에 보낼 최소 구조(네 필드·허용 status·추가 필드 금지)를 정한 Pydantic 모델. 로컬 계약 KnowledgeAnswer보다 느슨해서 \"101\"을 101로 바꿔 줘요.",
  "analogy": "택배 상자 규격 — 상자 안 물건이 맞는지는 따로 확인.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "refusal",
  "aliases": [
   "refused",
   "모델 거절"
  ],
  "full": "Refusal",
  "short": "모델이 요청을 거절한 콘텐츠 유형. 앱에서는 refused로 기록하고, 정보 부족(insufficient_context)이나 형식 오류로 위장하지 않아요.",
  "analogy": "'모르겠습니다'와 '말씀드릴 수 없습니다'는 다른 대답.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "response.status",
  "aliases": [
   "completed",
   "incomplete",
   "생성 상태"
  ],
  "full": "Response status",
  "short": "생성 응답의 완료 상태(completed·incomplete·failed 등). HTTP 200(통신)이나 답변 JSON의 status(업무 상태)와 다른 층이에요.",
  "analogy": "택배 '배송 완료' 표시 — 물건이 주문한 그것인지는 열어 봐야 앎.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "Streaming",
  "aliases": [
   "스트리밍",
   "stream=True"
  ],
  "full": "Streaming",
  "short": "전체 응답을 기다리지 않고 생성 중 도착하는 조각을 이벤트로 먼저 받는 방식. 첫 표시는 빨라지지만 총 완료 시간이 짧아진다는 뜻은 아니고, 마지막 완료 이벤트로 확정해요.",
  "analogy": "라이브 자막 — 먼저 보이지만 방송이 끝나야 전체 대본이 확정.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "SSE",
  "aliases": [
   "Server-Sent Events"
  ],
  "full": "Server-Sent Events",
  "short": "HTTP 연결 하나로 서버가 'event: 이름 / data: JSON' 묶음을 이어 보내는 방식. SDK가 이를 event 객체로 바꿔 줘요.",
  "analogy": "한 번 걸어 둔 전화로 상대가 계속 소식을 불러 주는 것.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "delta",
  "aliases": [
   "output_text.delta",
   "텍스트 조각"
  ],
  "full": "Delta",
  "short": "새로 도착한 텍스트 변화분. 조각 수 ≠ 토큰 수이고, 중간 조각은 완전한 JSON이 아닐 수 있어요. 토큰은 최종 usage에서 읽어요.",
  "analogy": "퍼즐 조각 — 몇 조각 받았는지가 그림 크기는 아님.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Latency",
  "aliases": [
   "지연 시간",
   "first_text_ms",
   "request_ms",
   "e2e_ms",
   "TTFT"
  ],
  "full": "Latency",
  "short": "요청 시작부터 결과까지의 지연. first_text_ms(첫 텍스트), request_ms(한 요청), e2e_ms(준비·대기·재시도·검증 포함 전체)처럼 측정 구간을 정해야 비교할 수 있어요.",
  "analogy": "주문 후 첫 접시가 나온 시간 vs 코스 전체가 끝난 시간.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "Rate Limit",
  "aliases": [
   "RPM",
   "TPM",
   "429",
   "요청 제한"
  ],
  "full": "Rate Limit",
  "short": "일정 시간당 요청 수(RPM)·토큰 수(TPM)를 제한하는 정책. 같은 429라도 rate_limit_exceeded(기다릴 문제)와 insufficient_quota(잔액·한도 — 멈출 문제)는 달라요.",
  "analogy": "놀이기구 탑승 인원 제한(기다리면 됨) vs 이용권 잔액 부족(기다려도 안 됨).",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "Retry-After",
  "aliases": [
   "retry-after",
   "retry-after-ms"
  ],
  "full": "Retry-After header",
  "short": "서버가 알려 주는 '최소 이만큼 기다린 뒤 다시 보내라'는 응답 헤더. 초 숫자 또는 HTTP-date. 이보다 짧게 잘라 재전송하지 않아요.",
  "analogy": "'10분 뒤에 다시 오세요' 안내판.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Backoff",
  "aliases": [
   "Exponential backoff",
   "지수 백오프"
  ],
  "full": "Exponential Backoff",
  "short": "실패가 반복될수록 대기 시간을 1·2·4·8초처럼 늘리는 재시도 정책. 예: 상한 8초.",
  "analogy": "전화가 안 되면 1분, 2분, 4분 간격으로 다시 걸기.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Jitter",
  "aliases": [
   "지터"
  ],
  "full": "Jitter",
  "short": "재시도 시점을 흩뜨리는 작은 무작위 지연. 모두가 정확히 2초 뒤 재전송하면 요청이 다시 한꺼번에 몰리기 때문이에요.",
  "analogy": "종이 울린 뒤 매점에 몇 초씩 다르게 출발하기.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Timeout",
  "aliases": [
   "APITimeoutError",
   "타임아웃"
  ],
  "full": "Timeout",
  "short": "클라이언트가 정한 대기 조건을 넘었다는 뜻. 서버는 이미 생성했을 수도 있어 비용을 0으로 확정하지 않고, 자동 재전송하지 않는 게 안전해요.",
  "analogy": "보낸 편지 답장이 안 온다고 상대가 안 읽었다는 뜻은 아님.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "max_retries",
  "aliases": [
   "SDK 재시도",
   "max_retries=0"
  ],
  "full": "max_retries (SDK automatic retry)",
  "short": "openai SDK가 연결 오류·408·409·429·5xx를 스스로 다시 보내는 횟수(기본 2). 0으로 끄고 앱이 원인을 보고 결정해요 — 둘 다 켜면 전송이 곱으로 늘어요.",
  "analogy": "비서도 다시 걸고 나도 다시 걸면 상대는 전화를 네 번 받음.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "generation_no와 send_attempt",
  "aliases": [
   "generation_no",
   "send_attempt",
   "생성 시도",
   "전송 시도",
   "generation_no · send_attempt"
  ],
  "full": "Generation number / Send attempt",
  "short": "generation_no는 최초(1)·형식 수정(2) 생성의 번호, send_attempt는 그 생성 요청의 통신 전송 번호. 예시 상한: 생성 2 × 전송 2, 전체 4회.",
  "analogy": "원고 1차·2차 수정본(생성)과, 각 원고를 팩스로 몇 번 보냈는지(전송).",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Token Usage",
  "aliases": [
   "usage",
   "input_tokens",
   "output_tokens",
   "cached_tokens",
   "reasoning_tokens"
  ],
  "full": "Token Usage",
  "short": "API가 보고한 그 호출의 입력·출력 토큰 수. cached_tokens는 input_tokens의 일부, reasoning_tokens는 output_tokens의 일부라 다시 더하지 않아요.",
  "analogy": "전기 계량기 — 심야 전력량은 전체 사용량 안에 들어 있음.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "None, 0, not_run",
  "aliases": [
   "unknown",
   "미관측",
   "not_run",
   "None · 0 · not_run"
  ],
  "full": "None / 0 / not_run",
  "short": "None은 관측 못 함(모름), 0은 관측된 0, not_run은 실행하지 않음. 없는 값을 or 0으로 채우면 모르는 비용이 사라진 것처럼 보여요.",
  "analogy": "'시험 안 봄'과 '0점'과 '채점 전'은 다른 기록.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "source_mode",
  "aliases": [
   "api_live",
   "simulated",
   "app_cache"
  ],
  "full": "source_mode",
  "short": "결과를 얻은 방법. api_live(실제 서버), simulated(직접 만든 응답·이벤트·오류), app_cache(승인된 이전 결과 재사용), not_run(미실행). 섞어서 성능표에 넣지 않아요.",
  "analogy": "실험 노트의 '실측 / 모의 / 이전 데이터 인용' 표시.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "비용 추정",
  "aliases": [
   "estimated_usd",
   "Decimal",
   "단가"
  ],
  "full": "Cost Estimate",
  "short": "[(입력−캐시) × 일반 단가 + 캐시 × 캐시 단가 + 출력 × 출력 단가] ÷ 1,000,000 (USD / 1M tokens). 실행별 추정이지 청구서가 아니에요. 금액은 Decimal로.",
  "analogy": "장바구니 예상 금액 — 실제 결제 금액과 다를 수 있음.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Response Cache",
  "aliases": [
   "응답 캐시",
   "app_cache",
   "Cache"
  ],
  "full": "Response Cache (application)",
  "short": "앱이 사람이 승인한 최종 답변을 보관해 같은 조건이면 재사용하는 저장소. 유효한 hit이면 새 API 전송 0회.",
  "analogy": "자주 묻는 질문 게시판 — 검토된 답을 그대로 안내.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "Prompt Caching",
  "aliases": [
   "프롬프트 캐싱",
   "prefix cache"
  ],
  "full": "Prompt Caching",
  "short": "API 제공사가 같은 입력 앞부분(prefix)의 계산을 재사용하는 기능. 새 요청과 새 출력 생성은 계속돼요. 결과는 usage의 cached_tokens로 보여요.",
  "analogy": "같은 서론을 매번 다시 읽지 않고 책갈피부터 읽기 — 결론은 새로 씀.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Cache key",
  "aliases": [
   "cache_key",
   "캐시 키",
   "hit",
   "miss"
  ],
  "full": "Cache key",
  "short": "보관한 항목을 찾는 식별값. scope·model·request·format·validator_version을 정렬된 JSON으로 만들어 SHA-256. 결과가 달라질 조건이 바뀌면 다른 key.",
  "analogy": "도서관 청구기호 — 판(版)이 다르면 번호도 다름.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "TTL",
  "aliases": [
   "Time To Live",
   "expires_at",
   "유효 기간"
  ],
  "full": "Time To Live",
  "short": "캐시 항목을 유효하게 볼 기간. now ≥ expires_at이면 만료. TTL이 남아도 지식·권한·규칙이 바뀌면 재사용하지 않아요.",
  "analogy": "우유 유통기한 — 기한 전이라도 상했으면 안 마심.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Model Routing",
  "aliases": [
   "라우팅",
   "route_reason",
   "Fallback"
  ],
  "full": "Model Routing",
  "short": "호출 전에 요청 조건·권한·기능·예산에 맞는 모델을 고르고 이유(route_reason)를 기록하는 정책. 실패 후 대안으로 바꾸는 Fallback과 달라요.",
  "analogy": "택배 접수 때 일반·특급을 고르는 것 — 배송 실패 후 다른 택배사로 바꾸는 것과는 별개.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": [
   22
  ]
 },
 {
  "term": "run_status",
  "aliases": [
   "validated",
   "실행 결과"
  ],
  "full": "run_status",
  "short": "앱이 본 실행의 결과(validated·refused·incomplete·오류코드). 답변 객체의 status(answered·insufficient_context)와 별도로 반환해요. validated ≠ 사람 승인.",
  "analogy": "'서류 접수 완료'와 '심사 결과: 반려'는 다른 칸.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "store=False",
  "aliases": [
   "store"
  ],
  "full": "store = False",
  "short": "생성 응답을 공급자 쪽에 저장해 두지 않게 하는 요청 옵션. 모든 로그·보존이 0이라는 뜻은 아니라서, 보낼 데이터 자체를 줄이는 것도 함께 필요해요.",
  "analogy": "'영수증 보관 안 함'에 체크해도 카드사 기록은 남음.",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "LLM-as-a-Judge",
  "aliases": [
   "LLM Judge",
   "LaaJ",
   "LLM 채점자"
  ],
  "full": "LLM-as-a-Judge",
  "short": "LLM에게 채점 기준과 기준 답을 주고 다른 답을 채점하게 하는 평가 방법. 사람보다 싸고 빠르지만 순서, 길이, 후함 같은 버릇이 있어서 사람 점수와 맞춰 보고 써요.",
  "analogy": "",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "루브릭",
  "aliases": [
   "Rubric",
   "채점 기준표"
  ],
  "full": "Rubric (채점 기준표)",
  "short": "점수마다 어떤 답이 그 점수인지 구체적으로 적은 기준표. 막연한 기준보다 같은 답에 같은 점수가 나오게 해 줘요.",
  "analogy": "",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "가중 kappa",
  "aliases": [
   "Cohen's kappa",
   "kappa",
   "카파",
   "Weighted Kappa"
  ],
  "full": "Weighted Cohen's Kappa",
  "short": "두 채점자의 점수가 우연히 맞을 몫을 빼고 얼마나 일치하는지 재는 값. 가중 kappa는 크게 어긋날수록 더 깎아요. 1이면 완전 일치, 0이면 우연 수준이에요.",
  "analogy": "",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "effort",
  "aliases": [
   "output_config.effort",
   "생각 깊이"
  ],
  "full": "Effort (Claude API)",
  "short": "Claude API에서 모델이 얼마나 깊이 생각할지 정하는 값(low, medium, high, xhigh, max). 높을수록 정확해지기 쉽지만 토큰과 시간이 더 들어요.",
  "analogy": "",
  "first": 22,
  "days": [
   22
  ],
  "keyDays": []
 },
 {
  "term": "Semantic Search",
  "aliases": [
   "의미 검색",
   "Dense Search",
   "벡터 검색"
  ],
  "full": "Semantic Search",
  "short": "질문과 문서를 Embedding 벡터로 바꿔 '가까운' 문서를 찾는 검색. 단어가 안 겹쳐도 비슷한 표현을 후보로 찾지만, 숫자·부정·기한·고유명사를 항상 맞히진 않아요.",
  "analogy": "'서버 어디서 켜요?'라고 물어도 '프로젝트 폴더에서 서버를 실행합니다'를 찾아 주는 사서.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": [
   23
  ]
 },
 {
  "term": "Embedding 모델",
  "aliases": [
   "Embedding model",
   "인코더",
   "E5"
  ],
  "full": "Embedding model",
  "short": "문장을 고정 길이 실수 벡터로 바꾸는 모델. 답을 생성하는 LLM과 역할이 달라요. 같은 차원이어도 모델이 다르면 벡터끼리 비교하지 않아요.",
  "analogy": "책마다 같은 규칙으로 좌표를 찍어 주는 측량사 — 측량사가 바뀌면 지도도 새로.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": [
   23
  ]
 },
 {
  "term": "Vector",
  "aliases": [
   "벡터",
   "vector(384)",
   "384차원"
  ],
  "full": "Vector",
  "short": "숫자를 순서대로 담은 배열. 384차원 = 숫자 384개(글자 수 · 결과 개수가 아님). pgvector에선 vector(384) 열 타입으로 차원을 고정해요.",
  "analogy": "주소 대신 쓰는 좌표 (위도, 경도, …) — 칸이 384개.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "L2 norm",
  "aliases": [
   "norm",
   "벡터 길이",
   "np.linalg.norm"
  ],
  "full": "L2 norm",
  "short": "원점에서 벡터 끝까지의 길이 √(제곱의 합). (3,4)의 길이는 5. 두 점 사이 거리(L2 distance)와 다른 말이에요.",
  "analogy": "집에서 학교까지 직선 길이.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "Dot Product",
  "aliases": [
   "내적",
   "inner product",
   "q @ d"
  ],
  "full": "Dot Product",
  "short": "같은 자리 숫자끼리 곱해 더한 값. 방향뿐 아니라 길이의 영향도 받아 0~1 범위가 아니에요. 두 벡터를 정규화하면 Cosine similarity와 같아져요.",
  "analogy": "같은 쪽으로 얼마나, 얼마나 세게 미는지를 함께 잰 값.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "Cosine Distance",
  "aliases": [
   "코사인 거리",
   "<=>",
   "vector_cosine_ops"
  ],
  "full": "Cosine Distance",
  "short": "1 − Cosine similarity. 작을수록 가까워요(같은 방향 0 · 직각 1 · 반대 2). pgvector의 <=> 연산자이고, 정렬은 ORDER BY … ASC.",
  "analogy": "'얼마나 비슷한가' 점수를 '얼마나 먼가' 거리로 뒤집은 것.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": [
   23
  ]
 },
 {
  "term": "Negative Inner Product",
  "aliases": [
   "<#>",
   "vector_ip_ops",
   "음의 내적"
  ],
  "full": "Negative Inner Product",
  "short": "pgvector의 <#> 연산자. 내적에 −1을 곱한 값이라, 작을수록(=내적이 클수록) 가까워요. 오름차순 정렬을 그대로 쓰려고 뒤집은 것.",
  "analogy": "점수에 마이너스를 붙여 '작은 순' 줄 세우기에 맞춘 것.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "영벡터",
  "aliases": [
   "zero vector",
   "NaN",
   "Inf"
  ],
  "full": "Zero vector",
  "short": "모든 성분이 0인 벡터. 길이가 0이라 Cosine의 분모가 0 → NaN. NumPy는 nan + RuntimeWarning, pgvector는 NaN을 돌려줘요. NaN이 든 벡터는 vector 열이 거부해요.",
  "analogy": "방향이 없는 화살표 — '어느 쪽이 더 비슷한가'를 물을 수 없음.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "query와 passage 접두어",
  "aliases": [
   "query:",
   "passage:",
   "prefix",
   "비대칭 검색",
   "query · passage 접두어"
  ],
  "full": "query / passage prefix (E5)",
  "short": "E5 모델의 입력 규칙 — 질문엔 'query: ', 검색될 문서엔 'passage: '를 붙여요. 짧은 질문으로 긴 본문을 찾는 비대칭 검색용 약속이고, 모든 모델의 문법은 아니에요.",
  "analogy": "도서관 신청서의 '질문란'과 '자료란' — 같은 글이라도 어느 칸에 썼는지가 다름.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": [
   23
  ]
 },
 {
  "term": "Sentence Transformers",
  "aliases": [
   "sentence-transformers",
   "SentenceTransformer",
   "model.encode"
  ],
  "full": "Sentence Transformers (library)",
  "short": "Embedding 모델을 불러와 encode()로 문장을 벡터로 바꾸는 Python 라이브러리. 라이브러리 ≠ 모델(예: intfloat/multilingual-e5-small). encode는 학습이 아니라 추론이에요.",
  "analogy": "여러 측량사를 불러 일을 시키는 사무소.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "pgvector",
  "aliases": [
   "vector 확장",
   "CREATE EXTENSION vector",
   "vector.dll"
  ],
  "full": "pgvector (PostgreSQL extension)",
  "short": "PostgreSQL에 vector 타입 · 거리 연산자 · HNSW/IVFFlat 인덱스를 더하는 서버 확장. PostgreSQL을 바꾸지 않고, Embedding 모델을 실행하지도 않아요.",
  "analogy": "기존 책장에 '좌표 칸'과 '가까운 순 정렬' 기능을 덧단 것.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": [
   23
  ]
 },
 {
  "term": "CREATE EXTENSION",
  "aliases": [
   "pg_extension",
   "pg_available_extensions"
  ],
  "full": "CREATE EXTENSION",
  "short": "서버에 설치된 확장 파일을 '지금 연결한 DB'에 등록하는 SQL. 다른 DB엔 따로 실행해요. pg_available_extensions = 서버에 파일 있음, pg_extension = 이 DB에 활성화됨.",
  "analogy": "건물에 엘리베이터를 설치(서버 파일)하고, 층마다 버튼을 켜는 것(DB별 활성화).",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "register_vector",
  "aliases": [
   "pgvector.psycopg",
   "Vector"
  ],
  "full": "register_vector (pgvector-python)",
  "short": "psycopg 연결에 vector 타입 변환을 등록하는 함수. 등록 전엔 결과가 문자열 '[1,0,0]', 등록 후엔 Vector 객체. 연결마다 다시 해요.",
  "analogy": "통역사를 그 통화에 붙이는 것 — 전화를 새로 걸면 다시 불러야 함.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "Top-k Search",
  "aliases": [
   "Top-k 검색",
   "k-NN",
   "최근접 이웃",
   "LIMIT k"
  ],
  "full": "Top-k nearest neighbor search",
  "short": "질문 벡터와 가장 가까운 후보를 최대 k개 돌려주는 검색. 자료가 적거나 필터로 빠지면 k보다 적어요. 관련 자료가 없어도 '가장 가까운' 것은 나와요.",
  "analogy": "키 순으로 줄 세워 앞에서 k명 — 그중 정답자가 있다는 보장은 없음.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": [
   23
  ]
 },
 {
  "term": "Exact Search",
  "aliases": [
   "정확 검색",
   "brute force",
   "전수 검색",
   "Seq Scan"
  ],
  "full": "Exact (brute-force) Search",
  "short": "검색 대상 전체의 거리를 계산하는 기준선. 결과가 정확하지만 행이 많으면 느려요. 근사 인덱스(ANN)의 품질을 잴 때 정답표로 써요.",
  "analogy": "반 전체 시험지를 한 장씩 다 채점하기.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "ANN 검색",
  "aliases": [
   "Approximate Nearest Neighbor",
   "근사 최근접 이웃"
  ],
  "full": "Approximate Nearest Neighbor search",
  "short": "인덱스를 따라 일부 후보만 살펴 빠르게 가까운 벡터를 찾는 방식. Exact Search의 결과를 일부 놓칠 수 있어요. (신경망 ANN과 다른 말)",
  "analogy": "지름길 표지판을 따라 몇 집만 들러 보고 '이 근처가 제일 가깝다'고 정하기.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": [
   23
  ]
 },
 {
  "term": "HNSW",
  "aliases": [
   "Hierarchical Navigable Small World",
   "USING hnsw",
   "m",
   "ef_construction"
  ],
  "full": "Hierarchical Navigable Small World",
  "short": "벡터를 여러 층의 이웃 그래프로 연결해 가까운 쪽으로 건너뛰며 찾는 ANN 인덱스. 구축 옵션 m · ef_construction, 질의 옵션 hnsw.ef_search. 연산자와 opclass가 맞아야 쓰여요.",
  "analogy": "고속도로(위층)로 크게 이동한 뒤 동네 골목(아래층)으로 좁혀 가기.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": [
   23
  ]
 },
 {
  "term": "ef_search",
  "aliases": [
   "hnsw.ef_search",
   "탐색 폭"
  ],
  "full": "hnsw.ef_search",
  "short": "HNSW 질의 때 살펴볼 후보 목록 크기(기본 40). 크면 놓침이 줄고 시간이 늘어요. 측정 없이 최댓값을 고르지 않아요.",
  "analogy": "후보를 몇 명까지 면접 볼지.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "Iterative Scan",
  "aliases": [
   "hnsw.iterative_scan",
   "relaxed_order",
   "strict_order",
   "max_scan_tuples"
  ],
  "full": "Iterative Index Scan (pgvector 0.8)",
  "short": "필터(WHERE)로 후보가 모자라면 인덱스를 더 탐색하는 기능(기본 off). hnsw.max_scan_tuples 상한이 있어 완전 보장은 아니에요.",
  "analogy": "면접자 중 조건 맞는 사람이 부족하면 명단을 더 넘겨 보기.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "Metadata Filter",
  "aliases": [
   "WHERE category",
   "필터 검색",
   "Metadata"
  ],
  "full": "Metadata Filter",
  "short": "벡터 거리와 함께 category · 버전 같은 열 조건으로 검색 범위를 좁히는 것. Exact면 조건 맞는 행 전체를 비교하지만, ANN과 합치면 k개보다 적게 나올 수 있어요.",
  "analogy": "'개발 분야 책 중에서' 가까운 것 찾기.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "Retriever",
  "aliases": [
   "검색 모듈",
   "retrieve",
   "Retrieval"
  ],
  "full": "Retriever",
  "short": "질문을 받아 관련 원문 후보(ID · 본문 · 거리)를 돌려주는 부품. 답을 만들지 않아요. 결과는 사람이/규칙이 검토한 뒤 Context로 넘어가요.",
  "analogy": "자료실 담당자 — 책을 찾아다 주지만 보고서를 대신 쓰진 않음.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": [
   23
  ]
 },
 {
  "term": "retrieved, included, source ids",
  "aliases": [
   "retrieved_ids",
   "included_ids",
   "source_ids",
   "retrieved · included · source ids"
  ],
  "full": "retrieved / included / source IDs",
  "short": "retrieved = 검색이 가져온 후보 전체, included = 검토 후 이번 Context에 넣은 것, source = 모델 응답이 인용한 것. source ⊆ included ⊆ retrieved.",
  "analogy": "검색된 책 → 책상에 펼친 책 → 보고서 각주에 단 책.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "정성평가",
  "aliases": [
   "관련 · 부분 관련 · 무관",
   "relevance"
  ],
  "full": "Qualitative retrieval evaluation",
  "short": "검색 결과 원문을 사람이 읽고 관련 / 부분 관련 / 무관과 이유를 적는 평가. 점수 · 순위만으로 판단하지 않아요. 정량 지표(Recall@k 등)의 기초 자료가 돼요.",
  "analogy": "추천 목록을 직접 열어 보고 '이건 맞고, 이건 비슷하기만 함'을 표시하기.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "재임베딩",
  "aliases": [
   "re-embedding",
   "embedding_model",
   "source_version"
  ],
  "full": "Re-embedding",
  "short": "원문이나 모델 · 전처리 계약이 바뀌면 관련 벡터를 다시 만드는 것. 모델이 바뀌면 문서와 질문을 모두 새 계약으로. 그래서 embedding_model · source_version을 행에 기록해요.",
  "analogy": "측량 기준이 바뀌면 지도의 모든 좌표를 새로 찍기.",
  "first": 23,
  "days": [
   23
  ],
  "keyDays": []
 },
 {
  "term": "Document Ingestion",
  "aliases": [
   "Ingestion Pipeline",
   "Indexing Pipeline",
   "문서 인덱싱"
  ],
  "full": "Document Ingestion (Indexing) Pipeline",
  "short": "원본 파일을 모아 읽고(Parsing) 정리하고(Cleaning) 나누고(Chunking) 검사해서, 벡터와 출처를 붙여 검색 가능한 상태로 공개하기까지의 전체 과정. DB의 HNSW 인덱스 하나를 만드는 일과는 다른 말이에요.",
  "analogy": "도서관 입고 — 책을 받아 목록에 올리고, 분류표를 붙이고, 서가에 꽂아야 비로소 '찾을 수 있는 책'이 됨.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": [
   24
  ]
 },
 {
  "term": "Manifest",
  "aliases": [
   "수집 목록",
   "raw_sha256",
   "source_uri",
   "manifest.json",
   "수집 기록",
   "실행 기록"
  ],
  "full": "Collection Manifest",
  "short": "이번에 처리할 원본 파일의 목록과 기록(doc_id · source_version · 경로 · 바이트 크기 · SHA-256 · 상태). 처리되지 않은 파일도 상태와 함께 빠짐없이 남겨요.",
  "analogy": "택배 송장 목록 — 받은 상자마다 번호 · 무게 · 상태를 적어 둠.",
  "first": 24,
  "days": [
   24,
   33
  ],
  "keyDays": [
   33
  ]
 },
 {
  "term": "Raw Data와 Derived Data",
  "aliases": [
   "원본 보존",
   "raw_text",
   "clean_text",
   "ParsedUnit",
   "CleanUnit",
   "Raw · Derived Data"
  ],
  "full": "Raw file / Derived data",
  "short": "원본 파일(Raw)과 거기서 만든 결과(파싱 텍스트, 정제 텍스트, Chunk)를 따로 보관하는 원칙. 원본을 덮어쓰면 규칙이 바뀌었을 때 무엇이 달라졌는지 추적할 수 없어요.",
  "analogy": "원본 사진은 두고 보정본을 따로 저장 — 보정을 다시 하고 싶을 때 원본이 필요.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "Document Parsing",
  "aliases": [
   "Parsing",
   "파싱",
   "Text Extraction"
  ],
  "full": "Document Parsing",
  "short": "파일 형식(TXT · Markdown · HTML · PDF)을 해석해 텍스트와 구조(제목 · 문단 · 표 · 페이지)를 꺼내는 일. 글자만 나왔다고 원문의 순서 · 의미가 보존됐다는 뜻은 아니에요.",
  "analogy": "외국어 서류를 번역하면서 표의 칸 · 조항 번호까지 살려 옮기기.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": [
   24
  ]
 },
 {
  "term": "needs_ocr",
  "aliases": [
   "스캔 PDF",
   "Scan PDF",
   "텍스트층"
  ],
  "full": "needs_ocr (status)",
  "short": "PDF에 텍스트층이 없어 extract_text()가 빈 결과를 내는 경우의 보류 상태. pypdf는 이미지 속 글자를 읽지 않아요. 수집 실패와는 다른 상태예요.",
  "analogy": "사진으로 찍은 서류 — 글자를 '복사'할 수 없고 눈으로 읽어 다시 타이핑(OCR)해야 함.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "Heading Path",
  "aliases": [
   "제목 경로",
   "heading_open",
   "markdown-it"
  ],
  "full": "Heading Path",
  "short": "본문이 속한 제목들을 위에서부터 이은 경로(예: 출석 안내 > 지각과 결석). Chunk의 Metadata로 남겨 비슷한 문장이 다른 절에 있어도 출처를 설명할 수 있게 해요.",
  "analogy": "책의 '3장 > 2절' 표시.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "Text Cleaning",
  "aliases": [
   "정제",
   "clean_text",
   "cleaner_version"
  ],
  "full": "Text Cleaning",
  "short": "줄바꿈 · 공백 · 유니코드 표현 같은 형식 잡음만 정리하고, 숫자 · 조건 · 부정어 · 문단 구조는 남기는 작업. 짧아졌다고 좋아진 게 아니에요.",
  "analogy": "원고의 오타 공백만 정리하는 교정 — 내용을 고쳐 쓰면 안 됨.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": [
   24
  ]
 },
 {
  "term": "NFC와 NFKC",
  "aliases": [
   "NFC",
   "NFKC",
   "NFD",
   "unicodedata.normalize",
   "유니코드 정규화",
   "NFC · NFKC"
  ],
  "full": "Unicode Normalization Forms",
  "short": "같은 글자의 다른 유니코드 표현을 하나로 맞추는 규칙. NFC는 자모 분리형을 완성형으로 합치고 모양은 유지, NFKC는 ①→1, ²→2처럼 호환 문자까지 바꿔 의미가 달라질 수 있어요.",
  "analogy": "같은 이름을 '한글 완성형'으로 통일(NFC) vs 특수기호까지 평문으로 바꾸기(NFKC).",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "멱등성",
  "aliases": [
   "idempotent",
   "idempotency",
   "재실행 안전"
  ],
  "full": "Idempotency",
  "short": "같은 작업을 여러 번 해도 결과가 한 번 한 것과 같은 성질. 정제 함수를 두 번 적용해도 그대로, 같은 입력으로 적재를 다시 돌려도 행이 늘지 않음. 멱등이라고 의미가 보존됐다는 뜻은 아니에요.",
  "analogy": "엘리베이터 버튼 — 여러 번 눌러도 한 번 부른 것과 같음.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "Chunk",
  "aliases": [
   "청크",
   "Chunking",
   "chunk_size"
  ],
  "full": "Chunk",
  "short": "검색 · Embedding · 인용의 단위가 되는 본문 조각. 너무 작으면 조건과 결과가 갈라지고, 너무 크면 모델 입력 한도를 넘거나 주제가 섞여요.",
  "analogy": "책을 통째가 아니라 '찾아볼 만한 문단' 단위로 색인 카드 만들기.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": [
   24
  ]
 },
 {
  "term": "Overlap",
  "aliases": [
   "chunk_overlap",
   "겹침",
   "Sliding Window"
  ],
  "full": "Chunk Overlap",
  "short": "이웃 Chunk끼리 일부 글자를 겹치게 두는 것. 경계에서 문맥이 끊기는 걸 줄이지만 저장 · 인코딩 양이 늘고, 비슷한 Chunk가 Top-k를 차지할 수 있어요. 다음 시작 = 끝 − Overlap.",
  "analogy": "사진 파노라마를 찍을 때 앞 사진과 조금씩 겹치게 찍기.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "Structure-aware Chunking",
  "aliases": [
   "구조 기반 분할",
   "Recursive Splitter",
   "Semantic Chunking"
  ],
  "full": "Structure-aware Chunking",
  "short": "제목 · 문단 · 목록 · 표 경계를 먼저 따라 나누고, 그래도 긴 부분만 토큰 한도에 맞춰 더 나누는 방식. 고정 글자 창이 문장 중간을 자르는 문제를 줄여요.",
  "analogy": "책을 장 · 절 단위로 먼저 나누고, 너무 긴 절만 다시 쪼개기.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "Span",
  "aliases": [
   "char_start",
   "char_end",
   "Offset",
   "문자 범위"
  ],
  "full": "Character Span",
  "short": "Chunk가 clean_text의 어디서 왔는지 나타내는 [start, end) 문자 위치(끝 제외). 원본 파일의 바이트 위치나 PDF 화면 좌표가 아니에요. body == clean_text[start:end]로 검증해요.",
  "analogy": "책의 '12쪽 3번째 줄부터 7번째 줄까지' 표시 — 다른 판(정제 버전)이면 위치가 달라짐.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "Coverage",
  "aliases": [
   "커버리지",
   "Missing Span",
   "누락 구간"
  ],
  "full": "Chunk Coverage",
  "short": "Chunk들이 덮은 고유 문자 위치 ÷ 전체 길이. 구간을 병합해 Overlap을 한 번만 셉니다. 100%여도 Parsing 단계에서 빠진 내용은 잡지 못해요.",
  "analogy": "바닥에 깐 타일이 방 전체를 덮었는지 — 겹친 타일은 한 번만 셈.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "source_locator",
  "aliases": [
   "locator",
   "page_number",
   "원문 위치"
  ],
  "full": "Source Locator",
  "short": "사람이 원문을 다시 찾아갈 수 있는 위치 표시(예: career.pdf#page=2, attendance.md#지각과-결석). 페이지가 없는 형식에는 page_number를 비워 둬요.",
  "analogy": "각주의 '○○보고서 12쪽'.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "source_version과 pipeline_version",
  "aliases": [
   "source_version",
   "pipeline_version",
   "원문 버전",
   "처리 버전",
   "source_version · pipeline_version"
  ],
  "full": "Source version / Pipeline version",
  "short": "source_version은 원문이 개정됐는지, pipeline_version은 Parsing, Cleaning, Chunking, Embedding 설정이 바뀌었는지를 구분해요. 둘 중 하나라도 다르면 다른 Chunk 집합으로 다뤄요.",
  "analogy": "책의 판(2판 · 3판)과 번역본의 번역자 — 둘 다 바뀔 수 있음.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "결정적 ID",
  "aliases": [
   "chunk_id",
   "stable id",
   "deterministic id"
  ],
  "full": "Deterministic ID",
  "short": "같은 입력이면 언제 어디서 만들어도 같은 ID. 키를 정렬하고 공백을 고정한 JSON을 SHA-256으로 해시해 만들어요. Python 내장 hash()는 실행마다 달라 쓰지 않아요.",
  "analogy": "주민번호처럼 규칙으로 정해지는 번호 — 뽑기표 번호가 아님.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "citation_id",
  "aliases": [
   "인용 번호",
   "source_ids",
   "GENERATED ALWAYS AS IDENTITY"
  ],
  "full": "Citation ID",
  "short": "DB가 Chunk 행에 붙이는 양의 정수 번호. 출력 계약의 source_ids(정수 목록)와 문자열 chunk_id를 잇는 다리예요. 실패한 INSERT도 번호를 소모해 빈 번호가 생길 수 있어요.",
  "analogy": "도서관 대출증 번호 — 책 제목(문자열 ID)과 별개로 시스템이 붙이는 숫자.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "공개 포인터",
  "aliases": [
   "current_version",
   "Staging",
   "Publish",
   "ready"
  ],
  "full": "Publish pointer (staging → ready → current)",
  "short": "새 버전 Chunk를 먼저 staging으로 다 적재하고, 개수를 확인한 뒤 한 트랜잭션에서 ready + current_version 변경으로 공개하는 방식. 실패하면 이전 버전이 그대로 검색돼요.",
  "analogy": "새 메뉴판을 뒤에서 다 준비한 뒤 한 번에 바꿔 걸기 — 준비 중엔 옛 메뉴판이 계속 걸려 있음.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": [
   24
  ]
 },
 {
  "term": "SELECT … FOR UPDATE",
  "aliases": [
   "FOR UPDATE",
   "행 잠금",
   "row lock"
  ],
  "full": "SELECT … FOR UPDATE",
  "short": "읽은 행을 트랜잭션이 끝날 때까지 잠가, 다른 트랜잭션이 같은 행을 동시에 고치지 못하게 하는 SQL. 공개 전환처럼 '확인 후 변경'을 안전하게 묶을 때 써요.",
  "analogy": "'수정 중' 팻말을 걸어 두고 서류를 고치기.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "JSONB",
  "aliases": [
   "jsonb",
   "->>",
   "metadata jsonb"
  ],
  "full": "PostgreSQL JSONB",
  "short": "JSON을 이진 형식으로 저장하는 PostgreSQL 타입. 정해진 열 외의 Metadata를 담고, metadata->>'키'로 값을 텍스트로 꺼내요.",
  "analogy": "정해진 칸 옆에 붙인 메모 주머니 — 필요하면 꺼내 볼 수 있음.",
  "first": 24,
  "days": [
   24
  ],
  "keyDays": []
 },
 {
  "term": "Postman",
  "aliases": [
   "포스트맨"
  ],
  "full": "Postman",
  "short": "HTTP 요청을 보내고 응답과 저장 결과를 검사하는 API 클라이언트예요. 서버나 DB를 대신 실행해 주는 도구는 아니에요.",
  "analogy": "같은 순서로 주문하고 결과를 확인하는 서비스 점검 도구예요.",
  "first": 25,
  "days": [
   25
  ],
  "keyDays": [
   25
  ]
 },
 {
  "term": "Postman Collection",
  "aliases": [
   "Collection JSON",
   "postman_collection.json"
  ],
  "full": "Postman Collection",
  "short": "요청 주소, HTTP 방식, Body, 응답 검사 스크립트와 실행 순서를 묶은 파일이에요. v2.1 JSON 파일은 Newman으로도 실행할 수 있어요.",
  "analogy": "어떤 요청을 보내고 무엇을 확인할지 적은 점검 절차서예요.",
  "first": 25,
  "days": [
   25
  ],
  "keyDays": [
   25
  ]
 },
 {
  "term": "Postman Environment",
  "aliases": [
   "Environment JSON",
   "postman_environment.json"
  ],
  "full": "Postman Environment",
  "short": "Postman 요청에 채울 변수와 값의 묶음이에요. base_url과 생성 ID 등을 보관하며, 서버 프로세스가 읽는 .env와는 별개예요.",
  "analogy": "같은 절차서에 끼워 쓰는 실행 장소와 대상 번호의 값표예요.",
  "first": 25,
  "days": [
   25
  ],
  "keyDays": [
   25
  ]
 },
 {
  "term": "Autobegin",
  "aliases": [
   "자동 트랜잭션 시작",
   "autobegin"
  ],
  "full": "SQLAlchemy Session Autobegin",
  "short": "Session이 필요할 때 트랜잭션을 자동으로 시작하는 동작이에요. SELECT를 먼저 실행한 뒤 같은 Session에 새 begin()을 호출하면 이미 시작된 트랜잭션과 충돌할 수 있어요.",
  "analogy": "조회 한 번으로 작업 봉투가 이미 열렸는데 새 봉투를 또 열려는 상황이에요.",
  "first": 25,
  "days": [
   25
  ],
  "keyDays": [
   25
  ]
 },
 {
  "term": "Connection Pool",
  "aliases": [
   "연결 풀",
   "pool_size",
   "max_overflow",
   "pool_timeout"
  ],
  "full": "Connection Pool",
  "short": "DB 연결을 매번 새로 만들지 않고 빌려주고 돌려받아 재사용하는 관리 방식이에요. Session 종료는 연결 반납이며, DB 서버의 연결을 매번 끊는다는 뜻은 아니에요.",
  "analogy": "반납한 공구를 다음 사람이 다시 빌려 쓰는 공구함이에요.",
  "first": 25,
  "days": [
   25
  ],
  "keyDays": []
 },
 {
  "term": "Service Layer",
  "aliases": [
   "Service 계층",
   "서비스 계층"
  ],
  "full": "Service Layer",
  "short": "업무 규칙과 작업 순서를 정하는 코드 영역이에요. 노트 저장과 변경 기록처럼 함께 성공해야 하는 쓰기를 하나의 트랜잭션으로 묶을 수 있어요.",
  "analogy": "여러 담당자의 일이 함께 완료되도록 순서와 책임을 잡는 진행 담당이에요.",
  "first": 25,
  "days": [
   25
  ],
  "keyDays": []
 },
 {
  "term": "Readiness",
  "aliases": [
   "준비 상태",
   "준비 점검"
  ],
  "full": "Readiness Check",
  "short": "프로세스가 떠 있다는 사실을 넘어 요청에 필요한 자원이 준비됐는지 확인하는 점검이에요. DB 연결과 테이블 조회 성공만으로 검색 품질이나 외부 모델 연동까지 보증하지는 않아요.",
  "analogy": "문이 열려 있는지와 실제 주문을 받을 준비가 됐는지는 다른 점검이에요.",
  "first": 25,
  "days": [
   25
  ],
  "keyDays": [
   25
  ]
 },
 {
  "term": "Lifespan",
  "aliases": [
   "앱 수명 주기",
   "lifespan"
  ],
  "full": "FastAPI Lifespan",
  "short": "앱 시작 전과 종료 때 공유 자원을 준비하고 정리하는 수명 관리 방식이에요. 요청마다 생성하고 닫는 DB Session의 수명과는 구분해요.",
  "analogy": "가게의 개점과 폐점 준비이며, 손님 한 명의 방문 시간과는 달라요.",
  "first": 25,
  "days": [
   25,
   31
  ],
  "keyDays": []
 },
 {
  "term": "Newman",
  "aliases": [
   "newman"
  ],
  "full": "Newman CLI",
  "short": "v2.1 형식의 Postman Collection JSON을 터미널에서 실행하는 도구예요. Environment 파일과 함께 실행해 HTTP 요청과 응답 검사 결과를 확인할 수 있어요.",
  "analogy": "점검 절차서를 터미널에서 순서대로 실행하는 진행 도구예요.",
  "first": 25,
  "days": [
   25
  ],
  "keyDays": []
 },
 {
  "term": "Post-response Script",
  "aliases": [
   "pm.test",
   "pm.expect",
   "응답 후 스크립트"
  ],
  "full": "Postman Post-response Script",
  "short": "응답이 온 뒤 상태 코드나 JSON을 검사하고 다음 요청에 쓸 ID 등을 저장하는 JavaScript예요. Collection JSON의 listen: test에 들어가요.",
  "analogy": "결과를 받은 직후 점수를 확인하고 다음 단계의 번호를 기록하는 절차예요.",
  "first": 25,
  "days": [
   25
  ],
  "keyDays": []
 },
 {
  "term": "LangChain",
  "aliases": [
   "랭체인",
   "langchain-core",
   "langchain-openai"
  ],
  "full": "LangChain",
  "short": "LLM을 쓰는 프로그램의 단계(Prompt, 모델 호출, 검색, 출력 읽기)를 같은 방식으로 만들고 잇게 해 주는 라이브러리예요. 무엇을 찾고 답이 맞는지는 정해 주지 않아요.",
  "analogy": "콘센트 모양을 맞춰 주는 멀티탭. 꽂을 기계는 직접 골라요.",
  "first": 26,
  "days": [
   26
  ],
  "keyDays": [
   26
  ]
 },
 {
  "term": "Runnable",
  "aliases": [
   "RunnableLambda",
   "RunnableSequence",
   "LCEL",
   "invoke"
  ],
  "full": "LangChain Runnable",
  "short": "입력을 받아 결과를 내는 LangChain의 실행 단위. Prompt, Chat Model, 함수 모두 invoke로 부르고 a | b로 이어요. 이은 것도 Runnable이에요.",
  "analogy": "같은 규격의 레고 블록. 무엇이든 끼워 이을 수 있어요.",
  "first": 26,
  "days": [
   26
  ],
  "keyDays": [
   26
  ]
 },
 {
  "term": "Document (LangChain)",
  "aliases": [
   "page_content",
   "langchain Document"
  ],
  "full": "langchain_core.documents.Document",
  "short": "본문(page_content)과 출처 같은 부가 정보(metadata)를 함께 담는 LangChain의 자료 객체. 검색 결과를 단계 사이에 넘길 때 써요.",
  "analogy": "내용물과 송장이 같이 붙은 택배 상자.",
  "first": 26,
  "days": [
   26
  ],
  "keyDays": []
 },
 {
  "term": "ChatPromptTemplate",
  "aliases": [
   "from_messages"
  ],
  "full": "ChatPromptTemplate",
  "short": "system, human 같은 역할별 메시지 틀. {question}, {context} 같은 자리에 값을 채우면 모델에게 보낼 메시지가 돼요. 채우는 것만으로는 모델을 부르지 않아요.",
  "analogy": "빈칸이 있는 신청서 양식.",
  "first": 26,
  "days": [
   26
  ],
  "keyDays": []
 },
 {
  "term": "AIMessage",
  "aliases": [
   "response_metadata",
   "usage_metadata"
  ],
  "full": "langchain_core.messages.AIMessage",
  "short": "Chat Model이 돌려주는 응답 객체. text(생성한 글), content(내용 블록), response_metadata(완료 여부 같은 정보), usage_metadata(토큰 수)를 담아요. SDK의 Response와 다른 객체예요.",
  "analogy": "답장 편지와 봉투 겉면의 우체국 도장.",
  "first": 26,
  "days": [
   26
  ],
  "keyDays": []
 },
 {
  "term": "Citation",
  "aliases": [
   "출처 표시",
   "included_docs"
  ],
  "full": "Citation",
  "short": "답이 근거로 쓴 자료를 가리키는 표시. 허용 번호는 검색 후보 전체가 아니라 실제로 모델에게 넣어 준 조각에서만 만들어요. 번호가 맞아도 내용이 맞는지(grounding)는 따로 확인해요.",
  "analogy": "보고서 각주. 각주가 달렸다고 그 문장이 맞는 건 아니에요.",
  "first": 26,
  "days": [
   26
  ],
  "keyDays": [
   26
  ]
 },
 {
  "term": "candidate_k",
  "aliases": [
   "context_k",
   "max_chars",
   "글자 예산"
  ],
  "full": "candidate_k와 context_k",
  "short": "candidate_k는 검색에서 가져올 후보 수, context_k는 그중 모델에게 넣을 조각 수예요. 글자 예산(max_chars)을 넘는 조각은 자르지 않고 통째로 빼요.",
  "analogy": "서류 열 장을 찾아 그중 두 장만 결재판에 끼우기.",
  "first": 26,
  "days": [
   26
  ],
  "keyDays": []
 },
 {
  "term": "Query Rewrite",
  "aliases": [
   "질문 다시 쓰기",
   "질의 재작성",
   "Rewrite"
  ],
  "full": "Query Rewrite (질문 다시 쓰기)",
  "short": "앞선 대화를 보고, 대화를 모르는 검색 모델도 알아듣는 검색용 질문을 따로 만드는 일이에요. 빠진 대상은 채우되 대화에 없는 날짜, 숫자, 조건은 더하지 않아요. 원래 질문은 지우지 않아요.",
  "analogy": "\"그거 어디 있어?\"를 받아 적을 때 \"아까 말한 열쇠는 어디 있어?\"로 고쳐 적는 메모",
  "first": 27,
  "days": [
   27
  ],
  "keyDays": [
   27
  ]
 },
 {
  "term": "Standalone Query",
  "aliases": [
   "독립 질문",
   "독립 질의",
   "search_query"
  ],
  "full": "Standalone Query",
  "short": "앞선 대화 없이도 뜻이 통하는 질문이에요. 다시 쓰기의 결과로, 검색과 재정렬에만 쓰고 답은 사용자의 원래 질문으로 만들어요.",
  "analogy": "앞 페이지를 안 읽어도 이해되는 문장",
  "first": 27,
  "days": [
   27
  ],
  "keyDays": []
 },
 {
  "term": "Query Expansion",
  "aliases": [
   "질문 넓히기",
   "용어 넓히기",
   "질의 확장",
   "Expansion"
  ],
  "full": "Query Expansion",
  "short": "질문에 같은 뜻의 다른 말(약어의 정식 이름, 업무 용어 등)을 보태거나 바꿔, 문서가 다른 말을 써도 찾게 하는 방법이에요. 뜻이 바뀌지 않는 범위에서만 넓혀요.",
  "analogy": "\"상호대차\"를 모르는 사서에게 \"다른 도서관 책 받아 보기\"라고도 말해 주기",
  "first": 27,
  "days": [
   27
  ],
  "keyDays": [
   27
  ]
 },
 {
  "term": "Multi-query",
  "aliases": [
   "다중 질의",
   "여러 질문으로 찾기",
   "MultiQuery"
  ],
  "full": "Multi-query Retrieval",
  "short": "표현이 다른 질문 여러 개로 각각 검색하고, 결과를 조각 ID로 합쳐 후보를 넓히는 방법이에요. 질문마다 같은 조건(분류, 판, 권한)을 붙이고, 질문 수만큼 검색 비용이 들어요.",
  "analogy": "같은 책을 제목, 저자, 주제로 따로 찾아보고 겹치는 건 한 권으로 치기",
  "first": 27,
  "days": [
   27
  ],
  "keyDays": []
 },
 {
  "term": "Reranking",
  "aliases": [
   "재정렬",
   "다시 순위 매기기",
   "Reranker",
   "Rerank"
  ],
  "full": "Reranking",
  "short": "검색이 찾은 후보만 질문과 더 정밀하게 비교해 순서를 다시 정하는 단계예요. 후보에 없는 문서는 데려오지 못해서, 정답이 후보 밖이면 검색 쪽을 고쳐야 해요.",
  "analogy": "서류 심사로 추린 지원자만 면접으로 다시 줄 세우기",
  "first": 27,
  "days": [
   27
  ],
  "keyDays": [
   27
  ]
 },
 {
  "term": "Cross-Encoder",
  "aliases": [
   "CrossEncoder",
   "교차 인코더",
   "bge-reranker"
  ],
  "full": "Cross-Encoder",
  "short": "질문과 문서를 한 입력으로 이어 붙여 같이 읽고 관련 점수 하나를 내는 모델이에요. 정밀하지만 질문이 올 때마다 후보마다 새로 계산해야 해서, 좁힌 후보의 재정렬에 써요. 점수는 맞을 확률이 아니에요.",
  "analogy": "두 글을 나란히 펴 놓고 한 사람이 같이 읽으며 맞는지 보기",
  "first": 27,
  "days": [
   27
  ],
  "keyDays": [
   27
  ]
 },
 {
  "term": "Bi-Encoder",
  "aliases": [
   "바이 인코더",
   "Dense Retriever"
  ],
  "full": "Bi-Encoder",
  "short": "질문과 문서를 따로따로 벡터로 바꾼 뒤 벡터끼리 비교하는 모델이에요. 문서 벡터를 미리 만들어 둘 수 있어서 많은 문서에서 빨리 찾아요. e5 같은 Embedding 검색이 이 방식이에요.",
  "analogy": "두 글을 각자 한 줄로 요약해 두고 요약끼리 비교하기",
  "first": 27,
  "days": [
   27
  ],
  "keyDays": []
 },
 {
  "term": "Gold Dataset",
  "aliases": [
   "정답 묶음",
   "Gold Label",
   "graded relevance",
   "골드 데이터셋"
  ],
  "full": "Gold Dataset",
  "short": "평가 질문마다 정답 조각(과 관련 등급), 기대 상태, 정답 답의 핵심을 결과를 보기 전에 사람이 정해 둔 묶음. 답이 자료에 없는 질문도 넣어요.",
  "analogy": "시험 전에 미리 만들어 봉해 둔 정답지.",
  "first": 28,
  "days": [
   28
  ],
  "keyDays": [
   28
  ]
 },
 {
  "term": "Recall@k",
  "aliases": [
   "Hit@k",
   "Precision@k",
   "Context Recall"
  ],
  "full": "Recall@k, Hit@k, Precision@k",
  "short": "검색 결과 앞 k개가 정답 조각을 얼마나 담았나. Recall은 정답 수로, Precision은 k로 나누고, Hit는 하나라도 있으면 1. 후보 전체로 쟀는지, 실제로 넣은 조각으로 쟀는지 적어요.",
  "analogy": "그물 안에 잡힌 물고기 중 원하던 물고기의 수.",
  "first": 28,
  "days": [
   28
  ],
  "keyDays": [
   28
  ]
 },
 {
  "term": "MRR",
  "aliases": [
   "Mean Reciprocal Rank",
   "Reciprocal Rank"
  ],
  "full": "Mean Reciprocal Rank",
  "short": "질문마다 첫 정답이 r번째면 1/r을 매기고 평균 낸 것. 정답을 앞에 뒀는지 봐요. 첫 정답 하나만 봐서, 정답이 여럿이고 등급이 다르면 NDCG를 같이 봐요.",
  "analogy": "찾는 책이 책장 몇 번째 칸에 있었나.",
  "first": 28,
  "days": [
   28
  ],
  "keyDays": []
 },
 {
  "term": "Faithfulness",
  "aliases": [
   "충실성",
   "주장 단위 평가"
  ],
  "full": "Faithfulness (충실성)",
  "short": "답의 주장 하나하나가 넣어 준 근거에서 확인되는 비율. 출처 번호가 맞아도 내용이 지어낸 것이면 낮아요. 정답과 맞는지(정답성)와는 다른 질문이에요.",
  "analogy": "보고서 문장마다 참고 자료에 정말 그 말이 있는지 대조하기.",
  "first": 28,
  "days": [
   28
  ],
  "keyDays": [
   28
  ]
 },
 {
  "term": "Quality Gate",
  "aliases": [
   "품질 게이트",
   "Release Gate"
  ],
  "full": "Quality Gate",
  "short": "새 판을 다음 단계로 내보내기 전에 넘어야 할 최소 조건을 코드로 확인하는 것. 틀리면 곤란한 항목(근거 없는 주장, 권한 위반)은 평균 대신 0개로 막아요.",
  "analogy": "출고 전 마지막 검수대.",
  "first": 28,
  "days": [
   28
  ],
  "keyDays": []
 },
 {
  "term": "Tool Calling",
  "aliases": [
   "tool_calls",
   "ToolMessage",
   "bind_tools",
   "function calling",
   "Function Calling"
  ],
  "full": "Tool Calling",
  "short": "모델이 글 대신 '이 도구를 이 인수로 불러 달라'는 요청(tool_calls)을 돌려주는 기능. 실행은 서버가 하고, 결과는 요청 id를 붙인 ToolMessage로 모델에게 돌려줘요.",
  "analogy": "주문서를 쓰는 손님과, 주문서대로 요리하는 주방.",
  "first": 29,
  "days": [
   29
  ],
  "keyDays": [
   29
  ]
 },
 {
  "term": "@tool",
  "aliases": [
   "Tool Schema",
   "tool_call_schema",
   "args_schema"
  ],
  "full": "LangChain @tool",
  "short": "파이썬 함수를 모델이 부를 수 있는 도구로 만드는 데코레이터. 함수 이름이 도구 이름, docstring이 설명, 타입 힌트가 입력 모양(JSON Schema)이 돼요.",
  "analogy": "메뉴판에 요리 이름, 설명, 고를 수 있는 옵션을 적어 두기.",
  "first": 29,
  "days": [
   29
  ],
  "keyDays": []
 },
 {
  "term": "ToolRuntime",
  "aliases": [
   "context_schema",
   "runtime.context"
  ],
  "full": "LangChain ToolRuntime",
  "short": "Agent가 도구를 실행할 때 서버가 넣어 주는 실행 정보(로그인한 사용자 등). 모델에게 보이는 입력 모양에 들어가지 않아서, 누구의 데이터를 읽을지를 모델이 정할 수 없게 해요.",
  "analogy": "주문서에는 없고 주방만 아는 '주문한 손님의 회원 번호'.",
  "first": 29,
  "days": [
   29
  ],
  "keyDays": []
 },
 {
  "term": "create_agent",
  "aliases": [
   "agent.invoke"
  ],
  "full": "langchain.agents.create_agent",
  "short": "모델, 도구, 규칙, 미들웨어를 받아 Agent 루프(호출 요청, 실행, 결과 전달, 반복)를 돌려주는 LangChain 함수. 권한 검사와 결과 확인은 해 주지 않아요.",
  "analogy": "주문을 받아 주방에 넘기고 음식을 다시 손님에게 전하는 홀 매니저.",
  "first": 29,
  "days": [
   29
  ],
  "keyDays": []
 },
 {
  "term": "ToolCallLimitMiddleware",
  "aliases": [
   "도구 호출 상한",
   "run_limit",
   "ToolCallLimitExceededError"
  ],
  "full": "ToolCallLimitMiddleware",
  "short": "한 번의 Agent 실행에서 도구를 부를 수 있는 횟수의 상한. 넘으면 멈추거나 예외를 내서, 같은 조회를 끝없이 되풀이하는 걸 막아요.",
  "analogy": "하루에 쓸 수 있는 법인카드 결제 횟수 한도.",
  "first": 29,
  "days": [
   29
  ],
  "keyDays": []
 },
 {
  "term": "Audit Log",
  "aliases": [
   "감사 로그",
   "보안 기록"
  ],
  "full": "Audit Log",
  "short": "누가 어떤 도구로 무엇에 접근했고 결과가 어땠는지 남기는 보안 기록. 실행 과정을 보는 trace와 달리, 토큰, 키, 개인정보, 원문은 남기지 않아요.",
  "analogy": "건물 출입 기록부. 누가 언제 어느 문을 열었는지만 적어요.",
  "first": 29,
  "days": [
   29
  ],
  "keyDays": []
 },
 {
  "term": "Application Scope",
  "aliases": [
   "앱 범위",
   "앱 수명",
   "app.state"
  ],
  "full": "Application Scope",
  "short": "앱 프로세스에서 준비와 종료를 관리하는 범위예요. 같은 프로세스가 받는 여러 요청이 서비스나 모델 객체를 함께 쓸 수 있어요.",
  "analogy": "",
  "first": 31,
  "days": [
   31
  ],
  "keyDays": [
   31
  ]
 },
 {
  "term": "Request Scope",
  "aliases": [
   "요청 범위",
   "요청별 상태",
   "요청 수명"
  ],
  "full": "Request Scope",
  "short": "요청 하나가 처리되는 범위예요. 실행 시간과 호출 횟수를 요청마다 새로 기록하면 다른 요청의 결과와 섞이지 않아요.",
  "analogy": "",
  "first": 31,
  "days": [
   31
  ],
  "keyDays": [
   31
  ]
 },
 {
  "term": "Request ID",
  "aliases": [
   "요청 ID",
   "request_id"
  ],
  "full": "Request ID",
  "short": "요청 하나를 가리키는 식별자예요. 검색부터 응답까지 같은 식별자를 남기면 해당 요청의 실행 기록을 모아 볼 수 있어요.",
  "analogy": "",
  "first": 31,
  "days": [
   31
  ],
  "keyDays": []
 },
 {
  "term": "업무 상태",
  "aliases": [
   "business status",
   "insufficient_evidence"
  ],
  "full": "업무 상태",
  "short": "요청한 작업의 결과를 응답 본문에 나타낸 값이에요. HTTP 응답이 성공이어도 답할 근거가 부족할 수 있어요.",
  "analogy": "",
  "first": 31,
  "days": [
   31
  ],
  "keyDays": [
   31
  ]
 },
 {
  "term": "Tool Call ID",
  "aliases": [
   "tool_call_id",
   "도구 호출 ID"
  ],
  "full": "Tool Call ID",
  "short": "Agent의 도구 호출 하나를 가리키는 식별자예요. 모델이 낸 호출과 서버가 보낸 ToolMessage가 같은 ID로 연결돼요.",
  "analogy": "",
  "first": 32,
  "days": [
   32
  ],
  "keyDays": [
   32
  ]
 },
 {
  "term": "Middleware",
  "aliases": [
   "미들웨어",
   "wrap_tool_call"
  ],
  "full": "Agent Middleware",
  "short": "Agent가 모델을 부르거나 도구를 실행하는 사이에 끼어드는 코드예요. 실행 전에 요청을 확인해 막거나, 호출 횟수를 셀 때 써요. LangChain에서는 create_agent의 middleware로 넣어요.",
  "analogy": "",
  "first": 32,
  "days": [
   32
  ],
  "keyDays": [
   32
  ]
 },
 {
  "term": "순차 호출",
  "aliases": [
   "Sequential Tool Calling",
   "Sequential Calling"
  ],
  "full": "Sequential Tool Calling",
  "short": "앞선 도구의 결과를 확인하고 그 결과를 써서 다음 도구를 부르는 방식이에요. 제목 검색 결과의 첫 ID로 상세를 조회하는 일이 여기에 해당해요.",
  "analogy": "",
  "first": 32,
  "days": [
   32
  ],
  "keyDays": [
   32
  ]
 },
 {
  "term": "ModelCallLimitMiddleware",
  "aliases": [
   "모델 호출 상한"
  ],
  "full": "ModelCallLimitMiddleware",
  "short": "Agent가 모델을 호출할 수 있는 횟수를 제한하는 LangChain 미들웨어예요. 도구 내부에서 따로 부른 모델의 횟수는 별도로 세요.",
  "analogy": "",
  "first": 32,
  "days": [
   32
  ],
  "keyDays": []
 },
 {
  "term": "정형 데이터",
  "aliases": [
   "Structured Data",
   "정형"
  ],
  "full": "Structured Data",
  "short": "모든 행이 같은 열을 가진 표 모양의 데이터예요. CSV, Excel 표, DB 테이블이 여기에 들어가요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": [
   33
  ]
 },
 {
  "term": "반정형 데이터",
  "aliases": [
   "Semi-structured Data",
   "반정형"
  ],
  "full": "Semi-structured Data",
  "short": "키나 태그로 구조를 적지만 기록마다 모양이 조금씩 달라도 되는 데이터예요. JSON, XML, HTML이 대표적이에요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": [
   33
  ]
 },
 {
  "term": "비정형 데이터",
  "aliases": [
   "Unstructured Data",
   "비정형"
  ],
  "full": "Unstructured Data",
  "short": "정해진 칸이 없는 데이터예요. 이미지, 소리, 영상, 문서 본문처럼 읽으면 숫자 배열이나 글이 돼요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "매직 넘버",
  "aliases": [
   "Magic Number",
   "파일 시그니처",
   "File Signature"
  ],
  "full": "Magic Number",
  "short": "파일 맨 앞에 두는 정해진 바이트예요. PNG는 \\x89PNG, PDF는 %PDF, ZIP은 PK로 시작해서 확장자가 틀려도 형식을 알 수 있어요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "XML",
  "aliases": [
   "eXtensible Markup Language"
  ],
  "full": "eXtensible Markup Language",
  "short": "<태그>글자</태그>를 겹쳐 써서 구조를 적는 글자 형식이에요. 값은 태그 안의 글자나 속성에 들어가고 자료형 정보는 없어요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "GeoJSON",
  "aliases": [
   "RFC 7946"
  ],
  "full": "GeoJSON",
  "short": "위치와 모양(점, 선, 면)을 담는 JSON 규격이에요. 좌표를 [경도, 위도] 순서로 적어요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "Endpoint",
  "aliases": [
   "엔드포인트",
   "API Endpoint"
  ],
  "full": "Endpoint",
  "short": "API 주소에서 어떤 자원을 요청하는지 가리키는 경로예요. 예: /fdsnws/event/1/query",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "Pagination",
  "aliases": [
   "페이지네이션",
   "쪽 나누기",
   "limit/offset"
  ],
  "full": "Pagination",
  "short": "한 번에 다 주지 않는 결과를 여러 쪽으로 나눠 받는 방법이에요. limit(한 쪽 건수)과 offset(건너뛸 수), 쪽 번호, cursor 방식이 있어요. 쪽마다 정렬 기준이 같아야 빠짐과 겹침이 없어요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": [
   33
  ]
 },
 {
  "term": "원본 데이터",
  "aliases": [
   "Raw Data",
   "원천 데이터",
   "raw"
  ],
  "full": "Raw Data",
  "short": "받은 그대로, 해석하거나 고치기 전의 데이터예요. 덮어쓰지 않고 보관해야 읽는 방법을 고쳤을 때 다시 시작할 수 있어요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": [
   33
  ]
 },
 {
  "term": "Web Crawling",
  "aliases": [
   "Crawling",
   "크롤링",
   "Crawler"
  ],
  "full": "Web Crawling",
  "short": "시작 주소에서 링크를 찾아 다음 방문 대상에 넣기를 반복하며 웹 쪽들을 찾아가는 일이에요. 범위, 규칙, 간격, 최대 쪽 수를 정해요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": [
   33
  ]
 },
 {
  "term": "Web Scraping",
  "aliases": [
   "Scraping",
   "스크래핑"
  ],
  "full": "Web Scraping",
  "short": "받은 웹 쪽의 HTML에서 제목, 날짜, 본문 같은 필요한 값을 골라 꺼내는 일이에요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": [
   33
  ]
 },
 {
  "term": "robots.txt",
  "aliases": [
   "Robots Exclusion Protocol",
   "RFC 9309",
   "Crawl-delay"
  ],
  "full": "robots.txt",
  "short": "사이트 맨 위에 두는 자동 방문 규칙 파일이에요. 어떤 프로그램이 어떤 경로를 가면 안 되는지 적어요. 저작권 허락은 아니에요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "DOM",
  "aliases": [
   "Document Object Model"
  ],
  "full": "Document Object Model",
  "short": "HTML을 태그가 겹친 나무 모양 객체로 바꾼 것이에요. 브라우저와 BeautifulSoup이 이 나무에서 요소를 찾아요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "CSS Selector",
  "aliases": [
   "선택자",
   "select()",
   "select_one()"
  ],
  "full": "CSS Selector",
  "short": "DOM에서 원하는 요소를 가리키는 짧은 패턴이에요. li.notice(class), #posts(id), ul li(안쪽), a[href](속성)처럼 써요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "Client-side Rendering",
  "aliases": [
   "동적 렌더링",
   "CSR",
   "JavaScript 렌더링"
  ],
  "full": "Client-side Rendering",
  "short": "서버는 빈 틀만 보내고 브라우저가 JavaScript로 데이터를 받아 화면을 채우는 방식이에요. requests로 받은 HTML에는 값이 없어서, 화면을 채우는 데이터 주소를 찾아 직접 받아요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "Incremental Load",
  "aliases": [
   "증분 수집",
   "증분 적재",
   "Full Load",
   "전체 적재"
  ],
  "full": "Incremental Load",
  "short": "매번 전부 다시 받는(Full Load) 대신, 지난번 이후 새로 생기거나 바뀐 것만 받는 방식이에요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "Watermark",
  "aliases": [
   "워터마크",
   "checkpoint"
  ],
  "full": "Watermark",
  "short": "증분 수집에서 지난번에 어디까지 받았는지 남겨 두는 기준값이에요. 보통 마지막 생성 시각이나 수정 시각이에요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "이항검정",
  "aliases": [
   "Binomial Test",
   "binomtest",
   "단측 검정",
   "One-sided Test"
  ],
  "full": "Binomial Test",
  "short": "n번 중 k번이 나왔을 때 진짜 비율이 기준과 다른지 보는 검정이에요. 한쪽(예: 기준보다 큰가)만 궁금하면 단측으로 봐요.",
  "analogy": "",
  "first": 33,
  "days": [
   33
  ],
  "keyDays": []
 },
 {
  "term": "데이터 프로파일링",
  "aliases": [
   "Data Profiling",
   "프로파일링"
  ],
  "full": "Data Profiling",
  "short": "표를 고치기 전에 크기, 열마다 자료형, 빈 칸 수, 값의 범위와 분포를 살펴보는 일이에요.",
  "analogy": "",
  "first": 34,
  "days": [
   34
  ],
  "keyDays": [
   34
  ]
 },
 {
  "term": "이상치",
  "aliases": [
   "Outlier",
   "이상치 후보"
  ],
  "full": "Outlier (이상치)",
  "short": "다른 값들에서 멀리 떨어진 값이에요. 통계로는 후보만 고르고, 잘못 잰 값(오류)인지는 그 값이 가능한지로 따로 판단해요.",
  "analogy": "",
  "first": 34,
  "days": [
   34
  ],
  "keyDays": [
   34
  ]
 },
 {
  "term": "IQR",
  "aliases": [
   "사분위 범위",
   "Interquartile Range"
  ],
  "full": "Interquartile Range (사분위 범위)",
  "short": "값을 작은 것부터 세웠을 때 25% 지점과 75% 지점 사이의 폭이에요. 그 1.5배보다 바깥의 값을 이상치 후보로 보는 방법에 써요.",
  "analogy": "",
  "first": 34,
  "days": [
   34
  ],
  "keyDays": [
   34
  ]
 },
 {
  "term": "Z-score",
  "aliases": [
   "표준 점수"
  ],
  "full": "Z-score (표준 점수)",
  "short": "평균에서 표준편차 몇 개만큼 떨어졌는지예요. (값 - 평균) / 표준편차로 구해요.",
  "analogy": "",
  "first": 34,
  "days": [
   34
  ],
  "keyDays": []
 },
 {
  "term": "Concat",
  "aliases": [
   "pd.concat",
   "이어 붙이기"
  ],
  "full": "Concatenate",
  "short": "같은 열을 가진 표들을 위아래(또는 옆으로) 그대로 이어 붙이는 일이에요.",
  "analogy": "",
  "first": 34,
  "days": [
   34
  ],
  "keyDays": [
   34
  ]
 },
 {
  "term": "Cardinality",
  "aliases": [
   "관계 수",
   "many_to_one"
  ],
  "full": "Cardinality (관계 수)",
  "short": "키로 본 두 표의 관계예요. 일대일, 일대다, 다대일, 다대다가 있고, 오른쪽 키가 겹치면 붙인 뒤 행이 늘어나요.",
  "analogy": "",
  "first": 34,
  "days": [
   34
  ],
  "keyDays": []
 },
 {
  "term": "GroupBy",
  "aliases": [
   "groupby",
   "그룹별 집계"
  ],
  "full": "GroupBy (묶어서 계산하기)",
  "short": "키 값이 같은 행끼리 나누고, 무리마다 계산하고, 결과를 한 표로 합치는 일이에요(split-apply-combine).",
  "analogy": "",
  "first": 34,
  "days": [
   34
  ],
  "keyDays": [
   34
  ]
 },
 {
  "term": "One-hot Encoding",
  "aliases": [
   "One-hot",
   "원-핫 인코딩"
  ],
  "full": "One-hot Encoding",
  "short": "종류마다 열을 하나씩 만들고 해당하는 열에만 1을 넣어 범주를 숫자로 바꾸는 방법이에요. 번호를 붙일 때와 달리 없던 순서가 생기지 않아요.",
  "analogy": "",
  "first": 34,
  "days": [
   34
  ],
  "keyDays": []
 },
 {
  "term": "병합된 칸",
  "aliases": [
   "Merged Cell",
   "병합 칸"
  ],
  "full": "Merged Cell (병합된 칸)",
  "short": "Excel에서 여러 칸을 합쳐 하나처럼 보이게 한 영역이에요. 값은 왼쪽 위 칸에만 있고 나머지 칸은 비어 있어요.",
  "analogy": "",
  "first": 35,
  "days": [
   35
  ],
  "keyDays": [
   35
  ]
 },
 {
  "term": "Melt",
  "aliases": [
   "melt"
  ],
  "full": "Melt (열을 행으로 내리기)",
  "short": "옆으로 펼쳐진 열들을 (열 이름, 값) 두 열로 내려, 한 행에 값이 하나씩 있게 바꾸는 일이에요.",
  "analogy": "",
  "first": 35,
  "days": [
   35
  ],
  "keyDays": [
   35
  ]
 },
 {
  "term": "Layout 분석",
  "aliases": [
   "레이아웃 분석",
   "Layout Analysis"
  ],
  "full": "Layout Analysis (배치 분석)",
  "short": "쪽에서 제목, 단, 표, 그림이 어디에 있는지 알아내는 일이에요. 읽는 순서와 표를 되살릴 때 써요.",
  "analogy": "",
  "first": 35,
  "days": [
   35
  ],
  "keyDays": []
 },
 {
  "term": "Annotation",
  "aliases": [
   "라벨링",
   "어노테이션"
  ],
  "full": "Annotation (라벨링)",
  "short": "모델이 배울 정답을 자료에 적는 일이에요. 사진이면 전체에 이름 하나, 물체마다 네모, 칸마다 번호처럼 단위를 정해서 적어요.",
  "analogy": "",
  "first": 35,
  "days": [
   35
  ],
  "keyDays": [
   35
  ]
 },
 {
  "term": "Segmentation",
  "aliases": [
   "분할 모델",
   "이미지 분할"
  ],
  "full": "Image Segmentation (이미지 분할)",
  "short": "사진의 칸(픽셀)마다 어느 물체에 속하는지 답하는 일이에요.",
  "analogy": "",
  "first": 35,
  "days": [
   35
  ],
  "keyDays": [
   35
  ]
 },
 {
  "term": "Keypoint",
  "aliases": [
   "키포인트"
  ],
  "full": "Keypoint (특징점)",
  "short": "관절이나 눈처럼 물체에서 정해 둔 점의 위치예요. 사람 자세를 알아낼 때 써요.",
  "analogy": "",
  "first": 35,
  "days": [
   35
  ],
  "keyDays": []
 },
 {
  "term": "Center Crop",
  "aliases": [
   "가운데 자르기"
  ],
  "full": "Center Crop (가운데 자르기)",
  "short": "사진의 가운데 정사각형만 남기고 가장자리를 잘라 내는 방법이에요. 비율은 그대로지만 가장자리의 물체가 사라질 수 있어요.",
  "analogy": "",
  "first": 35,
  "days": [
   35
  ],
  "keyDays": []
 },
 {
  "term": "CHW",
  "aliases": [
   "HWC"
  ],
  "full": "Channel, Height, Width",
  "short": "이미지 배열의 축 순서예요. PyTorch는 (채널, 세로, 가로)인 CHW를, OpenCV와 Pillow는 (세로, 가로, 채널)인 HWC를 써요.",
  "analogy": "",
  "first": 35,
  "days": [
   35
  ],
  "keyDays": [
   35
  ]
 },
 {
  "term": "Upsert",
  "aliases": [
   "업서트"
  ],
  "full": "Update + Insert",
  "short": "같은 키의 행이 없으면 넣고, 있으면 고치는 일이에요. PostgreSQL에서는 INSERT … ON CONFLICT DO UPDATE로 써요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": [
   36
  ]
 },
 {
  "term": "Staging 표",
  "aliases": [
   "스테이징 표"
  ],
  "full": "Staging Table (임시로 받아 두는 표)",
  "short": "받은 데이터를 본 표에 바로 넣지 않고 먼저 넣어 두는 표예요. 여기서 확인하고 비교한 뒤 본 표에 반영해요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": [
   36
  ]
 },
 {
  "term": "ETL",
  "aliases": [],
  "full": "Extract, Transform, Load",
  "short": "데이터를 꺼내고, 고치고, 저장소에 넣는 흐름이에요. 넣기 전에 고쳐요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": [
   36
  ]
 },
 {
  "term": "ELT",
  "aliases": [],
  "full": "Extract, Load, Transform",
  "short": "데이터를 먼저 저장소에 넣고, 그 안에서 SQL로 고치는 흐름이에요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": [
   36
  ]
 },
 {
  "term": "CDC",
  "aliases": [
   "Change Data Capture"
  ],
  "full": "Change Data Capture (변경 데이터 캡처)",
  "short": "DB가 남기는 변경 기록을 읽어 넣기, 고치기, 지우기를 다른 곳에 차례로 전달하는 방식이에요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": []
 },
 {
  "term": "Data Warehouse",
  "aliases": [
   "데이터 웨어하우스"
  ],
  "full": "Data Warehouse",
  "short": "여러 곳의 데이터를 분석하기 좋게 정리해 모아 둔 DB예요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": []
 },
 {
  "term": "Data Lake",
  "aliases": [
   "데이터 레이크"
  ],
  "full": "Data Lake",
  "short": "원본 파일을 형식 그대로 모아 두는 저장소예요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": []
 },
 {
  "term": "Airflow",
  "aliases": [
   "Apache Airflow"
  ],
  "full": "Apache Airflow",
  "short": "여러 작업을 정해진 시각과 순서로 실행하고 결과를 지켜보는 도구예요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": []
 },
 {
  "term": "Kafka",
  "aliases": [
   "Apache Kafka"
  ],
  "full": "Apache Kafka",
  "short": "계속 생기는 이벤트를 쌓아 두고 여러 프로그램에 전달하는 도구예요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": []
 },
 {
  "term": "Spark",
  "aliases": [
   "Apache Spark"
  ],
  "full": "Apache Spark",
  "short": "큰 데이터를 여러 컴퓨터가 나눠 계산하게 하는 도구예요.",
  "analogy": "",
  "first": 36,
  "days": [
   36
  ],
  "keyDays": []
 },
 {
  "term": "Docker",
  "aliases": [
   "도커"
  ],
  "full": "Docker",
  "short": "앱과 실행 환경을 이미지 하나로 묶고 컨테이너로 켜는 도구예요.",
  "analogy": "",
  "first": 37,
  "days": [
   37
  ],
  "keyDays": [
   37
  ]
 },
 {
  "term": "Docker 이미지",
  "aliases": [
   "Docker image",
   "컨테이너 이미지"
  ],
  "full": "Docker image",
  "short": "운영체제 파일, 라이브러리, 앱을 한 덩어리로 만들어 둔 것이에요. 여기서 컨테이너를 켜요.",
  "analogy": "",
  "first": 37,
  "days": [
   37
  ],
  "keyDays": [
   37
  ]
 },
 {
  "term": "컨테이너",
  "aliases": [
   "container"
  ],
  "full": "Container",
  "short": "이미지로 켠 실행 환경이에요. 파일과 프로세스가 내 PC와 나뉘어 있고, 지우면 안에서 쓴 파일도 사라져요.",
  "analogy": "",
  "first": 37,
  "days": [
   37
  ],
  "keyDays": [
   37
  ]
 },
 {
  "term": "Dockerfile",
  "aliases": [],
  "full": "Dockerfile",
  "short": "이미지를 만드는 순서를 적은 글 파일이에요.",
  "analogy": "",
  "first": 37,
  "days": [
   37
  ],
  "keyDays": [
   37
  ]
 },
 {
  "term": "Docker Hub",
  "aliases": [],
  "full": "Docker Hub",
  "short": "이미지를 올리고 내려받는 공개 저장소예요.",
  "analogy": "",
  "first": 37,
  "days": [
   37
  ],
  "keyDays": []
 },
 {
  "term": "Docker Compose",
  "aliases": [
   "compose.yaml"
  ],
  "full": "Docker Compose",
  "short": "함께 켜야 하는 컨테이너들을 파일 하나에 적어 두고 한 명령으로 켜고 끄는 도구예요.",
  "analogy": "",
  "first": 37,
  "days": [
   37
  ],
  "keyDays": [
   37
  ]
 },
 {
  "term": "볼륨",
  "aliases": [
   "Docker volume",
   "named volume"
  ],
  "full": "Volume",
  "short": "Docker가 컨테이너 밖에서 관리하는 저장 공간이에요. 컨테이너를 지워도 남아요.",
  "analogy": "",
  "first": 37,
  "days": [
   37
  ],
  "keyDays": [
   37
  ]
 },
 {
  "term": "bind mount",
  "aliases": [
   "바인드 마운트"
  ],
  "full": "Bind mount",
  "short": "내 PC의 폴더를 컨테이너 안의 폴더로 그대로 이어 쓰는 방식이에요.",
  "analogy": "",
  "first": 37,
  "days": [
   37
  ],
  "keyDays": []
 },
 {
  "term": "healthcheck",
  "aliases": [
   "헬스체크"
  ],
  "full": "Health check",
  "short": "컨테이너가 켜진 것을 넘어 일할 준비가 됐는지 주기적으로 확인하는 명령이에요.",
  "analogy": "",
  "first": 37,
  "days": [
   37
  ],
  "keyDays": []
 },
 {
  "term": "XOR",
  "aliases": [
   "배타적 논리합"
  ],
  "full": "Exclusive OR",
  "short": "두 값이 서로 다를 때만 1인 규칙이에요. 곧은 선 하나로는 가를 수 없어서, 층과 ReLU가 왜 필요한지 보여 주는 가장 작은 예로 써요.",
  "analogy": "",
  "first": 38,
  "days": [
   38
  ],
  "keyDays": [
   38
  ]
 },
 {
  "term": "다중 분류",
  "aliases": [
   "다중 클래스 분류",
   "Multiclass classification"
  ],
  "full": "Multiclass classification",
  "short": "셋 이상의 종류 중 하나를 맞히는 문제예요. 신경망은 종류마다 점수를 하나씩 내고 가장 큰 쪽을 답으로 골라요.",
  "analogy": "",
  "first": 38,
  "days": [
   38
  ],
  "keyDays": [
   38
  ]
 },
 {
  "term": "MCP",
  "aliases": [
   "Model Context Protocol"
  ],
  "full": "Model Context Protocol",
  "short": "도구를 가진 프로그램(서버)과 도구를 쓰는 프로그램(클라이언트) 사이의 공통 약속이에요. 쓰는 쪽은 도구 코드를 몰라도 목록을 받고, 이름과 인수로 불러요.",
  "analogy": "기기마다 다르던 충전 단자를 USB-C 하나로 맞춘 것.",
  "first": 40,
  "days": [
   40
  ],
  "keyDays": [
   40
  ]
 },
 {
  "term": "LangGraph",
  "aliases": [
   "랭그래프"
  ],
  "full": "",
  "short": "일을 작은 함수(노드)로 나누고, 함수 사이의 길(간선)을 따로 적어 실행 순서를 정하는 파이썬 라이브러리예요. 갈라지기, 되돌아가기, 멈췄다 이어 가기를 맡길 수 있어요.",
  "analogy": "접수증 한 장을 정해진 길로 돌려 가며 일하는 창구들.",
  "first": 41,
  "days": [
   41
  ],
  "keyDays": [
   41
  ]
 },
 {
  "term": "Reducer",
  "aliases": [
   "리듀서"
  ],
  "full": "",
  "short": "옛 값과 새 값을 받아 하나로 합치는 함수예요. LangGraph에서는 표의 칸마다 정할 수 있고, 정하지 않으면 새 값이 옛 값을 덮어써요.",
  "analogy": "공책의 앞 내용을 지우고 쓸지, 아래에 이어 쓸지 정하는 규칙.",
  "first": 41,
  "days": [
   41
  ],
  "keyDays": []
 },
 {
  "term": "노드",
  "aliases": [
   "Node"
  ],
  "full": "Node",
  "short": "선으로 이어진 그림에서 점 하나예요. 결정 트리에서는 질문 하나, 그래프 데이터에서는 사람이나 물건 하나, LangGraph에서는 일 하나를 하는 함수예요.",
  "analogy": "지하철 노선도의 역.",
  "first": 41,
  "days": [
   41
  ],
  "keyDays": []
 }
];
