"""'데이터 형식' 쪽의 예제 파일을 만든다 (가상의 가람 도서관 자료).
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/make_format_examples.py
만드는 것 (examples/formats/data/):
  loans.csv, loans.json, loans.xml   같은 대출 기록 3건을 세 형식으로
  branches.geojson                   분관 3곳의 위치
  shelf.png, cover.jpg               서가 그림. cover.jpg 는 이름만 jpg 이고 실제 내용은 PNG
  door_sensor.bin, door_sensor.json  출입문 센서 2채널 신호(int16)와 해석 정보
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / "examples" / "formats" / "data"
OUT.mkdir(parents=True, exist_ok=True)

LOANS = [
    {"loan_id": "L-0001", "member_id": "00123", "title": "데이터 과학 입문", "isbn": "9788900000017",
     "borrowed_at": "2026-12-01", "returned_at": "2026-12-10", "late_days": 0},
    {"loan_id": "L-0002", "member_id": "04501", "title": "도시의 지진", "isbn": "9788900000024",
     "borrowed_at": "2026-12-03", "returned_at": None, "late_days": 2},
    {"loan_id": "L-0003", "member_id": "00123", "title": "고양이와 픽셀", "isbn": None,
     "borrowed_at": "2026-12-05", "returned_at": "2026-12-06", "late_days": 0},
]

# CSV: 빈 칸은 그냥 비워 둔다
lines = ["loan_id,member_id,title,isbn,borrowed_at,returned_at,late_days"]
for r in LOANS:
    lines.append(",".join("" if r[k] is None else str(r[k]) for k in
                          ["loan_id", "member_id", "title", "isbn", "borrowed_at", "returned_at", "late_days"]))
(OUT / "loans.csv").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")

# JSON: 책 정보는 안쪽 객체로, 값이 없으면 키 자체가 빠지거나 null
loans_json = {"library": "가람 도서관", "exported_at": "2026-12-18T09:00:00+09:00", "loans": []}
for r in LOANS:
    book = {"title": r["title"]}
    if r["isbn"]:
        book["isbn"] = r["isbn"]
    item = {"loan_id": r["loan_id"], "member_id": r["member_id"], "book": book,
            "borrowed_at": r["borrowed_at"], "returned_at": r["returned_at"], "late_days": r["late_days"]}
    loans_json["loans"].append(item)
(OUT / "loans.json").write_text(json.dumps(loans_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

# XML: 식별자는 속성, 나머지는 태그 안 글자
x = ['<?xml version="1.0" encoding="UTF-8"?>', '<loans library="가람 도서관">']
for r in LOANS:
    x.append(f'  <loan id="{r["loan_id"]}" member="{r["member_id"]}">')
    x.append(f'    <book{" isbn=" + chr(34) + r["isbn"] + chr(34) if r["isbn"] else ""}>{r["title"]}</book>')
    x.append(f'    <borrowed>{r["borrowed_at"]}</borrowed>')
    if r["returned_at"]:
        x.append(f'    <returned>{r["returned_at"]}</returned>')
    x.append(f'    <late_days>{r["late_days"]}</late_days>')
    x.append('  </loan>')
x.append('</loans>')
(OUT / "loans.xml").write_text("\n".join(x) + "\n", encoding="utf-8", newline="\n")

# GeoJSON: 좌표는 [경도, 위도]
branches = [("본관", 126.9780, 37.5665, 3), ("강변 분관", 127.0016, 37.5172, 1), ("언덕 분관", 126.9368, 37.5894, 2)]
geo = {"type": "FeatureCollection", "features": [
    {"type": "Feature", "id": f"B{i + 1}", "properties": {"name": n, "floors": f},
     "geometry": {"type": "Point", "coordinates": [lon, lat]}} for i, (n, lon, lat, f) in enumerate(branches)]}
(OUT / "branches.geojson").write_text(json.dumps(geo, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

# 이미지: 가로 60, 세로 40. 왼쪽 위 빨간 책, 가운데 파란 책, 바닥은 갈색 선반
img = np.full((40, 60, 3), 245, dtype=np.uint8)
img[34:40, :, :] = (120, 80, 40)
img[8:34, 6:14] = (200, 30, 30)
img[14:34, 26:32] = (30, 60, 200)
img[20:34, 44:54] = (40, 160, 70)
Image.fromarray(img).save(OUT / "shelf.png")
Image.fromarray(img[:, :30]).save(OUT / "cover.jpg", format="PNG")   # 이름만 jpg

# 신호: 출입문 2채널(진동, 기울기), 50 Hz, 4초. 저장 값 = 물리값 × gain + baseline
fs, sec = 50, 4
t = np.arange(fs * sec) / fs
vib = 0.4 * np.sin(2 * np.pi * 5 * t) * (t > 1.0) * (t < 2.2)      # 문이 열리는 1.0~2.2초만 흔들림
tilt = np.clip((t - 1.0) / 0.4, 0, 1) - np.clip((t - 1.8) / 0.4, 0, 1)   # 0 → 1(열림) → 0
gain, base = 200, 1024
adu = np.stack([vib * gain + base, tilt * gain + base], axis=1).round().astype("<i2")
adu.tofile(OUT / "door_sensor.bin")                                  # 채널이 번갈아: v0, t0, v1, t1, ...
(OUT / "door_sensor.json").write_text(json.dumps({
    "file": "door_sensor.bin", "dtype": "int16 little-endian", "channels": ["vibration_g", "tilt_ratio"],
    "fs_hz": fs, "gain_adu_per_unit": gain, "baseline_adu": base}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
print("ok", sorted(p.name for p in OUT.iterdir()))
