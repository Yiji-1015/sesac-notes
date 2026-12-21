# 사람이 읽는 지진 표를 모델이 읽는 숫자 표로 바꾸는 코드 (pandas, numpy, scikit-learn).
# 노트 '모델 입력으로 바꾸기'의 단계 번호(①~⑤)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: USGS 지진 API 응답 네 쪽(2024년 1월 첫 주, 규모 4.5 이상, data/usgs_pages/). 출처는 source.md에 있어요.
# 실행: python quake_features.py
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path
import json
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler                 #@3
from sklearn.model_selection import train_test_split             #@5
from sklearn.tree import DecisionTreeClassifier                  #@5

HERE = Path(__file__).resolve().parent
pages = [pd.json_normalize(json.loads(f.read_text(encoding="utf-8"))["features"]) for f in sorted((HERE / "data" / "usgs_pages").glob("*.json"))]
flat = pd.concat(pages, ignore_index=True)
q = pd.DataFrame({"id": flat["id"],
                  "time": pd.to_datetime(flat["properties.time"], unit="ms", utc=True),
                  "mag": flat["properties.mag"],
                  "magType": flat["properties.magType"],
                  "sig": flat["properties.sig"],
                  "lon": flat["geometry.coordinates"].str[0],
                  "lat": flat["geometry.coordinates"].str[1],
                  "depth_km": flat["geometry.coordinates"].str[2],
                  "region": flat["properties.place"].str.split(", ").str[-1].str.replace(r" (Earthquake|region)$", "", regex=True)})

# ① 시각을 숫자로
q["hour"] = q["time"].dt.hour                                    # 0~23 (UTC)
q["weekday"] = q["time"].dt.dayofweek                            # 월요일 0 … 일요일 6
q["hour_sin"] = np.sin(2 * np.pi * q["hour"] / 24)               # 하루를 원 위의 한 점으로
q["hour_cos"] = np.cos(2 * np.pi * q["hour"] / 24)

# ② 범주를 숫자로
codes = q["magType"].astype("category").cat.codes                # 종류마다 번호 하나 (알파벳순으로 0, 1, 2, …)
onehot = pd.get_dummies(q["magType"], prefix="magType", dtype=int)   # 종류마다 열 하나, 해당하면 1
top = q["region"].value_counts().index[:5]
q["region5"] = q["region"].where(q["region"].isin(top), "기타")  # 많이 나온 다섯 곳 말고는 한 이름으로
regions = pd.get_dummies(q["region5"], prefix="region", dtype=int)

# ③ 범위 맞추기
X = q[["mag", "depth_km"]]
scaled = pd.DataFrame(StandardScaler().fit_transform(X), columns=X.columns, index=X.index)   # 열마다 평균 0, 표준편차 1
ref = q.index[q["id"] == "us6000m1ld"][0]                        # 통가 근처, 규모 5.7, 깊이 197 km
near_raw = (X - X.loc[ref]).pow(2).sum(axis=1).pow(0.5).nsmallest(4).index[1:]          # 원래 값으로 가장 가까운 셋
near_scaled = (scaled - scaled.loc[ref]).pow(2).sum(axis=1).pow(0.5).nsmallest(4).index[1:]   # 맞춘 값으로 가장 가까운 셋

# ④ 파생 변수 만들기
q["energy_j"] = 10 ** (1.5 * q["mag"] + 4.8)                     # 규모 → 나온 에너지(줄, J)
q["shallow"] = (q["depth_km"] < 70).astype(int)                  # 깊이 70 km 미만이면 얕은 지진

# ⑤ 들어가면 안 되는 열 걸러 내기
y = q["mag"] >= 5.0                                              # 맞히려는 것: 규모 5.0 이상인가
train, test = train_test_split(q.index, test_size=0.3, random_state=0, stratify=y)
inputs = {"sig (중요도 점수)": q[["sig"]], "magType (규모 종류)": onehot, "위치와 깊이": q[["lat", "lon", "depth_km", "shallow"]]}
scores = {}
for label, Xi in inputs.items():
    tree = DecisionTreeClassifier(max_depth=1, random_state=0).fit(Xi.loc[train], y[train])   # 질문 하나로 나누는 나무
    scores[label] = round(tree.score(Xi.loc[test], y[test]), 3)
always_small = round((~y[test]).mean(), 3)                       # 모두 "5.0 미만"이라고 답하면

print(scores, always_small)
