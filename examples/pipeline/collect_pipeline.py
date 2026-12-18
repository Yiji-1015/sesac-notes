# 여러 출처를 한 번에 수집하고, 무엇을 받았는지 기록(manifest)으로 남기는 코드.
# 노트 '수집 파이프라인'의 단계 번호(①~⑦)가 이 파일의 번호 주석과 1:1로 맞아요.
# 출처: 같은 폴더 sources/ 의 파일들(가람 도서관, 가상의 도서관 자료)과, 이 실행에서는 부를 수 없는 외부 API 하나.
# 실행: python collect_pipeline.py  →  out/runs/<run_id>/ 에 원본, 결과, manifest.json
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                         #@1
import csv                                                       #@4
import hashlib                                                   #@3
import io                                                        #@4
import json                                                      #@4
import shutil                                                    #@1

HERE = Path(__file__).resolve().parent                           #@1

# ① 설정과 실행 폴더
CONFIG = {
    "run_id": "2026-12-18_0900",                                 # 실행 하나의 이름 (보통은 실행 시각)
    "network": False,                                            # 이 실행에서 외부로 나갈 수 있는지
    "sources": [
        {"name": "loans", "mode": "snapshot", "path": "sources/loans_1217.csv", "kind": "csv"},
        {"name": "visits", "mode": "snapshot", "path": "sources/visits_1225.json", "kind": "json", "list_key": "items"},
        {"name": "reviews", "mode": "snapshot", "path": "sources/reviews.json", "kind": "json", "list_key": "reviews"},
        {"name": "weather", "mode": "live", "url": "https://api.open-meteo.com/v1/forecast?latitude=37.57&longitude=126.98&hourly=temperature_2m", "kind": "json"},
    ],
}
RUN = HERE / "out" / "runs" / CONFIG["run_id"]
shutil.rmtree(RUN, ignore_errors=True)                           # 연습용: 같은 이름의 실행을 새로 시작
(RUN / "raw").mkdir(parents=True)
(RUN / "config.json").write_text(json.dumps(CONFIG, ensure_ascii=False, indent=2), encoding="utf-8")

# ② 수집기는 모두 같은 모양의 행을 돌려줘요
def new_row(src):
    return {"source": src["name"], "mode": src["mode"], "status": None, "count": None,
            "raw_path": None, "sha256": None, "reason": None}

def collect(src):
    row = new_row(src)
    if src["mode"] == "live" and not CONFIG["network"]:
        return {**row, "status": "not_run", "reason": "외부 연결 없음"}
    data = (HERE / src["path"]).read_bytes()                     # live였다면 여기서 requests.get(...).content
    row = save_raw(row, data, Path(src.get("path") or src["name"]).name)
    return validate(row, data, src)

# ③ 받은 그대로 저장하고 지문 남기기
def save_raw(row, data, name):
    path = RUN / "raw" / name
    path.write_bytes(data)
    return {**row, "raw_path": path.relative_to(RUN).as_posix(), "sha256": hashlib.sha256(data).hexdigest()}

# ④ 내용 확인하기: success, empty, failed
def validate(row, data, src):
    try:
        if src["kind"] == "csv":
            records = list(csv.DictReader(io.StringIO(data.decode("utf-8"))))
        else:
            records = json.loads(data)[src["list_key"]]
    except (UnicodeDecodeError, json.JSONDecodeError, KeyError) as e:
        return {**row, "status": "failed", "reason": type(e).__name__}   # count는 None: 몇 건인지 모름
    return {**row, "status": "success" if records else "empty", "count": len(records)}

rows = [collect(src) for src in CONFIG["sources"]]

# ⑤ 실행 전체를 manifest로 남기기
def overall(rows):
    states = {r["status"] for r in rows}
    if states <= {"success", "empty"}:
        return "success"
    if "success" in states or "empty" in states:
        return "partial"                                         # 일부만 받음
    return "incomplete"                                          # 쓸 만한 결과가 없음

manifest = {"run_id": CONFIG["run_id"], "overall": overall(rows), "sources": rows}
(RUN / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

# ⑥ 나중에 원본이 그대로인지 확인하기
def verify(manifest):
    result = {}
    for r in manifest["sources"]:
        if r["raw_path"]:
            now = hashlib.sha256((RUN / r["raw_path"]).read_bytes()).hexdigest()
            result[r["source"]] = "같음" if now == r["sha256"] else "바뀜"
    return result

before = verify(manifest)
with (RUN / "raw" / "loans_1217.csv").open("a", encoding="utf-8") as f:
    f.write("L-9999,00000,몰래 넣은 줄,2026-12-17T23:59:00\n")    # 누군가 원본을 고쳤다고 해 봐요
after = verify(manifest)

# ⑦ 새로 생긴 것만 받기 (Watermark)
STATE = RUN / "state.json"
def incremental(path, state_file):
    last = json.loads(state_file.read_text())["loans_last"] if state_file.exists() else ""
    records = list(csv.DictReader(io.StringIO((HERE / path).read_text(encoding="utf-8"))))
    new = [rec for rec in records if rec["borrowed_at"] > last]  # ISO 형식 시각은 글자 비교로 순서가 맞아요
    if new:
        state_file.write_text(json.dumps({"loans_last": max(rec["borrowed_at"] for rec in new)}))
    return [rec["loan_id"] for rec in new], last

first_run = incremental("sources/loans_1217.csv", STATE)
second_run = incremental("sources/loans_1218.csv", STATE)
third_run = incremental("sources/loans_1218.csv", STATE)

print(manifest["overall"], [(r["source"], r["status"], r["count"]) for r in rows], after, second_run)
