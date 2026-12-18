# 공개 API에서 데이터를 받아 원본으로 저장하는 코드 (requests).
# 노트 'API로 수집하기'의 단계 번호(①~⑥)가 이 파일의 번호 주석과 1:1로 맞아요.
# 상대 서버: 같은 폴더의 fake_server.py. 가람 도서관(가상의 도서관) 열람실 이용 기록 API를
#   이 PC 안에 띄워서, 실제 공개 API에서 생기는 상황(빈 결과, 점검, 장애, 요청 제한, 느린 응답)을 재현해요.
# 실행: python collect_api.py  →  out/raw/ 에 받은 원본 저장
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                         #@1
import hashlib                                                   #@3
import os                                                        #@6
import sys                                                       #@1
import time                                                      #@5
import requests                                                  #@1

HERE = Path(__file__).resolve().parent                           #@1
sys.path.insert(0, str(HERE))                                    #@1
import fake_server                                               #@1
BASE, _server = fake_server.start()                              #@1

# ① 요청 만들기
ENDPOINT = "/v1/visits"
params = {"date": "2026-12-17", "room": "제1열람실", "limit": 3, "offset": 0, "order": "visit_id"}
r = requests.get(BASE + ENDPOINT, params=params, timeout=(3, 5))   # (연결, 읽기) 제한 시간
first = r.json()

# ② 응답 확인하기
def check(r):
    rec = {"http_status": r.status_code, "content_type": r.headers.get("Content-Type", "").split(";")[0]}
    if r.status_code == 204:                                     # 본문 없는 정상 응답: 0건
        return {**rec, "status": "empty", "count": 0}
    if r.status_code != 200:
        return {**rec, "status": "failed", "count": None, "reason": f"HTTP {r.status_code}"}
    if rec["content_type"] != "application/json":
        return {**rec, "status": "failed", "count": None, "reason": "JSON이 아님"}
    body = r.json()
    if not isinstance(body.get("items"), list):
        return {**rec, "status": "failed", "count": None, "reason": "items 목록이 없음"}
    n = len(body["items"])
    return {**rec, "status": "success" if n else "empty", "count": n}

checks = {d: check(requests.get(BASE + ENDPOINT, params={"date": d}, timeout=(3, 5)))
          for d in ["2026-12-17", "2026-12-25", "2026-12-20"]}

# ③ 받은 그대로 저장하기
RAW = HERE / "out" / "raw"

def save_raw(r, name):
    path = RAW / name
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("xb") as f:                                   # x: 이미 있으면 FileExistsError. 덮어쓰지 않아요
        f.write(r.content)                                       # 해석하기 전의 바이트 그대로
    return {"raw_path": path.relative_to(HERE).as_posix(), "bytes": len(r.content),
            "sha256": hashlib.sha256(r.content).hexdigest()}

saved = save_raw(r, "visits_2026-12-17_room1_p1.json")
try:
    save_raw(r, "visits_2026-12-17_room1_p1.json")
    second_save = "저장됨"
except FileExistsError as e:
    second_save = type(e).__name__

# ④ 여러 쪽(Pagination)으로 나눠 받기
def fetch_all(date, limit=5, order="visit_id"):
    items, pages, offset = [], [], 0
    while True:
        p = {"date": date, "limit": limit, "offset": offset}
        if order:
            p["order"] = order                                   # 쪽이 바뀌어도 순서가 같아야 해요
        body = requests.get(BASE + ENDPOINT, params=p, timeout=(3, 5)).json()
        items += body["items"]
        pages.append({"offset": offset, "got": len(body["items"])})
        offset += limit
        if not body["items"] or offset >= body["total"]:
            return items, pages, body["total"]

items, pages, total = fetch_all("2026-12-17")
unique = len({it["visit_id"] for it in items})

# ⑤ 오류와 Timeout 나누기
RETRY = {429, 500, 502, 503, 504}                                # 기다리면 나아질 수 있는 응답

def get_with_retry(path, params, tries=3, timeout=(2, 1)):
    log = []
    for attempt in range(1, tries + 1):
        try:
            r = requests.get(BASE + path, params=params, timeout=timeout)
        except requests.Timeout as e:
            log.append(type(e).__name__)
            wait = 0.2 * 2 ** (attempt - 1)                      # 0.2초, 0.4초 … 점점 길게
        else:
            log.append(r.status_code)
            if r.status_code not in RETRY:
                return r, log                                    # 성공이거나, 다시 해도 같을 오류
            wait = float(r.headers.get("Retry-After", 0.2 * 2 ** (attempt - 1)))
        if attempt < tries:
            time.sleep(wait)
    return None, log

cases = {d: get_with_retry(ENDPOINT, {"date": d}) for d in ["2026-12-18", "2026-12-21", "2026-12-19"]}
cases["없는 경로"] = get_with_retry("/v1/visit", {"date": "2026-12-17"})

# ⑥ 키는 환경변수에서 읽기
os.environ.setdefault("GARAM_API_KEY", "practice-key-1234")      # 연습 서버용 가짜 키. 실제 키는 코드에 적지 않아요
no_key = requests.get(BASE + "/v1/members", timeout=(3, 5))
headers = {"X-Api-Key": os.environ["GARAM_API_KEY"]}
with_key = requests.get(BASE + "/v1/members", headers=headers, timeout=(3, 5))
log_row = {"url": with_key.url, "http_status": with_key.status_code, "auth": "X-Api-Key 헤더 (값은 남기지 않음)"}

print(saved, len(items), unique, {k: v[1] for k, v in cases.items()}, log_row)
