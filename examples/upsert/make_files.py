# sync_quakes.py가 읽는 두 파일을 만드는 코드.
# today.csv: USGS 응답(../join/data/usgs_pages, 178건)에서 다섯 열만 옮긴 것.
# yesterday.csv: 하루 전에 받았다고 치고 만든 것. 1월 7일 지진을 빼고, 네 건의 값을 바꾸고, 나중에 취소된 기록 한 건을 더했어요.
# 실행: python make_files.py
from datetime import datetime, timezone
from pathlib import Path
import csv
import json

HERE = Path(__file__).resolve().parent
COLS = ["id", "time", "mag", "place", "depth_km"]
today = []
for f in sorted((HERE.parent / "join" / "data" / "usgs_pages").glob("*.json")):
    for q in json.loads(f.read_text(encoding="utf-8"))["features"]:
        p = q["properties"]
        time = datetime.fromtimestamp(p["time"] / 1000, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        today.append([q["id"], time, p["mag"], p["place"], round(q["geometry"]["coordinates"][2], 1)])

EDITS = {"us6000m0xm": {"mag": 6.0}, "us6000m1ld": {"mag": 5.9}, "us6000m0ya": {"depth_km": 35.0}, "us6000m26y": {"place": "Indian Ocean"}}
yesterday = [[EDITS.get(r[0], {}).get(c, v) for c, v in zip(COLS, r)] for r in today if r[1] < "2024-01-07"]
yesterday.append(["demo0001", "2024-01-05T03:12:00Z", 4.6, "Hokkaido, Japan region", 50.0])

for name, rows in [("today.csv", today), ("yesterday.csv", yesterday)]:
    with open(HERE / "data" / name, "w", encoding="utf-8", newline="") as f:
        csv.writer(f, lineterminator="\n").writerows([COLS, *rows])
    print(name, len(rows))
