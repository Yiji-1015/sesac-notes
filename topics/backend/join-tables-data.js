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
   "t": "# ① 쪽마다 받은 응답 잇기",
   "s": 1
  },
  {
   "t": "pages = []",
   "s": 1
  },
  {
   "t": "for f in sorted((HERE / \"data\" / \"usgs_pages\").glob(\"*.json\")):",
   "s": 1
  },
  {
   "t": "    features = json.loads(f.read_text(encoding=\"utf-8\"))[\"features\"]",
   "s": 1
  },
  {
   "t": "    pages.append(pd.json_normalize(features))  # 쪽 하나 → 표 하나",
   "s": 1
  },
  {
   "t": "stacked = pd.concat(pages)  # 위아래로 이어 붙이기 (행 번호는 쪽마다 0부터)",
   "s": 1
  },
  {
   "t": "flat = pd.concat(pages, ignore_index=True)  # 행 번호를 0부터 새로 매기기",
   "s": 1
  },
  {
   "t": "quakes = pd.DataFrame({\"id\": flat[\"id\"],",
   "s": 1
  },
  {
   "t": "                       \"time\": pd.to_datetime(flat[\"properties.time\"], unit=\"ms\", utc=True),",
   "s": 1
  },
  {
   "t": "                       \"mag\": flat[\"properties.mag\"],",
   "s": 1
  },
  {
   "t": "                       \"magType\": flat[\"properties.magType\"],",
   "s": 1
  },
  {
   "t": "                       \"region\": flat[\"properties.place\"].str.split(\", \").str[-1].str.replace(r\" (Earthquake|region)$\", \"\", regex=True)})",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 코드 표 붙이기",
   "s": 2
  },
  {
   "t": "types = pd.read_csv(HERE / \"data\" / \"mag_types.csv\")",
   "s": 2
  },
  {
   "t": "named = quakes.merge(types, on=\"magType\", how=\"left\", validate=\"many_to_one\")  # 지진마다 규모 종류의 이름과 설명",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 결합 방식 비교",
   "s": 3
  },
  {
   "t": "sizes = {how: len(quakes.merge(types, on=\"magType\", how=how)) for how in [\"inner\", \"left\", \"right\", \"outer\"]}",
   "s": 3
  },
  {
   "t": "both = quakes.merge(types, on=\"magType\", how=\"outer\", indicator=True)  # _merge 열: 어느 쪽에서 왔나",
   "s": 3
  },
  {
   "t": "where = both[\"_merge\"].value_counts()",
   "s": 3
  },
  {
   "t": "unused = both.loc[both[\"_merge\"] == \"right_only\", \"magType\"].tolist()",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 행이 늘어나는 경우",
   "s": 4
  },
  {
   "t": "fix = pd.DataFrame([{\"magType\": \"mww\", \"name\": \"모멘트 규모 (Mw)\", \"mag_range\": \"약 5.0 이상\", \"measures\": \"설명을 고쳐 쓴 줄\"}])",
   "s": 4
  },
  {
   "t": "edited = pd.concat([types, fix], ignore_index=True)  # 고친 줄을 덧붙인 코드 표 (mww가 두 줄)",
   "s": 4
  },
  {
   "t": "grown = quakes.merge(edited, on=\"magType\", how=\"left\")",
   "s": 4
  },
  {
   "t": "try:",
   "s": 4
  },
  {
   "t": "    quakes.merge(edited, on=\"magType\", how=\"left\", validate=\"many_to_one\")",
   "s": 4
  },
  {
   "t": "    error = None",
   "s": 4
  },
  {
   "t": "except pd.errors.MergeError as e:",
   "s": 4
  },
  {
   "t": "    error = str(e)",
   "s": 4
  },
  {
   "t": "dedup = edited.drop_duplicates(subset=\"magType\", keep=\"last\")  # 같은 코드는 마지막(고친) 줄만",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 묶어서 요약",
   "s": 5
  },
  {
   "t": "by_type = (named.groupby(\"magType\").agg(quakes=(\"id\", \"count\"), min_mag=(\"mag\", \"min\"), max_mag=(\"mag\", \"max\"), name=(\"name\", \"first\"))",
   "s": 5
  },
  {
   "t": "           .sort_values(\"quakes\", ascending=False))",
   "s": 5
  },
  {
   "t": "japan = named[named[\"region\"] == \"Japan\"].copy()",
   "s": 5
  },
  {
   "t": "japan[\"day_utc\"] = japan[\"time\"].dt.date",
   "s": 5
  },
  {
   "t": "japan[\"day_local\"] = japan[\"time\"].dt.tz_convert(\"Asia/Tokyo\").dt.date  # 일본 시각 (UTC+9)으로 바꾼 날짜",
   "s": 5
  },
  {
   "t": "per_day = pd.DataFrame({\"UTC 날짜\": japan.groupby(\"day_utc\").size(), \"일본 날짜\": japan.groupby(\"day_local\").size()}).fillna(0).astype(int)",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "print(sizes, len(grown), error is not None, by_type[[\"quakes\"]].to_dict())",
   "s": 5
  }
 ],
 "names": {
  "1": "쪽마다 받은 응답 잇기",
  "2": "코드 표 붙이기",
  "3": "결합 방식 비교",
  "4": "행이 늘어나는 경우",
  "5": "묶어서 요약"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "why": {
   "title": "받은 것 두 가지",
   "cols": [
    "",
    "모양",
    "한 행",
    "예"
   ],
   "rows": [
    [
     "지진 응답 4쪽 (<code>data/usgs_pages/</code>)",
     "50 + 50 + 50 + 28 = 178건, 쪽마다 따로",
     "지진 하나",
     "<code>magType</code>=<code>mb</code>, <code>mag</code>=4.7, <code>place</code>에서 뽑은 지역=<code>Northern Mariana Islands</code>"
    ],
    [
     "규모 종류 표 (<code>mag_types.csv</code>)",
     "8줄",
     "규모 종류 하나",
     "<code>mww</code> → W-phase 모멘트 규모, 약 5.0 이상"
    ]
   ],
   "notes": [
    "지진 응답은 <a href=\"api-collection.html\">API로 수집하기</a>에서 50건씩 나눠 받은 것과 같은 응답이에요. 쪽마다 파일이 하나씩이에요.",
    "<code>magType</code>은 그 규모를 어떤 방법으로 쟀는지 알려 주는 코드예요. 응답에는 <code>mb</code>, <code>mww</code> 같은 짧은 코드만 있어서, 뜻은 USGS 문서의 표를 옮긴 코드 표에서 찾아야 해요."
   ]
  },
  "s1": {
   "title": "① 이은 결과",
   "lines": [
    [
     "[len(p) for p in pages] → [50, 50, 50, 28]",
     1
    ],
    [
     "len(stacked) → 178,  len(stacked.loc[0]) → 4",
     2,
     "bad"
    ],
    [
     "len(flat) → 178,  flat.index → 0 … 177",
     3
    ],
    [
     "quakes['id'].is_unique → True",
     4
    ],
    [
     "quakes.iloc[0] → {'time': '2024-01-01 00:37 UTC', 'mag': 4.7, 'magType': 'mb', 'region': 'Northern Mariana Islands'}",
     5
    ]
   ],
   "notes": [
    "쪽마다 표 하나씩, 네 개예요.",
    "그냥 이으면 행 번호가 쪽마다 0부터라 0번 행이 4개예요. <code>stacked.loc[0]</code>이 한 행이 아니라 표를 돌려줘요. 나중에 행 번호로 다른 표와 맞추면 엉뚱한 행끼리 붙어요.",
    "<code>ignore_index=True</code>로 이으면 행 번호를 0부터 새로 매겨요.",
    "지진 <code>id</code>가 178개 모두 달라요. 쪽끼리 겹친 지진이 없어요.",
    "필요한 열만 골라 표를 만들었어요. 이 표가 다음 단계의 왼쪽 표예요."
   ]
  },
  "s2": {
   "title": "② 붙인 결과 (named, 178행): 규모 종류마다 한 행씩",
   "cols": [
    "id",
    "mag",
    "magType",
    "name (붙은 열)",
    "mag_range (붙은 열)"
   ],
   "rows": [
    [
     "<code>us6000m0w6</code>",
     4.7,
     "<code>mb</code>",
     "<span class=\"newf\">단주기 실체파 규모</span>",
     "<span class=\"newf\">약 4.0~6.5</span>"
    ],
    [
     "<code>us6000m0xl</code>",
     7.5,
     "<code>mww</code>",
     "<span class=\"newf\">W-phase 모멘트 규모</span>",
     "<span class=\"newf\">약 5.0 이상</span>"
    ],
    [
     "<code>us6000m10e</code>",
     4.6,
     "<code>mwr</code>",
     "<span class=\"newf\">지역 모멘트 규모</span>",
     "<span class=\"newf\">약 4.0~6.5</span>"
    ],
    [
     "<code>us6000m27f</code>",
     5.5,
     "<code>mwb</code>",
     "<span class=\"newf\">실체파 모멘트 규모</span>",
     "<span class=\"newf\">약 5.5~7.0</span>"
    ]
   ],
   "notes": [
    "왼쪽 표의 행마다 <code>magType</code>이 같은 코드 표의 줄을 찾아 열을 옆에 붙였어요. 행 수는 178에서 178로 그대로예요.",
    "코드 표에는 <code>magType</code>마다 한 줄씩만 있어서, 지진 하나에 붙을 줄이 하나뿐이에요. <code>validate=\"many_to_one\"</code>이 이걸 확인했어요(④)."
   ]
  },
  "s3": {
   "title": "③ 네 가지 how로 붙인 행 수",
   "cols": [
    "how",
    "남기는 행",
    "행 수"
   ],
   "rows": [
    [
     "<code>inner</code>",
     "양쪽에 다 있는 키만",
     178
    ],
    [
     "<code>left</code>",
     "왼쪽(지진) 행은 모두",
     178
    ],
    [
     "<code>right</code>",
     "오른쪽(코드 표) 줄은 모두",
     182
    ],
    [
     "<code>outer</code>",
     "어느 한쪽에라도 있으면",
     182
    ]
   ],
   "notes": [
    "<code>indicator=True</code>로 붙이면 <code>_merge</code> 열이 어느 쪽에서 왔는지 알려 줘요: 양쪽 178행, 오른쪽에만 4행, 왼쪽에만 0행.",
    "오른쪽에만 있는 4줄은 이번 주에 쓰이지 않은 규모 종류 <code>md</code>, <code>ml</code>, <code>ms</code>, <code>mwc</code>예요. 규모 4.5 이상만 받아서, 작은 지진에 쓰는 <code>ml</code>, <code>md</code>는 없어요.",
    "지진에는 모두 맞는 줄이 있어서 <code>inner</code>와 <code>left</code>가 같아요. 왼쪽에 짝 없는 행이 있으면 둘이 달라져요."
   ]
  },
  "try_missing": {
   "title": "코드 표에서 mwb 줄을 지우고 다시 붙이면",
   "cols": [
    "how",
    "행 수",
    "이름이 빈 행"
   ],
   "rows": [
    [
     "<code>inner</code>",
     "<span class=\"bad\">177</span>",
     0
    ],
    [
     "<code>left</code>",
     178,
     "<span class=\"bad\">1</span>"
    ]
   ],
   "notes": [
    "<code>inner</code>는 짝이 없는 지진(규모 5.5, <code>mwb</code>)을 소리 없이 뺐어요. 행이 하나 줄어든 걸 알아채지 못하면 그 지진은 요약에서 사라져요.",
    "<code>left</code>는 지진을 남기고 붙일 열을 <code>NaN</code>으로 채워요. 코드 표에 빠진 코드가 있는지 찾으려면 <code>left</code>로 붙이고 빈 칸을 세요."
   ]
  },
  "s4": {
   "title": "④ 같은 키가 두 줄인 코드 표로 붙이면",
   "lines": [
    [
     "(edited['magType'] == 'mww').sum() → 2",
     1
    ],
    [
     "len(grown) → 205  (지진은 178개)",
     2,
     "bad"
    ],
    [
     "error → 'Merge keys are not unique in right dataset; not a many-to-one merge'",
     3
    ],
    [
     "len(dedup) → 8",
     4
    ]
   ],
   "notes": [
    "코드 표에 설명을 고친 <code>mww</code> 줄을 덧붙였더니 <code>mww</code>가 두 줄이 됐어요.",
    "<code>mww</code> 지진 27개가 짝을 두 개씩 찾아 두 행이 됐어요. 178 + 27 = 205행이에요. 이 표로 지진 수를 세면 205개, 평균 규모도 <code>mww</code> 쪽(큰 지진)으로 쏠려요.",
    "<code>validate=\"many_to_one\"</code>은 오른쪽 키가 한 줄씩인지 확인하고, 아니면 붙이지 않고 <code>MergeError</code>를 내요.",
    "같은 코드는 마지막(고친) 줄만 남기면 다시 한 줄씩이에요."
   ]
  },
  "s5": {
   "title": "⑤ 규모 종류별로 묶으면 (by_type)",
   "cols": [
    "magType",
    "name",
    "quakes",
    "min_mag",
    "max_mag"
   ],
   "rows": [
    [
     "<code>mb</code>",
     "단주기 실체파 규모",
     143,
     4.5,
     6.2
    ],
    [
     "<code>mww</code>",
     "W-phase 모멘트 규모",
     27,
     4.6,
     7.5
    ],
    [
     "<code>mwr</code>",
     "지역 모멘트 규모",
     7,
     4.5,
     4.7
    ],
    [
     "<code>mwb</code>",
     "실체파 모멘트 규모",
     1,
     5.5,
     5.5
    ]
   ],
   "notes": [
    "143건이 <code>mb</code>예요. 가장 큰 지진(7.5)은 <code>mww</code>로 쟀어요. <code>mb</code>는 6.5 근처에서 더 커지지 않아서, 큰 지진은 모멘트 규모로 다시 재요.",
    "<code>mwr</code>은 4.5~4.7로 모두 5.0 아래예요. 코드 표의 설명(5.0 아래에서 대표 규모)과 맞아요. 코드 표를 붙여야 이런 확인을 할 수 있어요."
   ]
  },
  "s5day": {
   "title": "⑤ 일본 지진 62건을 날짜별로 세면 (per_day)",
   "cols": [
    "날짜",
    "UTC 날짜로 세면",
    "일본 날짜로 세면"
   ],
   "rows": [
    [
     "01-01",
     35,
     31
    ],
    [
     "01-02",
     5,
     8
    ],
    [
     "01-03",
     6,
     5
    ],
    [
     "01-04",
     7,
     8
    ],
    [
     "01-05",
     4,
     2
    ],
    [
     "01-06",
     2,
     5
    ],
    [
     "01-07",
     3,
     3
    ]
   ],
   "notes": [
    "같은 지진인데 날짜를 어느 시각으로 정하느냐에 따라 하루 건수가 달라요. 1월 1일이 UTC로는 35건, 일본 시각으로는 31건이에요. 일본 시각 1월 2일 0시~9시는 UTC로 아직 1월 1일이에요.",
    "합은 둘 다 62건이에요. 어느 쪽이 맞는 게 아니라, 무엇을 알고 싶은지에 따라 골라요. 현지 사람에게 '그날 몇 번 흔들렸나'는 일본 날짜예요."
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
     "① 잇기",
     "4쪽 → 178행, <code>id</code> 겹침 없음"
    ],
    [
     "② 붙이기",
     "178행 그대로, 규모 종류 이름과 범위 붙음"
    ],
    [
     "③ 방식",
     "inner 178, left 178, right 182, outer 182"
    ],
    [
     "④ 행 증가",
     "같은 키 두 줄이면 205행, <code>validate</code>가 막음"
    ],
    [
     "⑤ 요약",
     "mb 143건, mww 27건, mwr 7건, mwb 1건"
    ]
   ],
   "notes": []
  }
 },
 "flow": [
  [
   1,
   "잇기",
   "concat",
   "ignore_index"
  ],
  [
   2,
   "붙이기",
   "merge",
   "how=\"left\""
  ],
  [
   3,
   "방식 비교",
   "inner, left, outer",
   "indicator"
  ],
  [
   4,
   "행 증가",
   "같은 키 두 줄",
   "validate"
  ],
  [
   5,
   "요약",
   "groupby, agg",
   "날짜는 어느 시각?"
  ]
 ],
 "env": "Python 3.13.16, pandas 2.2.3"
};
