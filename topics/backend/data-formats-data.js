window.PAGE = {
 "code": [
  {
   "t": "from pathlib import Path",
   "s": 1
  },
  {
   "t": "import json",
   "s": 3
  },
  {
   "t": "import xml.etree.ElementTree as ET",
   "s": 4
  },
  {
   "t": "import numpy as np",
   "s": 6
  },
  {
   "t": "import pandas as pd",
   "s": 2
  },
  {
   "t": "from PIL import Image",
   "s": 6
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
   "t": "catalog = []",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ① 첫 바이트로 형식 확인하기",
   "s": 1
  },
  {
   "t": "MAGIC = {b\"\\x89PNG\": \"PNG\", b\"\\xff\\xd8\\xff\": \"JPEG\", b\"PK\\x03\\x04\": \"ZIP (xlsx, docx도 여기)\", b\"%PDF\": \"PDF\"}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "def sniff(path):",
   "s": 1
  },
  {
   "t": "    head = path.read_bytes()[:8]",
   "s": 1
  },
  {
   "t": "    for sig, name in MAGIC.items():",
   "s": 1
  },
  {
   "t": "        if head.startswith(sig):",
   "s": 1
  },
  {
   "t": "            return name, head",
   "s": 1
  },
  {
   "t": "    if all(b >= 0x20 or b in b\"\\t\\r\\n\" for b in head):  # 제어 문자가 없으면 글자 파일",
   "s": 1
  },
  {
   "t": "        return \"글자 (텍스트)\", head",
   "s": 1
  },
  {
   "t": "    return \"바이너리 (설명서 필요)\", head",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "sniffed = {p.name: sniff(p) for p in sorted(DATA.iterdir())}",
   "s": 1
  },
  {
   "t": "",
   "s": 1
  },
  {
   "t": "# ② CSV를 표로 읽기",
   "s": 2
  },
  {
   "t": "plain = pd.read_csv(DATA / \"loans.csv\")  # 아무 설정 없이 읽으면",
   "s": 2
  },
  {
   "t": "loans = pd.read_csv(DATA / \"loans.csv\", dtype={\"member_id\": str, \"isbn\": str},",
   "s": 2
  },
  {
   "t": "                    parse_dates=[\"borrowed_at\", \"returned_at\"])",
   "s": 2
  },
  {
   "t": "catalog.append({\"file\": \"loans.csv\", \"format\": \"CSV (정형)\", \"reader\": \"pandas.read_csv\",",
   "s": 2
  },
  {
   "t": "                \"shape\": list(loans.shape), \"missing\": int(loans.isna().sum().sum())})",
   "s": 2
  },
  {
   "t": "",
   "s": 2
  },
  {
   "t": "# ③ JSON: 중첩된 구조와 빠진 키",
   "s": 3
  },
  {
   "t": "doc = json.loads((DATA / \"loans.json\").read_text(encoding=\"utf-8\"))",
   "s": 3
  },
  {
   "t": "first_title = doc[\"loans\"][0][\"book\"][\"title\"]  # 바깥 → 안쪽으로 접근 경로를 따라가기",
   "s": 3
  },
  {
   "t": "isbns = [item[\"book\"].get(\"isbn\") for item in doc[\"loans\"]]  # 키가 없으면 None",
   "s": 3
  },
  {
   "t": "flat = pd.json_normalize(doc[\"loans\"])  # 중첩을 \"book.title\" 같은 열로 펼치기",
   "s": 3
  },
  {
   "t": "catalog.append({\"file\": \"loans.json\", \"format\": \"JSON (반정형)\", \"reader\": \"json.loads\",",
   "s": 3
  },
  {
   "t": "                \"shape\": list(flat.shape), \"missing\": int(flat.isna().sum().sum())})",
   "s": 3
  },
  {
   "t": "",
   "s": 3
  },
  {
   "t": "# ④ XML: 태그, 속성, 글자",
   "s": 4
  },
  {
   "t": "root = ET.parse(DATA / \"loans.xml\").getroot()",
   "s": 4
  },
  {
   "t": "xml_rows = []",
   "s": 4
  },
  {
   "t": "for loan in root.findall(\"loan\"):",
   "s": 4
  },
  {
   "t": "    xml_rows.append({",
   "s": 4
  },
  {
   "t": "        \"loan_id\": loan.get(\"id\"),  # 속성",
   "s": 4
  },
  {
   "t": "        \"member_id\": loan.get(\"member\"),",
   "s": 4
  },
  {
   "t": "        \"title\": loan.findtext(\"book\"),  # 태그 안 글자",
   "s": 4
  },
  {
   "t": "        \"isbn\": loan.find(\"book\").get(\"isbn\"),",
   "s": 4
  },
  {
   "t": "        \"borrowed_at\": loan.findtext(\"borrowed\"),",
   "s": 4
  },
  {
   "t": "        \"returned_at\": loan.findtext(\"returned\"),  # 태그가 없으면 None",
   "s": 4
  },
  {
   "t": "        \"late_days\": loan.findtext(\"late_days\"),  # XML의 값은 모두 글자",
   "s": 4
  },
  {
   "t": "    })",
   "s": 4
  },
  {
   "t": "catalog.append({\"file\": \"loans.xml\", \"format\": \"XML (반정형)\", \"reader\": \"xml.etree.ElementTree\",",
   "s": 4
  },
  {
   "t": "                \"shape\": [len(xml_rows), len(xml_rows[0])], \"missing\": sum(v is None for r in xml_rows for v in r.values())})",
   "s": 4
  },
  {
   "t": "",
   "s": 4
  },
  {
   "t": "# ⑤ GeoJSON: 좌표 순서는 [경도, 위도]",
   "s": 5
  },
  {
   "t": "geo = json.loads((DATA / \"branches.geojson\").read_text(encoding=\"utf-8\"))",
   "s": 5
  },
  {
   "t": "points = []",
   "s": 5
  },
  {
   "t": "for f in geo[\"features\"]:",
   "s": 5
  },
  {
   "t": "    lon, lat = f[\"geometry\"][\"coordinates\"]  # 순서 주의: 경도가 먼저",
   "s": 5
  },
  {
   "t": "    assert -90 <= lat <= 90 and -180 <= lon <= 180",
   "s": 5
  },
  {
   "t": "    points.append({\"id\": f[\"id\"], \"name\": f[\"properties\"][\"name\"], \"lat\": lat, \"lon\": lon})",
   "s": 5
  },
  {
   "t": "catalog.append({\"file\": \"branches.geojson\", \"format\": \"GeoJSON (반정형, 위치)\", \"reader\": \"json.loads\",",
   "s": 5
  },
  {
   "t": "                \"shape\": [len(points), 4], \"missing\": 0})",
   "s": 5
  },
  {
   "t": "",
   "s": 5
  },
  {
   "t": "# ⑥ 이미지: PNG를 숫자 배열로",
   "s": 6
  },
  {
   "t": "image = Image.open(DATA / \"shelf.png\").convert(\"RGB\")",
   "s": 6
  },
  {
   "t": "pixels = np.asarray(image)  # [세로 y, 가로 x, 채널 RGB]",
   "s": 6
  },
  {
   "t": "red_book = pixels[20, 10]  # y=20, x=10 자리의 색",
   "s": 6
  },
  {
   "t": "catalog.append({\"file\": \"shelf.png\", \"format\": \"PNG (비정형, 이미지)\", \"reader\": \"PIL.Image.open\",",
   "s": 6
  },
  {
   "t": "                \"shape\": list(pixels.shape), \"missing\": 0})",
   "s": 6
  },
  {
   "t": "",
   "s": 6
  },
  {
   "t": "# ⑦ 신호: 바이너리 숫자와 해석 정보",
   "s": 7
  },
  {
   "t": "info = json.loads((DATA / \"door_sensor.json\").read_text(encoding=\"utf-8\"))",
   "s": 7
  },
  {
   "t": "n_ch = len(info[\"channels\"])",
   "s": 7
  },
  {
   "t": "raw = np.fromfile(DATA / \"door_sensor.bin\", dtype=\"<i2\")  # 2바이트 정수를 그대로",
   "s": 7
  },
  {
   "t": "samples = raw.size // n_ch",
   "s": 7
  },
  {
   "t": "adu = raw.reshape(samples, n_ch)  # 시점마다 채널 값이 나란히",
   "s": 7
  },
  {
   "t": "value = (adu - info[\"baseline_adu\"]) / info[\"gain_adu_per_unit\"] # 저장 값 → 물리 단위",
   "s": 7
  },
  {
   "t": "time_s = np.arange(samples) / info[\"fs_hz\"]",
   "s": 7
  },
  {
   "t": "catalog.append({\"file\": \"door_sensor.bin\", \"format\": \"바이너리 신호 (+ 해석 정보 JSON)\", \"reader\": \"numpy.fromfile\",",
   "s": 7
  },
  {
   "t": "                \"shape\": list(adu.shape), \"missing\": 0})",
   "s": 7
  },
  {
   "t": "",
   "s": 7
  },
  {
   "t": "print(pd.DataFrame(catalog).to_string(index=False))",
   "s": 7
  }
 ],
 "names": {
  "1": "첫 바이트로 형식 확인하기",
  "2": "CSV를 표로 읽기",
  "3": "JSON: 중첩된 구조와 빠진 키",
  "4": "XML: 태그, 속성, 글자",
  "5": "GeoJSON: 좌표 순서는 [경도, 위도]",
  "6": "이미지: PNG를 숫자 배열로",
  "7": "신호: 바이너리 숫자와 해석 정보"
 },
 "range": [
  1,
  7
 ],
 "outs": {
  "raw_csv": {
   "title": "loans.csv (글자 그대로)",
   "lines": [
    "loan_id,member_id,title,isbn,borrowed_at,returned_at,late_days",
    "L-0001,00123,데이터 과학 입문,9788900000017,2026-12-01,2026-12-10,0",
    "L-0002,04501,도시의 지진,9788900000024,2026-12-03,,2",
    "L-0003,00123,고양이와 픽셀,,2026-12-05,2026-12-06,0"
   ],
   "notes": [
    "첫 줄은 열 이름이고, 한 줄이 대출 한 건이에요. 값이 없는 칸은 쉼표 사이가 비어 있어요."
   ]
  },
  "raw_json": {
   "title": "loans.json (같은 기록, 앞부분)",
   "lines": [
    "{",
    "  \"library\": \"가람 도서관\",",
    "  \"exported_at\": \"2026-12-18T09:00:00+09:00\",",
    "  \"loans\": [",
    "    {",
    "      \"loan_id\": \"L-0001\",",
    "      \"member_id\": \"00123\",",
    "      \"book\": {",
    "        \"title\": \"데이터 과학 입문\",",
    "        \"isbn\": \"9788900000017\"",
    "      },",
    "      \"borrowed_at\": \"2026-12-01\",",
    "      \"returned_at\": \"2026-12-10\",",
    "      \"late_days\": 0",
    "    },",
    "    {",
    "  …"
   ],
   "notes": [
    "책 정보가 <code>book</code> 안에 한 겹 더 들어 있어요. 세 번째 기록은 ISBN이 없어서 <code>isbn</code> 키 자체가 빠져 있어요."
   ]
  },
  "raw_xml": {
   "title": "loans.xml (같은 기록, 앞부분)",
   "lines": [
    "<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
    "<loans library=\"가람 도서관\">",
    "  <loan id=\"L-0001\" member=\"00123\">",
    "    <book isbn=\"9788900000017\">데이터 과학 입문</book>",
    "    <borrowed>2026-12-01</borrowed>",
    "    <returned>2026-12-10</returned>",
    "    <late_days>0</late_days>",
    "  </loan>",
    "  <loan id=\"L-0002\" member=\"04501\">",
    "  …"
   ],
   "notes": [
    "대출 번호와 회원 번호는 태그의 <b>속성</b>(<code>id=\"…\"</code>)으로, 책 이름은 태그 <b>안의 글자</b>로 들어 있어요. 반납 전인 기록에는 <code>&lt;returned&gt;</code> 태그가 없어요."
   ]
  },
  "why": {
   "title": "loans.csv를 아무 설정 없이 읽은 첫 행",
   "cols": [
    "열",
    "파일에 적힌 글자",
    "읽힌 값",
    "자료형"
   ],
   "rows": [
    [
     "member_id",
     "<code>00123</code>",
     "<code>123</code>",
     "<code>int64</code>"
    ],
    [
     "isbn",
     "<code>9788900000017</code>",
     "<code>9788900000017.0</code>",
     "<code>float64</code>"
    ],
    [
     "borrowed_at",
     "<code>2026-12-01</code>",
     "<code>2026-12-01</code>",
     "<code>object</code>"
    ]
   ],
   "notes": [
    "회원 번호 앞의 <code>00</code>이 사라져서 <code>00123</code>과 <code>123</code>이 같은 사람이 됐어요. ISBN은 빈 칸이 하나 섞이자 실수(<code>float64</code>)가 됐고, 날짜는 그냥 글자(<code>object</code>)예요. 오류는 하나도 나지 않았어요."
   ]
  },
  "s1": {
   "title": "data/ 폴더의 파일을 첫 8바이트로 판정",
   "cols": [
    "파일",
    "확장자",
    "첫 8바이트",
    "판정"
   ],
   "rows": [
    [
     "<code>branches.geojson</code>",
     "<code>.geojson</code>",
     "<code>b&#x27;{\\r\\n  &quot;ty&#x27;</code>",
     "글자 (텍스트)"
    ],
    [
     "<code>cover.jpg</code>",
     "<code>.jpg</code>",
     "<code>b&#x27;\\x89PNG\\r\\n\\x1a\\n&#x27;</code>",
     "<span class=\"bad\">PNG</span>"
    ],
    [
     "<code>door_sensor.bin</code>",
     "<code>.bin</code>",
     "<code>b&#x27;\\x00\\x04\\x00\\x04\\x00\\x04\\x00\\x04&#x27;</code>",
     "바이너리 (설명서 필요)"
    ],
    [
     "<code>door_sensor.json</code>",
     "<code>.json</code>",
     "<code>b&#x27;{\\r\\n  &quot;fi&#x27;</code>",
     "글자 (텍스트)"
    ],
    [
     "<code>loans.csv</code>",
     "<code>.csv</code>",
     "<code>b&#x27;loan_id,&#x27;</code>",
     "글자 (텍스트)"
    ],
    [
     "<code>loans.json</code>",
     "<code>.json</code>",
     "<code>b&#x27;{\\r\\n  &quot;li&#x27;</code>",
     "글자 (텍스트)"
    ],
    [
     "<code>loans.xml</code>",
     "<code>.xml</code>",
     "<code>b&#x27;&lt;?xml ve&#x27;</code>",
     "글자 (텍스트)"
    ],
    [
     "<code>shelf.png</code>",
     "<code>.png</code>",
     "<code>b&#x27;\\x89PNG\\r\\n\\x1a\\n&#x27;</code>",
     "PNG"
    ]
   ],
   "notes": [
    "PNG 파일은 언제나 <code>\\x89PNG</code>로 시작해요. <code>cover.jpg</code>는 이름만 jpg이고 내용은 PNG예요.",
    "<code>door_sensor.bin</code>은 <code>\\x00</code>, <code>\\x04</code> 같은 제어 문자가 섞여 있어서 글자가 아니에요. 이런 파일은 함께 오는 설명서(<code>door_sensor.json</code>) 없이는 읽을 수 없어요(⑦)."
   ]
  },
  "s2": {
   "title": "② 자료형을 정해서 읽으면",
   "lines": [
    [
     "loans.shape → (3, 7)",
     1
    ],
    [
     "member_id 첫 값 → '00123'  (object)",
     2,
     "newf"
    ],
    [
     "isbn → ['9788900000017', '9788900000024', nan]",
     3,
     "newf"
    ],
    [
     "borrowed_at 자료형 → datetime64[ns]",
     4,
     "newf"
    ],
    [
     "returned_at → ['2026-12-10', None, '2026-12-06']",
     5
    ],
    [
     "빈 칸 수 → 2",
     6
    ]
   ],
   "notes": [
    "행 3개(대출 3건), 열 7개예요.",
    "앞의 0이 그대로 남았어요. 번호처럼 보여도 계산하지 않는 값(회원 번호, 우편번호, ISBN)은 글자로 읽어요.",
    "빈 칸은 <code>NaN</code>(값 없음)으로 남고, 나머지는 13자리 그대로예요.",
    "날짜 열은 날짜 자료형이 돼서 빼기(대출 기간)와 비교가 바로 돼요.",
    "반납 전인 두 번째 기록은 빈 값이에요. 빈 칸을 0이나 오늘 날짜로 채우는 건 전처리 단계의 결정이라 여기서는 그대로 둬요.",
    "반납일 하나와 ISBN 하나예요. 카탈로그에 함께 적어요."
   ]
  },
  "s3": {
   "title": "③ JSON 읽기",
   "lines": [
    [
     "doc[\"loans\"][0][\"book\"][\"title\"] → '데이터 과학 입문'",
     1
    ],
    [
     "[item[\"book\"].get(\"isbn\") for …] → ['9788900000017', '9788900000024', None]",
     2,
     "newf"
    ],
    [
     "json_normalize 열 → ['loan_id', 'member_id', 'borrowed_at', 'returned_at', 'late_days', 'book.title', 'book.isbn']",
     3,
     "newf"
    ]
   ],
   "notes": [
    "바깥 객체 → <code>loans</code> 목록 → 첫 기록 → <code>book</code> → <code>title</code> 순서로 내려가요. 이 길(접근 경로)은 파일마다 달라서 원문을 보고 정해요.",
    "세 번째 기록은 <code>isbn</code> 키가 없어요. <code>item[\"book\"][\"isbn\"]</code>이었다면 <code>KeyError</code>로 멈췄을 거예요. <code>.get</code>은 <code>None</code>을 돌려줘요.",
    "안쪽 <code>book</code>이 <code>book.title</code>, <code>book.isbn</code> 열로 펼쳐져서 CSV와 같은 표가 됐어요."
   ]
  },
  "s4": {
   "title": "④ XML 두 번째 대출",
   "lines": [
    [
     "loan_id → 'L-0002'",
     1
    ],
    [
     "title → '도시의 지진'",
     2
    ],
    [
     "returned_at → None",
     3
    ],
    [
     "late_days → '2'",
     4,
     "bad"
    ]
   ],
   "notes": [
    "<code>&lt;loan id=\"L-0002\"&gt;</code>의 속성은 <code>.get(\"id\")</code>로 읽어요.",
    "태그 안의 글자는 <code>findtext</code>로 읽어요.",
    "반납 전이라 태그가 없어서 <code>None</code>이에요.",
    "숫자처럼 보이지만 글자 <code>'2'</code>예요. XML에는 자료형이 없어서, 숫자로 쓰려면 직접 <code>int()</code>로 바꿔요."
   ]
  },
  "s5": {
   "title": "⑤ 분관 3곳",
   "cols": [
    "id",
    "이름",
    "위도 lat",
    "경도 lon"
   ],
   "rows": [
    [
     "B1",
     "본관",
     37.5665,
     126.978
    ],
    [
     "B2",
     "강변 분관",
     37.5172,
     127.0016
    ],
    [
     "B3",
     "언덕 분관",
     37.5894,
     126.9368
    ]
   ],
   "notes": [
    "GeoJSON은 좌표를 <b>[경도, 위도]</b> 순서로 적어요(RFC 7946). 지도 앱이나 말로는 보통 위도를 먼저 말해서 자주 뒤바뀌어요.",
    "위도는 −90~90, 경도는 −180~180이라, 범위 검사 한 줄로 뒤바뀐 걸 바로 잡아요."
   ]
  },
  "try_swap": {
   "title": "⑤의 줄을 lat, lon = … 으로 바꿔 실행하면",
   "lines": [
    [
     "첫 분관: lat = 126.978, lon = 37.5665",
     1,
     "bad"
    ],
    [
     "결과 → AssertionError",
     2
    ]
   ],
   "notes": [
    "위도 자리에 126.978이 들어가요. 그런 위도는 지구에 없어요.",
    "범위 검사가 없었다면 지도에서 엉뚱한 바다 위에 점이 찍혔을 거예요."
   ]
  },
  "s6": {
   "title": "⑥ shelf.png를 배열로",
   "lines": [
    [
     "image.size → (60, 40)",
     1
    ],
    [
     "pixels.shape → (40, 60, 3), dtype uint8",
     2,
     "newf"
    ],
    [
     "pixels[20, 10] → [200, 30, 30]",
     3,
     "newf"
    ],
    [
     "파일 206 바이트, 배열 7,200 바이트",
     4
    ]
   ],
   "notes": [
    "PIL은 (가로, 세로) 순서로 알려 줘요.",
    "배열은 (세로, 가로, 채널) 순서예요. 같은 그림인데 순서가 반대예요. 값 하나는 0~255 정수(<code>uint8</code>)예요.",
    "세로 20, 가로 10 자리는 빨간 책 위예요(R이 크고 G, B가 작아요).",
    "PNG는 압축돼 있어서 파일은 206 바이트지만, 풀면 40×60×3 = 7,200 바이트예요. 파일 크기로 그림 크기를 짐작하면 안 돼요."
   ]
  },
  "try_xy": {
   "title": "pixels[10, 20] (세로 10, 가로 20)을 보면",
   "lines": [
    [
     "pixels[10, 20] → [245, 245, 245]",
     1
    ]
   ],
   "notes": [
    "배경색이에요. 가로 10, 세로 20인 줄 알고 <code>[10, 20]</code>을 쓰면 빨간 책이 아니라 엉뚱한 자리를 읽어요."
   ]
  },
  "s7": {
   "title": "⑦ door_sensor.bin 해석",
   "lines": [
    [
     "파일 800 바이트 ÷ (채널 2개 × 2바이트) → 시점 200개",
     1
    ],
    [
     "fs 50 Hz → 길이 4초",
     2
    ],
    [
     "adu[51:54] → [[1071, 1034], [1100, 1044], [1100, 1054]]",
     3,
     "newf"
    ],
    [
     "value[51:54] → [[0.235, 0.05], [0.38, 0.1], [0.38, 0.15]]  (시각 1.02~1.06초)",
     4,
     "newf"
    ]
   ],
   "notes": [
    "<code>int16</code> 하나가 2바이트예요. 채널이 번갈아 저장돼 있어서 <code>reshape(200, 2)</code>로 시점마다 한 줄로 만들어요.",
    "1초에 몇 번 쟀는지(fs)가 있어야 시점 번호를 초로 바꿀 수 있어요.",
    "파일에 저장된 정수(ADU)예요. 아무 움직임이 없을 때가 1024이에요.",
    "(저장 값 − 1024) ÷ 200로 바꾼 진동(g)과 기울기예요. 문이 열리기 시작한 1.02초부터 값이 생겨요. 바이트만으로는 이 숫자들을 만들 수 없어서, 신호 파일은 해석 정보와 늘 함께 보관해요."
   ]
  },
  "final": {
   "title": "카탈로그 (모든 단계를 실행한 뒤)",
   "cols": [
    "파일",
    "형식",
    "읽은 도구",
    "모양",
    "빈 값"
   ],
   "rows": [
    [
     "<code>loans.csv</code>",
     "CSV (정형)",
     "<code>pandas.read_csv</code>",
     "<code>[3, 7]</code>",
     2
    ],
    [
     "<code>loans.json</code>",
     "JSON (반정형)",
     "<code>json.loads</code>",
     "<code>[3, 7]</code>",
     2
    ],
    [
     "<code>loans.xml</code>",
     "XML (반정형)",
     "<code>xml.etree.ElementTree</code>",
     "<code>[3, 7]</code>",
     2
    ],
    [
     "<code>branches.geojson</code>",
     "GeoJSON (반정형, 위치)",
     "<code>json.loads</code>",
     "<code>[3, 4]</code>",
     0
    ],
    [
     "<code>shelf.png</code>",
     "PNG (비정형, 이미지)",
     "<code>PIL.Image.open</code>",
     "<code>[40, 60, 3]</code>",
     0
    ],
    [
     "<code>door_sensor.bin</code>",
     "바이너리 신호 (+ 해석 정보 JSON)",
     "<code>numpy.fromfile</code>",
     "<code>[200, 2]</code>",
     0
    ]
   ],
   "notes": [
    "파일마다 무엇으로 읽었고 어떤 모양이 나왔는지 한 줄씩 남겼어요. 다음 사람이 같은 파일을 같은 방법으로 다시 읽을 수 있어요."
   ]
  },
  "sensor_info": {
   "title": "door_sensor.json (해석 정보)",
   "lines": [
    "{",
    "  \"file\": \"door_sensor.bin\",",
    "  \"dtype\": \"int16 little-endian\",",
    "  \"channels\": [",
    "    \"vibration_g\",",
    "    \"tilt_ratio\"",
    "  ],",
    "  \"fs_hz\": 50,",
    "  \"gain_adu_per_unit\": 200,",
    "  \"baseline_adu\": 1024",
    "}"
   ],
   "notes": [
    "이 파일이 없으면 <code>.bin</code>의 800바이트가 몇 채널인지, 몇 초인지, 무슨 단위인지 알 수 없어요."
   ]
  }
 },
 "flow": [
  [
   1,
   "첫 바이트",
   "형식 확인",
   "확장자 대신"
  ],
  [
   2,
   "CSV",
   "정형",
   "자료형 정하기"
  ],
  [
   3,
   "JSON",
   "반정형",
   "접근 경로"
  ],
  [
   4,
   "XML",
   "반정형",
   "속성과 글자"
  ],
  [
   5,
   "GeoJSON",
   "위치",
   "[경도, 위도]"
  ],
  [
   6,
   "PNG",
   "이미지",
   "[y, x, 채널]"
  ],
  [
   7,
   "신호",
   "바이너리",
   "해석 정보 필요"
  ]
 ],
 "env": "Python 3.13.5, pandas 2.3.3, numpy 2.5.2, pillow 12.3.0"
};
