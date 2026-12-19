# collect_api.py가 USGS에 보내는 요청을 실제로 보내고, 응답을 data/usgs/에 스냅샷으로 저장해요.
# USGS(미국 지질조사국)가 만든 지진 자료는 미국 연방정부 자료라 퍼블릭 도메인이에요. 출처는 표시해 줘요.
# 실행: python save_usgs.py   (collect_api.py의 요청을 바꾸면 여기도 같이 바꿔요)
import json
from datetime import date
from urllib.parse import urlparse

import requests

from usgs_replay import SNAP, key

USGS = "https://earthquake.usgs.gov/fdsnws/event/1"
WEEK = {"format": "geojson", "starttime": "2024-01-01", "endtime": "2024-01-08", "minmagnitude": 4.5}
LIMIT = 50

total = requests.get(USGS + "/count", params=WEEK, timeout=(3, 30)).json()["count"]
wanted = [("/query", {**WEEK, "limit": 3, "orderby": "time-asc"}),
          ("/query", {**WEEK, "minmagnitude": 9}),
          ("/query", {**WEEK, "limit": "abc"}),
          ("/count", WEEK)]
wanted += [("/query", {**WEEK, "limit": LIMIT, "offset": o, "orderby": "time-asc"}) for o in range(1, total + 1, LIMIT)]

SNAP.mkdir(parents=True, exist_ok=True)
index = {"_saved": str(date.today())}
for i, (path, params) in enumerate(wanted, 1):
    r = requests.get(USGS + path, params=params, timeout=(3, 30))
    u = urlparse(r.url)
    name = f"{i:02d}_{path.strip('/')}.{'json' if 'json' in r.headers.get('Content-Type', '') else 'txt'}"
    (SNAP / name).write_bytes(r.content)
    index[key(u.path, u.query)] = {"file": name, "status": r.status_code, "content_type": r.headers.get("Content-Type", "")}
    print(r.status_code, name, len(r.content))
(SNAP / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
