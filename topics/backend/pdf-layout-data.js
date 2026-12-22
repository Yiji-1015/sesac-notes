window.PAGE = {
 "code": [
  {
   "t": "from collections import Counter",
   "s": 3
  },
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import pandas as pd",
   "s": 5
  },
  {
   "t": "import pymupdf",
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
   "t": "# ① 단어마다 좌표 받기",
   "s": 1
  },
  {
   "t": "doc = pymupdf.open(HERE / \"data\" / \"quake_report.pdf\")",
   "s": 1
  },
  {
   "t": "size = doc[0].rect  # 쪽의 크기 (point)",
   "s": 1
  },
  {
   "t": "words = doc[0].get_text(\"words\")  # (x0, y0, x1, y1, 글자, …) 목록",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② 저장된 순서와 위에서 아래 순서",
   "s": 2
  },
  {
   "t": "stored = [page.get_text() for page in doc]  # 파일에 저장된 순서 그대로",
   "s": 2
  },
  {
   "t": "top_down = [page.get_text(sort=True) for page in doc]  # 위에서 아래, 같은 높이는 왼쪽부터",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ 머리말과 꼬리말 빼기",
   "s": 3
  },
  {
   "t": "blocks = [[b for b in page.get_text(\"blocks\") if b[6] == 0] for page in doc]  # 쪽마다 글 덩어리 (b[6]이 0이면 글)",
   "s": 3
  },
  {
   "t": "def spot(b):",
   "s": 3
  },
  {
   "t": "    return round(b[1]), \"\".join(\"#\" if ch.isdigit() else ch for ch in b[4].strip())  # 높이와 글. 숫자는 #으로",
   "s": 3
  },
  {
   "t": "seen = Counter(spot(b) for page in blocks for b in page)",
   "s": 3
  },
  {
   "t": "repeated = {k for k, n in seen.items() if n == len(doc)}  # 모든 쪽의 같은 높이에 있는 같은 글",
   "s": 3
  },
  {
   "t": "body = [[b for b in page if spot(b) not in repeated] for page in blocks]",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ 단을 나눠 읽기",
   "s": 4
  },
  {
   "t": "def reading_order(page_blocks, middle):",
   "s": 4
  },
  {
   "t": "    def key(b):",
   "s": 4
  },
  {
   "t": "        x0, y0, x1 = b[:3]",
   "s": 4
  },
  {
   "t": "        side = 0 if x0 < middle < x1 else (1 if x1 <= middle else 2)  # 0 가운데를 걸침, 1 왼쪽 단, 2 오른쪽 단",
   "s": 4
  },
  {
   "t": "        return side, y0",
   "s": 4
  },
  {
   "t": "    return sorted(page_blocks, key=key)",
   "s": 4
  },
  {
   "t": "ordered = [reading_order(page, size.width / 2) for page in body[:2]]",
   "s": 4
  },
  {
   "t": "text = \"\\n\".join(b[4].strip() for page in ordered for b in page)",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ 표를 행과 열로",
   "s": 5
  },
  {
   "t": "auto = doc[2].find_tables().tables[0].extract()  # PyMuPDF가 알아서 찾은 표",
   "s": 5
  },
  {
   "t": "by_height = {}",
   "s": 5
  },
  {
   "t": "for x0, y0, x1, y1, word, *_ in doc[2].get_text(\"words\"):",
   "s": 5
  },
  {
   "t": "    by_height.setdefault(round(y0), []).append((x0, word))  # 높이가 같은 단어끼리 한 행",
   "s": 5
  },
  {
   "t": "rows = [sorted(by_height[y]) for y in sorted(by_height)]",
   "s": 5
  },
  {
   "t": "start = next(i for i, row in enumerate(rows) if row[0][1] == \"시각(UTC)\")  # 제목 행",
   "s": 5
  },
  {
   "t": "edges = [x0 for x0, word in rows[start]]  # 제목이 시작하는 자리 = 열이 시작하는 자리",
   "s": 5
  },
  {
   "t": "table = []",
   "s": 5
  },
  {
   "t": "for row in rows[start + 1:-1]:  # 마지막 행은 쪽 번호",
   "s": 5
  },
  {
   "t": "    cells = [\"\"] * len(edges)",
   "s": 5
  },
  {
   "t": "    for x0, word in row:",
   "s": 5
  },
  {
   "t": "        col = sum(x0 >= edge - 1 for edge in edges) - 1  # 자기보다 왼쪽에서 시작한 열 가운데 마지막",
   "s": 5
  },
  {
   "t": "        cells[col] = (cells[col] + \" \" + word).strip()",
   "s": 5
  },
  {
   "t": "    table.append(cells)",
   "s": 5
  },
  {
   "t": "df = pd.DataFrame(table, columns=[word for x0, word in rows[start]])",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "print(auto[1], df.shape)",
   "s": 5
  },
  {
   "t": "print(df)",
   "s": 5
  }
 ],
 "names": {
  "1": "단어마다 좌표 받기",
  "2": "저장된 순서와 위에서 아래 순서",
  "3": "머리말과 꼬리말 빼기",
  "4": "단을 나눠 읽기",
  "5": "표를 행과 열로"
 },
 "range": [
  1,
  5
 ],
 "outs": {
  "why": {
   "title": "quake_report.pdf 세 쪽 (글이 있는 위쪽만)",
   "images": [
    [
     "img/pdf_layout/page1.png",
     "1쪽: 큰 제목 아래 두 단. 소제목 1, 2가 왼쪽, 3, 4가 오른쪽"
    ],
    [
     "img/pdf_layout/page2.png",
     "2쪽: 두 단. 5, 6이 왼쪽, 7, 8이 오른쪽"
    ],
    [
     "img/pdf_layout/page3.png",
     "3쪽: 선을 긋지 않은 표. 신고 칸이 빈 행도 있어요"
    ]
   ],
   "notes": []
  },
  "why_mixed": {
   "title": "1쪽을 위에서 아래로 읽으면 (두 줄만)",
   "lines": [
    [
     "규모 4.5 이상 지진은 모두   35%이다. 대부분 큰 지진 뒤에",
     1,
     "bad"
    ],
    [
     "178건이었다. 그중 규모 6 이상은   이어진 여진이다.",
     2,
     "bad"
    ]
   ],
   "notes": [
    "왼쪽 단의 '규모 4.5 이상 지진은 모두'에 오른쪽 단의 '35%이다'가 이어 붙었어요. 원래 다음 말은 '178건이었다'예요.",
    "이 줄도 앞은 1번 글, 뒤는 3번 글이에요. 이대로 검색이나 LLM에 넘기면 '모두 35%'처럼 없는 사실로 읽힐 수 있어요."
   ]
  },
  "s1": {
   "title": "① 단어 하나 (words에서 꺼낸 것)",
   "lines": [
    [
     "doc[0].rect → 가로 595, 세로 842",
     1
    ],
    [
     "len(words) → 86",
     2
    ],
    [
     "x0=50, y0=183, x1=138, y1=196, 글자='178건이었다.'",
     3
    ]
   ],
   "notes": [
    "쪽의 크기예요. 단위는 <b>point</b>(1인치의 72분의 1)이고, 595 x 842는 A4예요.",
    "띄어쓰기로 나눈 단어마다 기록이 하나씩 있어요.",
    "왼쪽 위 모서리 (x0, y0)와 오른쪽 아래 모서리 (x1, y1)예요. 왼쪽 끝에서 50, 위에서 183만큼 떨어진 곳에서 시작하는 단어예요."
   ]
  },
  "s2": {
   "title": "② 소제목 번호가 나온 순서",
   "cols": [
    "읽는 방법",
    "1쪽 (맞는 순서 1, 2, 3, 4)",
    "2쪽 (맞는 순서 5, 6, 7, 8)"
   ],
   "rows": [
    [
     "저장된 순서 <code>get_text()</code>",
     "1, 2, 3, 4",
     "<span class=\"bad\">7, 8, 5, 6</span>"
    ],
    [
     "위에서 아래 <code>get_text(sort=True)</code>",
     "<span class=\"bad\">1, 3, 2, 4</span>",
     "<span class=\"bad\">5, 7, 6, 8</span>"
    ]
   ],
   "notes": [
    "저장된 순서는 1쪽에서 맞았지만 2쪽에서는 오른쪽 단이 먼저 나왔어요. 두 쪽은 화면에서 같은 모양인데, 파일에 글을 넣은 순서가 달라요.",
    "위에서 아래로 읽으면 두 쪽 모두 왼쪽과 오른쪽이 한 줄씩 섞여요."
   ]
  },
  "s3": {
   "title": "③ 되풀이되는 덩어리",
   "lines": [
    [
     "높이 31: '주간 지진 보고서 ####년 #월 첫 주'",
     1
    ],
    [
     "높이 806: '# / #'",
     2
    ],
    [
     "쪽마다 덩어리 수: [21, 18, 16] → [19, 16, 14]",
     3
    ]
   ],
   "notes": [
    "머리말이에요. 숫자를 <code>#</code>으로 바꿔 비교해서 이렇게 보여요.",
    "쪽 번호예요. <code>1 / 3</code>과 <code>2 / 3</code>은 글자가 다르지만, 숫자를 바꾸면 모든 쪽에서 같아져요.",
    "쪽마다 두 덩어리씩 빠졌어요. 원본 PDF는 그대로이고, 뽑은 글에서만 뺐어요."
   ]
  },
  "s4img": {
   "title": "④ 1쪽에서 읽는 순서",
   "images": [
    [
     "img/pdf_layout/order1.png",
     "네모가 덩어리, 숫자가 읽는 순서예요. 이 PDF에서는 한 줄이 덩어리 하나예요"
    ]
   ],
   "notes": []
  },
  "s4": {
   "title": "④ 두 쪽을 이은 글 (text)",
   "lines": [
    [
     "소제목 순서 → [1, 2, 3, 4, 5, 6, 7, 8]",
     1
    ],
    "…",
    "규모 4.5 이상 지진은 모두",
    "178건이었다. 그중 규모 6 이상은",
    "2건이다.",
    "…"
   ],
   "notes": [
    "저장된 순서와 상관없이 두 쪽 모두 1부터 8까지 차례대로예요. 아래 줄도 '규모 4.5 이상 지진은 모두' 다음에 '178건이었다'가 와요."
   ]
  },
  "s5auto": {
   "title": "⑤ find_tables()가 찾은 표의 첫 행",
   "lines": [
    [
     "['시각(UTC)', '규모', '깊이(km)', '신고', '위치']",
     1
    ],
    [
     "['01 -0107:06', '58\\n.', '10', '1', '42kmNEofAnamizu Japan\\n,']",
     2,
     "bad"
    ]
   ],
   "notes": [
    "행과 열은 맞혔어요. 제목 1행과 자료 12행, 5열이에요.",
    "칸 안의 글자가 깨졌어요. 규모 5.8이 <code>&#x27;58\\n.&#x27;</code>이 됐고, 이렇게 달라진 규모 칸이 12개 중 12개예요. 점을 지우고 숫자로 바꾸면 규모 58이 돼요."
   ]
  },
  "s5": {
   "title": "⑤ 좌표로 만든 표 (df의 앞 5행)",
   "cols": [
    "시각(UTC)",
    "규모",
    "깊이(km)",
    "신고",
    "위치"
   ],
   "rows": [
    [
     "01-01 07:06",
     "5.8",
     "10",
     "1",
     "42 km NE of Anamizu, Japan"
    ],
    [
     "01-01 07:10",
     "7.5",
     "10",
     "427",
     "2024 Noto Peninsula, Japan Earthquake"
    ],
    [
     "01-01 07:18",
     "6.2",
     "10",
     "9",
     "8 km SW of Anamizu, Japan"
    ],
    [
     "01-01 07:56",
     "5.6",
     "10",
     "<span class=\"newf\">(빈 칸)</span>",
     "7 km N of Anamizu, Japan"
    ],
    [
     "01-01 09:03",
     "5.5",
     "10",
     "1",
     "56 km NE of Anamizu, Japan"
    ]
   ],
   "notes": [
    "글자가 원본 그대로이고, 신고가 없는 행은 신고 칸이 비어 있어요. 위치처럼 띄어쓰기가 있는 칸도 한 칸에 모였어요."
   ]
  },
  "try_split": {
   "title": "get_text()로 뽑은 글에서 4번째 지진",
   "lines": [
    [
     "['01-01 07:56', '5.6', '10', '7 km N of Anamizu, Japan']",
     1,
     "bad"
    ]
   ],
   "notes": [
    "값이 네 개뿐이에요. 신고 칸이 비었다는 표시가 없어서, 다섯 개씩 끊으면 위치가 신고 칸으로 밀리고 그 뒤 행도 모두 어긋나요. 좌표에는 신고 자리에 아무 단어도 없다는 게 남아 있어요."
   ]
  },
  "final": {
   "title": "모든 단계를 실행한 뒤",
   "cols": [
    "무엇",
    "결과"
   ],
   "rows": [
    [
     "글 (1, 2쪽)",
     "소제목 1부터 8까지 순서대로"
    ],
    [
     "뺀 것",
     "머리말과 쪽 번호, 쪽마다 2개"
    ],
    [
     "표 (3쪽)",
     "12행 5열, 빈 칸 8개를 제자리에"
    ]
   ],
   "notes": []
  }
 },
 "flow": [
  [
   1,
   "좌표 받기",
   "words",
   "글자와 위치"
  ],
  [
   2,
   "두 순서 비교",
   "저장 순서, 위에서 아래",
   "둘 다 틀릴 수 있음"
  ],
  [
   3,
   "머리말 빼기",
   "되풀이되는 글",
   "높이와 글"
  ],
  [
   4,
   "단 나누기",
   "왼쪽 다음 오른쪽",
   "가운데 선"
  ],
  [
   5,
   "표 되살리기",
   "같은 높이 = 행",
   "제목 자리 = 열"
  ]
 ],
 "env": "Python 3.13.16, PyMuPDF 2.0, pandas 3.0.6"
};
