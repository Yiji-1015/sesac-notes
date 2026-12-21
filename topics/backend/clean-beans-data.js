window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import math",
   "s": 4
  },
  {
   "t": "import pandas as pd",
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
   "t": "# ① 읽고 살펴보기",
   "s": 1
  },
  {
   "t": "raw = pd.read_csv(HERE / \"data\" / \"dry_bean_received.csv\")",
   "s": 1
  },
  {
   "t": "types = raw.dtypes.astype(str)  # 열마다 pandas가 짐작한 자료형",
   "s": 1
  },
  {
   "t": "empty = raw.isna().sum()  # 열마다 빈 칸 수",
   "s": 1
  },
  {
   "t": "summary = raw.describe()  # 숫자 열의 개수, 평균, 최솟값, 사분위수, 최댓값",
   "s": 1
  },
  {
   "t": "names = raw[\"Class\"].value_counts()",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 자료형과 표기 맞추기",
   "s": 2
  },
  {
   "t": "df = raw.copy()",
   "s": 2
  },
  {
   "t": "area_text = df[\"Area\"]",
   "s": 2
  },
  {
   "t": "df[\"Area\"] = pd.to_numeric(area_text.str.replace(\",\", \"\"), errors=\"coerce\")  # \"28,395\" → 28395, 숫자가 아니면 NaN",
   "s": 2
  },
  {
   "t": "not_number = area_text[df[\"Area\"].isna()].value_counts()  # 숫자로 못 바꾼 원래 글자",
   "s": 2
  },
  {
   "t": "df[\"Class\"] = df[\"Class\"].str.strip().str.upper()  # \" seker\", \"Seker\" → \"SEKER\"",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 중복 지우기",
   "s": 3
  },
  {
   "t": "same_rows = df[df.duplicated(keep=False)]  # 똑같은 행이 둘 이상인 것 (모두 표시)",
   "s": 3
  },
  {
   "t": "n_extra = df.duplicated().sum()  # 첫 번째를 빼고 남는 사본 수",
   "s": 3
  },
  {
   "t": "df = df.drop_duplicates()",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 빈 값 채우기",
   "s": 4
  },
  {
   "t": "gap = df[\"MajorAxisLength\"].isna()",
   "s": 4
  },
  {
   "t": "size_when = df.groupby(gap)[\"ConvexArea\"].median()  # 빈 행과 찬 행의 크기(볼록 면적) 비교",
   "s": 4
  },
  {
   "t": "class_median = df.groupby(\"Class\")[\"MajorAxisLength\"].transform(\"median\")  # 행마다 그 품종의 중앙값",
   "s": 4
  },
  {
   "t": "by_mean = df[\"MajorAxisLength\"].fillna(df[\"MajorAxisLength\"].mean())",
   "s": 4
  },
  {
   "t": "by_class = df[\"MajorAxisLength\"].fillna(class_median)",
   "s": 4
  },
  {
   "t": "df[\"MajorAxisLength\"] = by_class",
   "s": 4
  },
  {
   "t": "from_diameter = math.pi * (df[\"EquivDiameter\"] / 2) ** 2  # 같은 면적의 원 지름에서 면적을 되돌려요",
   "s": 4
  },
  {
   "t": "df[\"Area\"] = df[\"Area\"].fillna(from_diameter.round())",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 이상치 후보와 오류 가르기",
   "s": 5
  },
  {
   "t": "q1, q3 = df[\"Area\"].quantile([0.25, 0.75])",
   "s": 5
  },
  {
   "t": "iqr = q3 - q1",
   "s": 5
  },
  {
   "t": "low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr",
   "s": 5
  },
  {
   "t": "far = df[(df[\"Area\"] < low) | (df[\"Area\"] > high)]  # 전체 기준으로 멀리 떨어진 행",
   "s": 5
  },
  {
   "t": "g = df.groupby(\"Class\")[\"Area\"]",
   "s": 5
  },
  {
   "t": "cq1, cq3 = g.transform(lambda s: s.quantile(0.25)), g.transform(lambda s: s.quantile(0.75))",
   "s": 5
  },
  {
   "t": "far_in_class = df[(df[\"Area\"] < cq1 - 1.5 * (cq3 - cq1)) | (df[\"Area\"] > cq3 + 1.5 * (cq3 - cq1))]  # 같은 품종 안에서 멀리",
   "s": 5
  },
  {
   "t": "broken = df[df[\"Area\"] > df[\"ConvexArea\"]]  # 면적이 볼록 면적보다 클 수는 없어요",
   "s": 5
  },
  {
   "t": "clean = df.drop(broken.index)",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "print(len(raw), \"→\", len(clean), \"행,\", \"이상치 후보\", len(far), \"→ 품종 안에서\", len(far_in_class), \", 오류\", len(broken))",
   "s": 5
  }
 ],
 "names": {
  "1": "읽고 살펴보기",
  "2": "자료형과 표기 맞추기",
  "3": "중복 지우기",
  "4": "빈 값 채우기",
  "5": "이상치 후보와 오류 가르기"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "why": {
   "title": "받은 표 dry_bean_received.csv (13,611행 17열) 중 다섯 행, 열 일곱 개",
   "cols": [
    "행",
    "Area",
    "Perimeter",
    "MajorAxisLength",
    "ConvexArea",
    "EquivDiameter",
    "Solidity",
    "Class"
   ],
   "rows": [
    [
     0,
     "&#x27;28,395&#x27;",
     "610.29",
     "208.18",
     "28715",
     "190.14",
     "0.99",
     "&#x27;SEKER&#x27;"
    ],
    [
     1,
     "&#x27;28,734&#x27;",
     "638.02",
     "200.52",
     "29172",
     "191.27",
     "0.98",
     "&#x27;SEKER&#x27;"
    ],
    [
     "3",
     "&#x27;30,008&#x27;",
     "645.88",
     "nan",
     "30724",
     "195.47",
     "0.98",
     "&#x27;SEKER&#x27;"
    ],
    [
     "1516",
     "&#x27;-&#x27;",
     "761.49",
     "268.34",
     "43075",
     "233.06",
     "0.99",
     "&#x27;SEKER&#x27;"
    ],
    [
     "19",
     "&#x27;31,335&#x27;",
     "635.01",
     "216.79",
     "31599",
     "199.74",
     "0.99",
     "&#x27;Seker&#x27;"
    ]
   ],
   "notes": [
    "콩 한 알이 한 행이에요. 사진에서 잰 크기(<code>Area</code> 면적, <code>Perimeter</code> 둘레, <code>MajorAxisLength</code> 긴 축 길이, <code>ConvexArea</code> 볼록 면적, <code>EquivDiameter</code> 같은 면적의 원 지름)는 픽셀 단위이고, <code>Class</code>는 품종 이름이에요. 나머지 열은 모양을 나타내는 비율이에요.",
    "<code>Area</code>가 <code>'28,395'</code>처럼 따옴표 안의 글자예요. 3행은 <code>MajorAxisLength</code>가 비었고(<code>nan</code>), 1516행은 <code>Area</code>가 <code>'-'</code>, 19행은 품종 이름에 공백이나 소문자가 섞였어요."
   ]
  },
  "s1": {
   "title": "① 살펴본 결과",
   "lines": [
    [
     "raw.shape → (13611, 17)",
     1
    ],
    [
     "types['Area'] → 'object',  types['ConvexArea'] → 'int64',  나머지 숫자 열 → 'float64'",
     2
    ],
    [
     "empty[empty > 0] → {'MajorAxisLength': 893}",
     3
    ],
    [
     "'Area' in summary.columns → False",
     4
    ],
    [
     "len(names) → 35,  names.head(8) → {'DERMASON': 3515, 'SIRA': 2608, 'SEKER': 2008, 'HOROZ': 1916, 'CALI': 1618, 'BARBUNYA': 1311, 'BOMBAY': 516, 'DERMASON ': 10}",
     5
    ]
   ],
   "notes": [
    "13,611행 17열이에요.",
    "pandas는 읽을 때 열마다 자료형을 짐작해요. 쉼표가 든 <code>'28,395'</code>는 숫자로 볼 수 없어서 <code>Area</code> 열 전체가 <code>object</code>(글자)가 됐어요. 이대로는 평균도 크기 비교도 안 돼요.",
    "<code>isna()</code>가 세는 빈 칸은 진짜 비어 있는 칸(<code>NaN</code>)뿐이에요. <code>Area</code>의 <code>'-'</code>는 글자라서 0으로 세어졌어요. 빈 칸 893개는 ④에서 다뤄요.",
    "<code>describe()</code>는 숫자 열만 요약해서 <code>Area</code>가 아예 빠졌어요. 요약 표에 없는 열이 있으면 자료형부터 의심해요.",
    "품종은 7개여야 하는데 이름이 35개예요. <code>'DERMASON '</code>(뒤 공백), <code>'Seker'</code>처럼 같은 품종이 다른 글자로 적혀 따로 세어졌어요."
   ]
  },
  "s1desc": {
   "title": "① describe()의 일부 (숫자 열 세 개)",
   "cols": [
    "통계",
    "Perimeter",
    "MajorAxisLength",
    "ConvexArea"
   ],
   "rows": [
    [
     "count",
     "13,611.00",
     "12,718.00",
     "13,611.00"
    ],
    [
     "mean",
     "855.28",
     "313.98",
     "53,768.20"
    ],
    [
     "std",
     "214.29",
     "81.32",
     "29,774.92"
    ],
    [
     "min",
     "524.74",
     "183.60",
     "20,684.00"
    ],
    [
     "25%",
     "703.52",
     "251.55",
     "36,714.50"
    ],
    [
     "50%",
     "794.94",
     "291.97",
     "45,178.00"
    ],
    [
     "75%",
     "977.21",
     "368.34",
     "62,294.00"
    ],
    [
     "max",
     "1,985.37",
     "738.86",
     "263,261.00"
    ]
   ],
   "notes": [
    "<code>count</code>가 열마다 달라요. <code>MajorAxisLength</code>만 12,718개라 빈 칸이 있다는 뜻이에요.",
    "<code>25%</code>, <code>50%</code>, <code>75%</code>는 사분위수예요. 값을 작은 것부터 세웠을 때 1/4, 절반, 3/4 지점의 값이에요. ⑤에서 이상치 후보를 고를 때 다시 써요.",
    "<code>ConvexArea</code>의 최댓값(263,261)이 75%(62,294)의 네 배가 넘어요. 한쪽으로 멀리 떨어진 값이 있다는 신호예요."
   ]
  },
  "s2": {
   "title": "② 바꾼 결과",
   "lines": [
    [
     "df['Area'].dtype → float64",
     1
    ],
    [
     "not_number → {'-': 5}",
     2
    ],
    [
     "df['Class'].nunique() → 7",
     3
    ]
   ],
   "notes": [
    "쉼표를 지운 뒤 숫자로 바꿨어요. 빈 칸이 생길 수 있는 열이라 정수(<code>int64</code>)가 아니라 실수(<code>float64</code>)가 돼요. pandas의 기본 정수형은 <code>NaN</code>을 담지 못해요.",
    "숫자로 못 바꾼 칸은 <code>'-'</code> 5개예요. 값이 없다는 표시라서 <code>NaN</code>이 된 게 맞아요. 여기에 <code>'1,2OO'</code>(영어 O) 같은 칸이 섞여 있었다면 그것도 <code>NaN</code>이 돼요. 그래서 바꾸고 나서 무엇이 <code>NaN</code>이 됐는지 꼭 봐요.",
    "앞뒤 공백을 지우고 대문자로 맞추니 품종 이름이 7개가 됐어요."
   ]
  },
  "s3": {
   "title": "③ 똑같은 행",
   "lines": [
    [
     "len(same_rows) → 136,  n_extra → 68",
     1
    ],
    [
     "same_rows['Class'].unique() → ['HOROZ']",
     2
    ],
    [
     "5504행과 5505행 → Area 33,518, Perimeter 702.956, … 17열 모두 같음",
     3
    ],
    [
     "len(df) → 13,543",
     4
    ]
   ],
   "notes": [
    "<code>keep=False</code>는 겹치는 행을 모두 표시해요. 136행이 68쌍이에요. <code>duplicated()</code>(기본 <code>keep=\"first\"</code>)는 처음 나온 것을 빼고 뒤의 사본만 세서 68이에요.",
    "모두 HOROZ 품종이에요. 이 중복은 원본에 원래 있던 거예요. 소수점 아래 열 자리가 넘는 실수 16개가 우연히 모두 같을 수는 없어서, 같은 사진을 두 번 처리했거나 같은 줄이 두 번 들어간 거예요.",
    "이렇게 서로 멀리 떨어진 행이 똑같아요. 위아래로 붙어 있지 않아서 눈으로는 못 찾아요.",
    "사본 68행을 지웠어요. 남은 행은 13,543개예요."
   ]
  },
  "try_order": {
   "title": "품종 이름을 고치기(②) 전에 중복을 찾으면",
   "lines": [
    [
     "duplicated().sum() → 65  (이름을 고친 뒤에는 68)",
     1,
     "bad"
    ]
   ],
   "notes": [
    "3쌍은 한쪽 이름에만 공백이나 소문자가 섞여 있어서, 이름까지 같아야 하는 <code>duplicated()</code>가 다른 행으로 봤어요. 표기를 먼저 맞추고 나서 중복을 찾아요."
   ]
  },
  "s4why": {
   "title": "④ 빈 칸이 있는 행과 없는 행의 크기 (ConvexArea 중앙값)",
   "lines": [
    [
     "gap.sum() → 893  (6.6%)",
     1
    ],
    [
     "size_when → {False: 44,162, True: 75,598}",
     2,
     "bad"
    ]
   ],
   "notes": [
    "<code>MajorAxisLength</code>가 빈 행 수와 비율이에요.",
    "빈 행의 볼록 면적이 찬 행의 1.7배예요. 큰 콩일수록 긴 축 길이가 자주 비어 있어요. 빈 칸이 아무 데나 생긴 게 아니에요."
   ]
  },
  "s4": {
   "title": "④ 빈 칸 채우는 두 방법을 원본 값과 대 보기",
   "cols": [
    "",
    "빈 칸 893개에 넣은 값의 평균",
    "열 전체 표준편차"
   ],
   "rows": [
    [
     "원본 (흠을 내기 전 실제 값)",
     "407.9",
     "85.8"
    ],
    [
     "전체 평균으로 채움 <code>by_mean</code>",
     "<span class=\"bad\">313.7</span>",
     "<span class=\"bad\">78.7</span>"
    ],
    [
     "품종 중앙값으로 채움 <code>by_class</code>",
     "<b>398.9</b>",
     "<b>84.8</b>"
    ]
   ],
   "notes": [
    "이 표는 흠을 내기 전 원본이 있어서 만들 수 있었어요. 빈 칸의 실제 값 평균은 407.9인데, 전체 평균으로 채우면 모두 313.7가 들어가요. 빈 칸이 큰 콩에 몰려 있는데 작은 콩까지 섞인 평균을 넣었기 때문이에요.",
    "한 값으로 채우면 퍼짐도 줄어요. 표준편차가 85.8에서 78.7로 작아졌어요. 품종 중앙값으로 채우면 84.8로 원본에 더 가까워요.",
    "<code>Area</code>의 빈 칸 5개는 <code>EquivDiameter</code>에서 계산해 채웠고, 원본 값과 5개 모두 같아요. 정의로 이어진 열이 있으면 추정하지 않고 계산해요."
   ]
  },
  "s5": {
   "title": "⑤ 이상치 후보와 오류",
   "lines": [
    [
     "q1, q3 → 36,288, 61,426,  iqr → 25,138",
     1
    ],
    [
     "low, high → -1,418, 99,132",
     2
    ],
    [
     "len(far) → 553,  far['Class'] → {'BOMBAY': 522, 'CALI': 23, 'BARBUNYA': 5, 'DERMASON': 3}",
     3,
     "bad"
    ],
    [
     "len(far_in_class) → 123",
     4
    ],
    [
     "len(broken) → 3",
     5,
     "bad"
    ],
    [
     "len(clean) → 13,540",
     6
    ]
   ],
   "notes": [
    "가운데 절반이 들어 있는 구간과 그 폭(IQR)이에요.",
    "IQR의 1.5배만큼 바깥으로 나간 경계예요. 아래 경계가 음수라서 너무 작은 쪽으로는 후보가 없어요.",
    "전체 기준으로 멀리 떨어진 행은 553개이고, 그중 522개가 BOMBAY예요. BOMBAY는 모두 522알이라 <b>품종 전체가 이상치 후보</b>가 됐어요. BOMBAY는 원래 큰 품종이에요(면적 114,004~254,616). 잘못 잰 값이 아니에요.",
    "같은 품종끼리 경계를 따로 구하면 후보가 123개로 줄어요. 품종마다 크기가 달라서, 전체 기준은 품종 차이를 이상치로 봤던 거예요.",
    "면적이 볼록 면적보다 큰 행이 3개예요. 볼록 면적은 콩을 감싸는 가장 작은 볼록 도형의 면적이라 면적보다 작을 수 없어요. 이건 후보가 아니라 <b>오류</b>예요. 면적이 3,366,800~3,981,000으로, 같은 행 볼록 면적의 100배쯤이에요.",
    "오류 3행만 지웠어요. 이상치 후보는 지우지 않았어요. 받은 13,611행에서 중복 68행과 오류 3행을 빼서 13,540행이에요."
   ]
  },
  "s5rows": {
   "title": "⑤ 오류로 판정된 세 행",
   "cols": [
    "행",
    "Area",
    "ConvexArea",
    "EquivDiameter",
    "Class"
   ],
   "rows": [
    [
     12280,
     "3,366,800",
     "34,064",
     "207.0",
     "DERMASON"
    ],
    [
     12491,
     "3,458,800",
     "34,938",
     "209.9",
     "DERMASON"
    ],
    [
     13413,
     "3,981,000",
     "40,176",
     "225.1",
     "DERMASON"
    ]
   ],
   "notes": [
    "<code>EquivDiameter</code>로 계산한 면적은 33,668~39,810이에요. <code>Area</code>만 100배 커졌어요. 숫자를 옮겨 적다 0이 둘 붙은 것처럼요."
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
     "② 자료형",
     "<code>Area</code> 글자 → 숫자, <code>'-'</code> 5칸은 빈 값, 품종 이름 35개 → 7개"
    ],
    [
     "③ 중복",
     "똑같은 행 68쌍(모두 HOROZ)에서 사본 68행 지움"
    ],
    [
     "④ 빈 값",
     "긴 축 길이 893칸은 품종 중앙값으로, 면적 5칸은 지름에서 계산해 채움"
    ],
    [
     "⑤ 이상치",
     "전체 기준 후보 553행(BOMBAY 522행) → 품종 안 기준 123행은 남겨 둠, 오류 3행만 지움"
    ],
    [
     "남은 표",
     "13,611행 → <b>13,540행</b>"
    ]
   ],
   "notes": []
  }
 },
 "flow": [
  [
   1,
   "살펴보기",
   "shape, dtypes, isna",
   "Area가 글자"
  ],
  [
   2,
   "자료형",
   "to_numeric, strip",
   "'-'는 NaN"
  ],
  [
   3,
   "중복",
   "duplicated",
   "68쌍"
  ],
  [
   4,
   "빈 값",
   "groupby, fillna",
   "품종 중앙값"
  ],
  [
   5,
   "이상치",
   "IQR, 규칙",
   "후보와 오류"
  ]
 ],
 "env": "Python 3.13.16, pandas 2.2.3"
};
