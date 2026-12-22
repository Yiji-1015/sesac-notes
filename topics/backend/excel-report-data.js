window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import openpyxl",
   "s": 2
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
   "t": "PATH = HERE / \"data\" / \"quake_summary.xlsx\"",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 그냥 읽어 보기",
   "s": 1
  },
  {
   "t": "naive = pd.read_excel(PATH)",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 병합된 칸 찾기",
   "s": 2
  },
  {
   "t": "ws = openpyxl.load_workbook(PATH, data_only=True)[\"요약\"]  # data_only: 수식 대신 저장된 계산 결과 (⑤)",
   "s": 2
  },
  {
   "t": "size = (ws.max_row, ws.max_column)",
   "s": 2
  },
  {
   "t": "merged = [str(area) for area in ws.merged_cells.ranges]",
   "s": 2
  },
  {
   "t": "group = [ws[f\"A{r}\"].value for r in range(6, 10)]  # 화면에는 모두 '서태평양'으로 보이는 네 줄",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 병합된 칸 채우기",
   "s": 3
  },
  {
   "t": "grid = [[cell.value for cell in row] for row in ws.iter_rows()]  # 시트 전체를 목록의 목록으로",
   "s": 3
  },
  {
   "t": "for area in ws.merged_cells.ranges:",
   "s": 3
  },
  {
   "t": "    left, top, right, bottom = area.bounds  # 1부터 세는 열과 행 번호",
   "s": 3
  },
  {
   "t": "    for r in range(top, bottom + 1):",
   "s": 3
  },
  {
   "t": "        for c in range(left, right + 1):",
   "s": 3
  },
  {
   "t": "            grid[r - 1][c - 1] = grid[top - 1][left - 1]  # 왼쪽 위 칸의 값을 영역 전체에",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 표만 잘라 한 줄 제목으로",
   "s": 4
  },
  {
   "t": "top = next(i for i, row in enumerate(grid) if row[0] == \"권역\")  # 제목 첫 줄",
   "s": 4
  },
  {
   "t": "end = next(i for i, row in enumerate(grid) if row[0] == \"합계\")  # 합계 줄 바로 앞까지가 자료",
   "s": 4
  },
  {
   "t": "names = [a if a == b else f\"{a} {b}\" for a, b in zip(grid[top], grid[top + 1])]  # 위아래 제목을 합쳐요",
   "s": 4
  },
  {
   "t": "table = pd.DataFrame(grid[top + 2:end], columns=names)",
   "s": 4
  },
  {
   "t": "tidy = table.drop(columns=\"합계\").melt(id_vars=[\"권역\", \"나라\"], var_name=\"규모\", value_name=\"건수\")",
   "s": 4
  },
  {
   "t": "tidy[\"규모\"] = tidy[\"규모\"].str.replace(\"규모별 건수 \", \"\")",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 수식과 저장된 값",
   "s": 5
  },
  {
   "t": "book = openpyxl.load_workbook(PATH)  # 이번에는 수식 그대로",
   "s": 5
  },
  {
   "t": "formula = book[\"요약\"][\"F6\"].value",
   "s": 5
  },
  {
   "t": "cached = ws[\"F6\"].value",
   "s": 5
  },
  {
   "t": "book[\"요약\"][\"C6\"] = 100  # 일본의 4.5~4.9 건수를 고쳐서",
   "s": 5
  },
  {
   "t": "(HERE / \"out\").mkdir(exist_ok=True)",
   "s": 5
  },
  {
   "t": "book.save(HERE / \"out\" / \"edited.xlsx\")  # 다른 파일로 저장",
   "s": 5
  },
  {
   "t": "edited = openpyxl.load_workbook(HERE / \"out\" / \"edited.xlsx\", data_only=True)[\"요약\"]",
   "s": 5
  },
  {
   "t": "after = edited[\"F6\"].value  # 다시 읽은 합계",
   "s": 5
  },
  {
   "t": "counted = table.drop(columns=[\"권역\", \"나라\", \"합계\"]).sum(axis=1)  # 합계는 직접 더해요",
   "s": 5
  },
  {
   "t": "total = [ws.cell(end + 1, c).value for c in range(3, 7)]  # 보고서 맨 아래 합계 줄",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "print(formula, cached, after, total, (counted == table[\"합계\"]).all())",
   "s": 5
  }
 ],
 "names": {
  "1": "그냥 읽어 보기",
  "2": "병합된 칸 찾기",
  "3": "병합된 칸 채우기",
  "4": "표만 잘라 한 줄 제목으로",
  "5": "수식과 저장된 값"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "s1": {
   "title": "① pd.read_excel(PATH)의 앞 7행",
   "cols": [
    "주간 지진 요약 (2024년 1월 첫 주, 규모 4.5 이상)",
    "Unnamed: 1",
    "Unnamed: 2",
    "Unnamed: 3",
    "Unnamed: 4",
    "Unnamed: 5"
   ],
   "rows": [
    [
     "자료: USGS",
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>"
    ],
    [
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>"
    ],
    [
     "권역",
     "나라",
     "규모별 건수",
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>",
     "합계"
    ],
    [
     "<span class=\"bad\">NaN</span>",
     "<span class=\"bad\">NaN</span>",
     "4.5~4.9",
     "5.0~5.9",
     "6.0 이상",
     "<span class=\"bad\">NaN</span>"
    ],
    [
     "서태평양",
     "Japan",
     "47",
     "13",
     "2",
     "62"
    ],
    [
     "<span class=\"bad\">NaN</span>",
     "Indonesia",
     "12",
     "1",
     "0",
     "13"
    ],
    [
     "<span class=\"bad\">NaN</span>",
     "Philippines",
     "5",
     "2",
     "0",
     "7"
    ]
   ],
   "notes": [
    "보고서 제목이 첫 열의 이름이 되고, 나머지 열은 <code>Unnamed</code>예요. 진짜 제목 줄(권역, 나라, …)은 자료처럼 세 번째 행에 들어갔어요.",
    "Japan 행에만 '서태평양'이 있고 그 아래는 <code>NaN</code>이에요. 이대로 권역별로 묶으면 Indonesia가 빠져요."
   ]
  },
  "s2": {
   "title": "② 병합된 칸",
   "lines": [
    [
     "시트 크기 → 21행 6열",
     1
    ],
    [
     "merged → ['A10:A13', 'A14:A16', 'A17:B17', 'A1:F1', 'A4:A5', 'A6:A9', 'B4:B5', 'C4:E4', 'F4:F5']",
     2
    ],
    [
     "A6부터 A9까지의 값 → ['서태평양', None, None, None]",
     3,
     "bad"
    ]
   ],
   "notes": [
    "제목, 빈 줄, 아래의 작은 표까지 모두 합친 크기예요.",
    "병합된 영역이 9곳이에요. <code>A6:A9</code>가 화면의 '서태평양' 칸이에요.",
    "값은 <b>왼쪽 위 칸(A6)에만</b> 있어요. 나머지 <code>None</code>은 값이 빠진 게 아니라 병합 때문에 빈 거예요."
   ]
  },
  "s3": {
   "title": "③ 채운 뒤의 4~8행 (grid)",
   "cols": [
    "행",
    "A",
    "B",
    "C",
    "D",
    "E",
    "F"
   ],
   "rows": [
    [
     4,
     "권역",
     "나라",
     "규모별 건수",
     "<span class=\"newf\">규모별 건수</span>",
     "<span class=\"newf\">규모별 건수</span>",
     "합계"
    ],
    [
     5,
     "<span class=\"newf\">권역</span>",
     "<span class=\"newf\">나라</span>",
     "4.5~4.9",
     "5.0~5.9",
     "6.0 이상",
     "<span class=\"newf\">합계</span>"
    ],
    [
     6,
     "서태평양",
     "Japan",
     "47",
     "13",
     "2",
     "62"
    ],
    [
     7,
     "<span class=\"newf\">서태평양</span>",
     "Indonesia",
     "12",
     "1",
     "0",
     "13"
    ],
    [
     8,
     "<span class=\"newf\">서태평양</span>",
     "Philippines",
     "5",
     "2",
     "0",
     "7"
    ]
   ],
   "notes": [
    "초록색이 새로 채운 칸이에요. 세로로 병합된 권역뿐 아니라 가로로 병합된 '규모별 건수'도 세 칸에 다 들어갔어요."
   ]
  },
  "s4a": {
   "title": "④ 잘라 낸 표 (table, 11행 중 앞 5행)",
   "cols": [
    "권역",
    "나라",
    "규모별 건수 4.5~4.9",
    "규모별 건수 5.0~5.9",
    "규모별 건수 6.0 이상",
    "합계"
   ],
   "rows": [
    [
     "서태평양",
     "Japan",
     "47",
     "13",
     "2",
     "62"
    ],
    [
     "서태평양",
     "Indonesia",
     "12",
     "1",
     "0",
     "13"
    ],
    [
     "서태평양",
     "Philippines",
     "5",
     "2",
     "0",
     "7"
    ],
    [
     "서태평양",
     "Northern Mariana Islands",
     "6",
     "1",
     "0",
     "7"
    ],
    [
     "남태평양",
     "Vanuatu",
     "6",
     "0",
     "0",
     "6"
    ]
   ],
   "notes": [
    "위아래 제목이 '규모별 건수 4.5~4.9'처럼 한 줄이 됐어요. 위아래가 같은 '권역', '나라', '합계'는 한 번만 써요."
   ]
  },
  "s4b": {
   "title": "④ 한 행에 값 하나 (tidy, 33행 중 Japan)",
   "cols": [
    "권역",
    "나라",
    "규모",
    "건수"
   ],
   "rows": [
    [
     "서태평양",
     "Japan",
     "4.5~4.9",
     "47"
    ],
    [
     "서태평양",
     "Japan",
     "5.0~5.9",
     "13"
    ],
    [
     "서태평양",
     "Japan",
     "6.0 이상",
     "2"
    ]
   ],
   "notes": [
    "나라 11곳 × 규모 구간 3개 = 33행이에요. 건수를 모두 더하면 118으로, 보고서 맨 아래 합계 118과 같아요. 빠지거나 두 번 센 행이 없어요."
   ]
  },
  "try_total": {
   "title": "합계 줄까지 자료로 읽고 더하면",
   "lines": [
    [
     "118 + 118 = 236",
     1,
     "bad"
    ]
   ],
   "notes": [
    "딱 두 배예요. 합계 줄은 위의 행을 더한 값이라 자료에 섞이면 모두 두 번 세어져요. 병합된 칸을 채우면 합계 줄에도 이름과 값이 다 있어서 보통 행과 구별이 안 돼요."
   ]
  },
  "s5": {
   "title": "⑤ 같은 칸 F6 (Japan 합계)을 세 번 읽으면",
   "lines": [
    [
     "load_workbook(PATH)                            → '=SUM(C6:E6)'",
     1
    ],
    [
     "load_workbook(PATH, data_only=True)             → 62",
     2
    ],
    [
     "C6을 고쳐 저장한 파일을 data_only=True로 읽으면 → None",
     3,
     "bad"
    ]
   ],
   "notes": [
    "칸에 적힌 수식이에요.",
    "마지막으로 계산했을 때 파일에 함께 저장된 결과예요. openpyxl이 계산한 게 아니에요.",
    "openpyxl로 저장하면 수식만 남고 저장된 결과는 사라져요. Excel에서 열어 다시 저장하기 전까지는 <code>None</code>이에요."
   ]
  },
  "final": {
   "title": "모든 단계를 실행한 뒤",
   "cols": [
    "전",
    "후"
   ],
   "rows": [
    [
     "시트 21행 6열, 병합 9곳, 표 2개",
     "33행 4열 표 하나 (권역, 나라, 규모, 건수)"
    ]
   ],
   "notes": []
  }
 },
 "flow": [
  [
   1,
   "그냥 읽기",
   "read_excel",
   "Unnamed, NaN"
  ],
  [
   2,
   "병합 찾기",
   "merged_cells",
   "왼쪽 위에만 값"
  ],
  [
   3,
   "병합 채우기",
   "영역 전체에",
   "세로와 가로"
  ],
  [
   4,
   "표 자르기",
   "두 줄 제목 → 한 줄",
   "합계 줄 빼기"
  ],
  [
   5,
   "수식",
   "data_only",
   "저장된 값"
  ]
 ],
 "env": "Python 3.13.16, openpyxl 3.1.5, pandas 3.0.6"
};
