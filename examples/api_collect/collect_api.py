# 공개 API를 불러 원하는 값을 표로 만드는 코드 (requests, pandas).
# 노트 'API로 수집하기'의 단계 번호(①~⑤)가 이 파일의 번호 주석과 1:1로 맞아요.
# 상대 서버: USGS(미국 지질조사국) 지진 API. 실제 공개 API이고 키가 필요 없어요.
#   점검 화면, 서버 장애처럼 마음대로 일으킬 수 없는 실패는 같은 폴더의 fake_server.py(연습 서버)가 재현해요.
#   노트 빌드는 USGS 대신 data/usgs/의 스냅샷(실제 응답을 저장한 것)을 돌려주는 usgs_replay.py로 바꿔 실행해요.
# 실행: python collect_api.py   (실제 USGS에 요청해요)
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                         #@2
import sys                                                       #@2
import time                                                      #@5
import pandas as pd                                              #@4
import requests                                                  #@1

USGS = "https://earthquake.usgs.gov/fdsnws/event/1"              #@1
WEEK = {"format": "geojson", "starttime": "2024-01-01", "endtime": "2024-01-08", "minmagnitude": 4.5}   #@1

# ① 요청 보내고 JSON 읽기
r = requests.get(USGS + "/query", params={**WEEK, "limit": 3, "orderby": "time-asc"}, timeout=(3, 30))
body = r.json()                                                  # JSON 글자 → dict
quakes = body["features"]                                        # 데이터는 features 안에 있어요

# ② 데이터가 왔는지 확인하기
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import fake_server                                               # 점검 화면 같은 실패를 일부러 내는 연습 서버
PRACTICE, _server = fake_server.start()

def what_came(r):
    if r.status_code != 200:
        return f"오류 {r.status_code}"
    if not r.headers.get("Content-Type", "").startswith("application/json"):
        return "데이터가 아님"                                    # 200이어도 본문이 JSON이 아닐 수 있어요
    return f"{len(r.json()['features'])}건"

checks = {"정상": what_came(r),
          "규모 9 이상": what_came(requests.get(USGS + "/query", params={**WEEK, "minmagnitude": 9}, timeout=(3, 30))),
          "잘못된 조건": what_came(requests.get(USGS + "/query", params={**WEEK, "limit": "abc"}, timeout=(3, 30))),
          "점검 중": what_came(requests.get(PRACTICE + "/maintenance", timeout=(3, 5)))}

# ③ 여러 쪽(Pagination)으로 나눠 받기
total = requests.get(USGS + "/count", params=WEEK, timeout=(3, 30)).json()["count"]

def fetch_all(total, limit=50):
    quakes, pages = [], []
    for offset in range(1, total + 1, limit):                    # USGS는 offset이 1부터 시작해요
        p = {**WEEK, "limit": limit, "offset": offset, "orderby": "time-asc"}   # 쪽이 바뀌어도 순서가 같게
        page = requests.get(USGS + "/query", params=p, timeout=(3, 30)).json()
        quakes += page["features"]
        pages.append({"offset": offset, "got": len(page["features"])})
    return quakes, pages

all_quakes, pages = fetch_all(total)
unique = len({q["id"] for q in all_quakes})

# ④ 표로 만들기
flat = pd.json_normalize(all_quakes)                             # 중첩된 키를 properties.mag 같은 열로 펼쳐요
table = pd.DataFrame({"time": pd.to_datetime(flat["properties.time"], unit="ms", utc=True),   # 1970년부터 ms → 시각
                      "mag": flat["properties.mag"],
                      "place": flat["properties.place"],
                      "depth_km": flat["geometry.coordinates"].str[2]})   # [경도, 위도, 깊이]의 세 번째
table["region"] = table["place"].str.split(", ").str[-1]         # "… of Saipan, Northern Mariana Islands" → 쉼표 뒤
table["region"] = table["region"].str.replace(r" (Earthquake|region)$", "", regex=True)   # "Japan Earthquake", "Japan region" → "Japan"
by_region = (table.groupby("region").agg(quakes=("mag", "count"), avg_mag=("mag", "mean"), max_mag=("mag", "max"))
             .sort_values("quakes", ascending=False, kind="stable").head(5).round(2))

# ⑤ 오류 다루기
RETRY = {429, 500, 502, 503, 504}                                # 잠시 뒤 다시 보내면 나아질 수 있는 응답

def get_with_retry(url, params=None, tries=3, timeout=(3, 30)):
    tried = []
    for _ in range(tries):
        try:
            r = requests.get(url, params=params, timeout=timeout)
        except requests.Timeout:
            tried.append("Timeout")
        else:
            tried.append(r.status_code)
            if r.status_code not in RETRY:
                return r, tried                                  # 성공이거나, 다시 해도 같을 오류
        time.sleep(1)
    return None, tried

cases = {"일시 장애": get_with_retry(PRACTICE + "/unavailable"),
         "요청이 너무 많음": get_with_retry(PRACTICE + "/busy"),
         "느린 응답": get_with_retry(PRACTICE + "/slow", timeout=(2, 1)),
         "잘못된 조건": get_with_retry(USGS + "/query", {**WEEK, "limit": "abc"})}

print(by_region, {k: v[1] for k, v in cases.items()})
