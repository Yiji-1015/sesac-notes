# 여러 형식의 파일을 열어 구조를 확인하고 카탈로그 한 줄씩 남기는 코드.
# 노트 '데이터 형식'의 단계 번호(①~⑦)가 이 파일의 번호 주석과 1:1로 맞아요.
# 입력 data/: 가람 도서관(가상의 도서관) 자료. 대출 기록(CSV, JSON, XML), 분관 위치(GeoJSON),
#   서가 그림(PNG), 출입문 센서 신호(바이너리 + 해석 정보 JSON). 이 파일만 있으면 혼자 돌아요.
# 실행: python read_formats.py
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                         #@1
import json                                                      #@3
import xml.etree.ElementTree as ET                               #@4
import numpy as np                                               #@6
import pandas as pd                                              #@2
from PIL import Image                                            #@6

DATA = Path(__file__).resolve().parent / "data"                  #@1
catalog = []                                                     #@1

# ① 첫 바이트로 형식 확인하기
MAGIC = {b"\x89PNG": "PNG", b"\xff\xd8\xff": "JPEG", b"PK\x03\x04": "ZIP (xlsx, docx도 여기)", b"%PDF": "PDF"}

def sniff(path):
    head = path.read_bytes()[:8]
    for sig, name in MAGIC.items():
        if head.startswith(sig):
            return name, head
    if all(b >= 0x20 or b in b"\t\r\n" for b in head):          # 제어 문자가 없으면 글자 파일
        return "글자 (텍스트)", head
    return "바이너리 (설명서 필요)", head

sniffed = {p.name: sniff(p) for p in sorted(DATA.iterdir())}

# ② CSV를 표로 읽기
plain = pd.read_csv(DATA / "loans.csv")                          # 아무 설정 없이 읽으면
loans = pd.read_csv(DATA / "loans.csv", dtype={"member_id": str, "isbn": str},
                    parse_dates=["borrowed_at", "returned_at"])
catalog.append({"file": "loans.csv", "format": "CSV (정형)", "reader": "pandas.read_csv",
                "shape": list(loans.shape), "missing": int(loans.isna().sum().sum())})

# ③ JSON: 중첩된 구조와 빠진 키
doc = json.loads((DATA / "loans.json").read_text(encoding="utf-8"))
first_title = doc["loans"][0]["book"]["title"]                   # 바깥 → 안쪽으로 접근 경로를 따라가기
isbns = [item["book"].get("isbn") for item in doc["loans"]]      # 키가 없으면 None
flat = pd.json_normalize(doc["loans"])                           # 중첩을 "book.title" 같은 열로 펼치기
catalog.append({"file": "loans.json", "format": "JSON (반정형)", "reader": "json.loads",
                "shape": list(flat.shape), "missing": int(flat.isna().sum().sum())})

# ④ XML: 태그, 속성, 글자
root = ET.parse(DATA / "loans.xml").getroot()
xml_rows = []
for loan in root.findall("loan"):
    xml_rows.append({
        "loan_id": loan.get("id"),                               # 속성
        "member_id": loan.get("member"),
        "title": loan.findtext("book"),                          # 태그 안 글자
        "isbn": loan.find("book").get("isbn"),
        "borrowed_at": loan.findtext("borrowed"),
        "returned_at": loan.findtext("returned"),                # 태그가 없으면 None
        "late_days": loan.findtext("late_days"),                 # XML의 값은 모두 글자
    })
catalog.append({"file": "loans.xml", "format": "XML (반정형)", "reader": "xml.etree.ElementTree",
                "shape": [len(xml_rows), len(xml_rows[0])], "missing": sum(v is None for r in xml_rows for v in r.values())})

# ⑤ GeoJSON: 좌표 순서는 [경도, 위도]
geo = json.loads((DATA / "branches.geojson").read_text(encoding="utf-8"))
points = []
for f in geo["features"]:
    lon, lat = f["geometry"]["coordinates"]                      # 순서 주의: 경도가 먼저
    assert -90 <= lat <= 90 and -180 <= lon <= 180
    points.append({"id": f["id"], "name": f["properties"]["name"], "lat": lat, "lon": lon})
catalog.append({"file": "branches.geojson", "format": "GeoJSON (반정형, 위치)", "reader": "json.loads",
                "shape": [len(points), 4], "missing": 0})

# ⑥ 이미지: PNG를 숫자 배열로
image = Image.open(DATA / "shelf.png").convert("RGB")
pixels = np.asarray(image)                                       # [세로 y, 가로 x, 채널 RGB]
red_book = pixels[20, 10]                                        # y=20, x=10 자리의 색
catalog.append({"file": "shelf.png", "format": "PNG (비정형, 이미지)", "reader": "PIL.Image.open",
                "shape": list(pixels.shape), "missing": 0})

# ⑦ 신호: 바이너리 숫자와 해석 정보
info = json.loads((DATA / "door_sensor.json").read_text(encoding="utf-8"))
n_ch = len(info["channels"])
raw = np.fromfile(DATA / "door_sensor.bin", dtype="<i2")         # 2바이트 정수를 그대로
samples = raw.size // n_ch
adu = raw.reshape(samples, n_ch)                                 # 시점마다 채널 값이 나란히
value = (adu - info["baseline_adu"]) / info["gain_adu_per_unit"] # 저장 값 → 물리 단위
time_s = np.arange(samples) / info["fs_hz"]
catalog.append({"file": "door_sensor.bin", "format": "바이너리 신호 (+ 해석 정보 JSON)", "reader": "numpy.fromfile",
                "shape": list(adu.shape), "missing": 0})

print(pd.DataFrame(catalog).to_string(index=False))
