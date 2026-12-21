window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import json",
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
   "t": "from sklearn.preprocessing import StandardScaler",
   "s": 3
  },
  {
   "t": "from sklearn.model_selection import train_test_split",
   "s": 5
  },
  {
   "t": "from sklearn.tree import DecisionTreeClassifier",
   "s": 5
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
   "t": "pages = [pd.json_normalize(json.loads(f.read_text(encoding=\"utf-8\"))[\"features\"]) for f in sorted((HERE / \"data\" / \"usgs_pages\").glob(\"*.json\"))]",
   "s": 1
  },
  {
   "t": "flat = pd.concat(pages, ignore_index=True)",
   "s": 1
  },
  {
   "t": "q = pd.DataFrame({\"id\": flat[\"id\"],",
   "s": 1
  },
  {
   "t": "                  \"time\": pd.to_datetime(flat[\"properties.time\"], unit=\"ms\", utc=True),",
   "s": 1
  },
  {
   "t": "                  \"mag\": flat[\"properties.mag\"],",
   "s": 1
  },
  {
   "t": "                  \"magType\": flat[\"properties.magType\"],",
   "s": 1
  },
  {
   "t": "                  \"sig\": flat[\"properties.sig\"],",
   "s": 1
  },
  {
   "t": "                  \"lon\": flat[\"geometry.coordinates\"].str[0],",
   "s": 1
  },
  {
   "t": "                  \"lat\": flat[\"geometry.coordinates\"].str[1],",
   "s": 1
  },
  {
   "t": "                  \"depth_km\": flat[\"geometry.coordinates\"].str[2],",
   "s": 1
  },
  {
   "t": "                  \"region\": flat[\"properties.place\"].str.split(\", \").str[-1].str.replace(r\" (Earthquake|region)$\", \"\", regex=True)})",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 시각을 숫자로",
   "s": 1
  },
  {
   "t": "q[\"hour\"] = q[\"time\"].dt.hour  # 0~23 (UTC)",
   "s": 1
  },
  {
   "t": "q[\"weekday\"] = q[\"time\"].dt.dayofweek  # 월요일 0 … 일요일 6",
   "s": 1
  },
  {
   "t": "q[\"hour_sin\"] = np.sin(2 * np.pi * q[\"hour\"] / 24)  # 하루를 원 위의 한 점으로",
   "s": 1
  },
  {
   "t": "q[\"hour_cos\"] = np.cos(2 * np.pi * q[\"hour\"] / 24)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 범주를 숫자로",
   "s": 2
  },
  {
   "t": "codes = q[\"magType\"].astype(\"category\").cat.codes  # 종류마다 번호 하나 (알파벳순으로 0, 1, 2, …)",
   "s": 2
  },
  {
   "t": "onehot = pd.get_dummies(q[\"magType\"], prefix=\"magType\", dtype=int)  # 종류마다 열 하나, 해당하면 1",
   "s": 2
  },
  {
   "t": "top = q[\"region\"].value_counts().index[:5]",
   "s": 2
  },
  {
   "t": "q[\"region5\"] = q[\"region\"].where(q[\"region\"].isin(top), \"기타\")  # 많이 나온 다섯 곳 말고는 한 이름으로",
   "s": 2
  },
  {
   "t": "regions = pd.get_dummies(q[\"region5\"], prefix=\"region\", dtype=int)",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 범위 맞추기",
   "s": 3
  },
  {
   "t": "X = q[[\"mag\", \"depth_km\"]]",
   "s": 3
  },
  {
   "t": "scaled = pd.DataFrame(StandardScaler().fit_transform(X), columns=X.columns, index=X.index)  # 열마다 평균 0, 표준편차 1",
   "s": 3
  },
  {
   "t": "ref = q.index[q[\"id\"] == \"us6000m1ld\"][0]  # 통가 근처, 규모 5.7, 깊이 197 km",
   "s": 3
  },
  {
   "t": "near_raw = (X - X.loc[ref]).pow(2).sum(axis=1).pow(0.5).nsmallest(4).index[1:]  # 원래 값으로 가장 가까운 셋",
   "s": 3
  },
  {
   "t": "near_scaled = (scaled - scaled.loc[ref]).pow(2).sum(axis=1).pow(0.5).nsmallest(4).index[1:]  # 맞춘 값으로 가장 가까운 셋",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 파생 변수 만들기",
   "s": 4
  },
  {
   "t": "q[\"energy_j\"] = 10 ** (1.5 * q[\"mag\"] + 4.8)  # 규모 → 나온 에너지(줄, J)",
   "s": 4
  },
  {
   "t": "q[\"shallow\"] = (q[\"depth_km\"] < 70).astype(int)  # 깊이 70 km 미만이면 얕은 지진",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 들어가면 안 되는 열 걸러 내기",
   "s": 5
  },
  {
   "t": "y = q[\"mag\"] >= 5.0  # 맞히려는 것: 규모 5.0 이상인가",
   "s": 5
  },
  {
   "t": "train, test = train_test_split(q.index, test_size=0.3, random_state=0, stratify=y)",
   "s": 5
  },
  {
   "t": "inputs = {\"sig (중요도 점수)\": q[[\"sig\"]], \"magType (규모 종류)\": onehot, \"위치와 깊이\": q[[\"lat\", \"lon\", \"depth_km\", \"shallow\"]]}",
   "s": 5
  },
  {
   "t": "scores = {}",
   "s": 5
  },
  {
   "t": "for label, Xi in inputs.items():",
   "s": 5
  },
  {
   "t": "    tree = DecisionTreeClassifier(max_depth=1, random_state=0).fit(Xi.loc[train], y[train])  # 질문 하나로 나누는 나무",
   "s": 5
  },
  {
   "t": "    scores[label] = round(tree.score(Xi.loc[test], y[test]), 3)",
   "s": 5
  },
  {
   "t": "always_small = round((~y[test]).mean(), 3)  # 모두 \"5.0 미만\"이라고 답하면",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "print(scores, always_small)",
   "s": 5
  }
 ],
 "names": {
  "1": "시각을 숫자로",
  "2": "범주를 숫자로",
  "3": "범위 맞추기",
  "4": "파생 변수 만들기",
  "5": "들어가면 안 되는 열 걸러 내기"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "why": {
   "title": "지진 표 q (178행) 중 세 행",
   "cols": [
    "time",
    "mag",
    "magType",
    "sig",
    "lat",
    "lon",
    "depth_km",
    "region"
   ],
   "rows": [
    [
     "2024-01-01 00:37",
     "4.7",
     "mb",
     "340",
     "17.66",
     "145.46",
     "384.941",
     "Northern Mariana Islands"
    ],
    [
     "2024-01-01 07:10",
     "7.5",
     "mww",
     "2380",
     "37.49",
     "137.27",
     "10",
     "Japan"
    ],
    [
     "2024-01-04 04:56",
     "5.7",
     "mww",
     "500",
     "-21.12",
     "-176.51",
     "197",
     "Tonga"
    ]
   ],
   "notes": [
    "<code>time</code>은 UTC 시각, <code>mag</code>는 규모, <code>magType</code>은 규모를 잰 방법(<a href=\"join-tables.html\">표 잇고 요약하기</a> ②), <code>depth_km</code>는 진원 깊이예요.",
    "<code>sig</code>는 USGS가 매긴 중요도 점수(0~1000 이상)예요. 규모, 느낀 사람 신고, 피해 추정으로 계산해요. ⑤에서 다시 나와요.",
    "두 번째 행이 1월 1일 일본 노토 반도 지진(규모 7.5)이고, 세 번째 행은 ③에서 기준으로 쓰는 통가 근처 지진이에요."
   ]
  },
  "s1": {
   "title": "① 시각에서 만든 열 (처음 세 지진)",
   "cols": [
    "time (UTC)",
    "hour",
    "weekday",
    "hour_sin",
    "hour_cos"
   ],
   "rows": [
    [
     "01-01 00:37",
     0,
     0,
     "0.000",
     "1.000"
    ],
    [
     "01-01 01:43",
     1,
     0,
     "0.259",
     "0.966"
    ],
    [
     "01-01 03:04",
     3,
     0,
     "0.707",
     "0.707"
    ]
   ],
   "notes": [
    "<code>hour</code>와 <code>weekday</code>는 시각에서 떼어 낸 정수예요. 2024년 1월 1일은 월요일이라 <code>weekday</code>가 0이에요.",
    "<code>hour</code>만 쓰면 23시와 0시의 차이가 23으로, 하루에서 가장 먼 사이처럼 보여요. 실제로는 한 시간 차이예요. 원 위의 점(<code>hour_sin</code>, <code>hour_cos</code>)으로 바꾸면 23시와 0시 사이 거리가 0.26, 0시와 12시 사이가 2.00(원의 지름)예요."
   ]
  },
  "s2": {
   "title": "② 같은 지진 세 개를 두 방식으로",
   "cols": [
    "magType",
    "codes (번호 하나)",
    "magType_mb",
    "magType_mwb",
    "magType_mwr",
    "magType_mww"
   ],
   "rows": [
    [
     "<code>mb</code>",
     0,
     1,
     0,
     0,
     0
    ],
    [
     "<code>mww</code>",
     3,
     0,
     0,
     0,
     1
    ],
    [
     "<code>mwr</code>",
     2,
     0,
     0,
     1,
     0
    ]
   ],
   "notes": [
    "번호 방식은 알파벳순으로 mb=0, mwb=1, mwr=2, mww=3을 줘요. 모델은 이 번호를 크기로 읽어서 <code>mww</code>(3)가 <code>mb</code>(0)의 세 배라거나, <code>mwb</code>와 <code>mwr</code>의 평균이 둘 사이 어딘가라고 볼 수 있어요. 순서가 없는 종류에는 맞지 않아요.",
    "<b>One-hot</b>은 종류마다 열을 하나씩 만들고 해당하는 열에만 1을 넣어요. 행마다 1이 하나라서 크기나 순서가 생기지 않아요. 종류가 4개라 열이 4개예요."
   ]
  },
  "s2region": {
   "title": "② 지역은 많이 나온 다섯 곳만 열로",
   "lines": [
    [
     "q['region'].nunique() → 50",
     1
    ],
    [
     "q['region5'].value_counts() → {'기타': 83, 'Japan': 62, 'Indonesia': 13, 'Northern Mariana Islands': 7, 'Philippines': 7, 'Papua New Guinea': 6}",
     2
    ],
    [
     "regions.shape → (178, 6)",
     3
    ]
   ],
   "notes": [
    "지역 이름이 50가지예요. 그대로 One-hot을 하면 열이 50개가 되고, 대부분은 한두 번만 1이에요. 한 번 나온 지역의 열은 모델이 배울 거리가 거의 없어요.",
    "많이 나온 다섯 곳 말고는 <code>기타</code>로 묶었어요. <code>기타</code>가 83건이에요.",
    "열이 6개가 됐어요."
   ]
  },
  "s3": {
   "title": "③ 통가 근처 지진(규모 5.7, 깊이 197 km)과 가장 가까운 셋",
   "cols": [
    "",
    "가장 가까운 셋 (규모, 깊이 km, 지역)"
   ],
   "rows": [
    [
     "원래 값으로 (<code>near_raw</code>)",
     "<span class=\"bad\">5.0</span>, 189, Argentina<br><span class=\"bad\">4.6</span>, 188, Argentina<br><span class=\"bad\">4.5</span>, 179, Peru"
    ],
    [
     "맞춘 값으로 (<code>near_scaled</code>)",
     "<b>5.5</b>, 117, Argentina<br><b>5.3</b>, 143, Bolivia<br><b>5.3</b>, 81, Indonesia"
    ]
   ],
   "notes": [
    "원래 값의 표준편차는 규모 0.37, 깊이 115.7예요. 두 값으로 거리를 재면 깊이 차이가 거의 전부라서, 깊이만 비슷하고 규모는 4.5까지 작은 지진이 가깝다고 나와요.",
    "열마다 평균을 빼고 표준편차로 나누면 두 열이 같은 크기로 거리에 들어가요. 이 지진은 맞춘 값으로 규모 2.52, 깊이 1.21예요(평균에서 표준편차 몇 개만큼 떨어졌나). 이제 규모가 5.3~5.5인 지진이 이웃이에요."
   ]
  },
  "s4": {
   "title": "④ 새로 만든 두 열",
   "lines": [
    [
     "q.loc[[최소 규모, 노토], 'energy_j'] → 3.55e+11 J, 1.12e+16 J",
     1,
     "newf"
    ],
    [
     "규모 4.5와 7.5의 에너지 비 → 31,623배",
     2
    ],
    [
     "q['shallow'].mean() → 0.787",
     3,
     "newf"
    ]
   ],
   "notes": [
    "<code>2.0e+11</code>은 2.0 × 10¹¹이에요. 규모는 이미 로그 눈금이라, 규모 4.5와 7.5는 숫자로는 3.0 차이지만 에너지로는 이만큼 달라요.",
    "규모가 1 커지면 에너지는 약 32배(10^1.5), 2 커지면 1,000배예요. 모델이 '얼마나 큰 일이었나'를 보게 하려면 규모 그대로보다 에너지(또는 그 로그)가 맞는 경우가 있어요.",
    "깊이 70 km 미만인 얕은 지진이 78.7%예요. 깊이를 그대로 두지 않고 지진학에서 쓰는 경계로 나눈 열이에요."
   ]
  },
  "s5": {
   "title": "⑤ 입력마다 '규모 5.0 이상인가'를 맞힌 비율 (평가용 54건)",
   "cols": [
    "입력",
    "맞힌 비율"
   ],
   "rows": [
    [
     "sig (중요도 점수)",
     "<span class=\"bad\">1.000</span>"
    ],
    [
     "magType (규모 종류)",
     "<span class=\"bad\">0.852</span>"
    ],
    [
     "위치와 깊이",
     "0.815"
    ],
    [
     "(아무 입력 없이) 모두 5.0 미만이라고 답하면",
     "0.815"
    ]
   ],
   "notes": [
    "<code>sig</code> 하나로 평가용 지진을 모두 맞혔어요. <code>sig</code>는 규모로 계산한 점수라서, 규모를 맞히라는 문제에 규모를 슬쩍 알려 준 셈이에요. 지진이 막 났을 때는 <code>sig</code>가 아직 없어서 이 모델은 실제로 쓸 수 없어요.",
    "<code>magType</code>도 0.852로 기준보다 높아요. 큰 지진은 <code>mww</code>로 다시 재기 때문에(<a href=\"join-tables.html\">표 잇고 요약하기</a> ⑤), 규모 종류에도 규모가 묻어 있어요.",
    "지진 전에 알 수 있는 위치와 깊이로는 0.815이에요. 평가용 54건 중 44건이 5.0 미만이라, 모두 작다고만 답해도 0.815이에요. 이 정도가 정직한 출발점이에요."
   ]
  },
  "final": {
   "title": "모든 단계를 실행한 뒤",
   "cols": [
    "단계",
    "결과"
   ],
   "rows": [
    [
     "① 시각",
     "<code>hour</code>, <code>weekday</code>, <code>hour_sin</code>, <code>hour_cos</code>"
    ],
    [
     "② 범주",
     "<code>magType</code> → 열 4개, 지역 50가지 → 열 6개"
    ],
    [
     "③ 범위",
     "규모와 깊이를 평균 0, 표준편차 1로"
    ],
    [
     "④ 파생",
     "<code>energy_j</code>(나온 에너지), <code>shallow</code>(70 km 미만)"
    ],
    [
     "⑤ 누수",
     "<code>sig</code>만으로 1.000: 입력에서 빼야 할 열. 지진 전에 알 수 있는 열만 남기면 12열"
    ]
   ],
   "notes": []
  }
 },
 "flow": [
  [
   1,
   "시각",
   "hour, sin과 cos",
   "23시와 0시는 가깝게"
  ],
  [
   2,
   "범주",
   "get_dummies",
   "번호 대신 열"
  ],
  [
   3,
   "범위",
   "StandardScaler",
   "깊이에 묻히지 않게"
  ],
  [
   4,
   "파생",
   "에너지, 얕은 지진",
   "뜻이 드러나게"
  ],
  [
   5,
   "누수",
   "sig, magType",
   "답이 묻은 열 빼기"
  ]
 ],
 "env": "Python 3.13.16, pandas 2.2.3, numpy 2.3.5, scikit-learn 1.8.0"
};
