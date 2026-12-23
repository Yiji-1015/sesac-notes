# 여러 출처를 매일 모으는 코드. 핵심은 ①의 "받기, 확인, 저장"이고, ②~⑤는 그 핵심에 사고가 날 때마다 몇 줄씩 붙인 거예요.
# 노트 '수집 파이프라인'의 단계 번호(①~⑤)가 이 파일의 번호 주석과 1:1로 맞아요.
# 출처: 같은 폴더 sources/ 의 파일들 (가상의 가람 도서관 자료)
# 실행: python collect_pipeline.py  →  out/ 에 결과가 생겨요
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                 #@1
import csv                                               #@1
import io                                                #@1
import json                                              #@1
import shutil                                            #@1

HERE = Path(__file__).resolve().parent                   #@1
OUT = HERE / "out"                                       #@1
shutil.rmtree(OUT, ignore_errors=True)                   #@1
OUT.mkdir()                                              #@1

# ① 핵심: 받기, 확인, 저장
def fetch(file):
    return (HERE / "sources" / file).read_bytes()        # 실제로는 requests.get(url).content

def parse(file, data):
    text = data.decode("utf-8")
    if file.endswith(".csv"):
        return list(csv.DictReader(io.StringIO(text)))
    return json.loads(text)["items"]                     # 모양이 다르면 여기서 오류가 나요

def save(name, rows):
    (OUT / f"{name}.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")

def collect(name, file):
    data = fetch(file)
    (OUT / f"{name}.raw").write_bytes(data)              #@5
    rows = parse(file, data)
    save(name, rows)
    return rows

loans = collect("loans", "loans_1217.csv")

# ② 하나가 실패해도 나머지는 받기
SOURCES = {"loans": "loans_1217.csv", "reviews": "reviews.json", "visits": "visits_1225.json"}
counts = {}
report = {}                                              #@3
for name, file in SOURCES.items():
    error = None                                         #@3
    try:
        rows = collect(name, file)
    except (json.JSONDecodeError, KeyError) as e:        # 깨진 JSON이거나 items 칸이 없을 때
        rows = []
        error = type(e).__name__                         #@3
    counts[name] = len(rows)
    status = "failed" if error else "success" if rows else "empty"                          #@3
    report[name] = {"status": status, "count": None if error else len(rows), "error": error}   #@3

# ③ 0건과 실패를 구분해서 기록하기
(OUT / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

# ④ 다음 날에는 새로 생긴 것만 받기
STATE = OUT / "loans_last.txt"                           # 지난번에 어디까지 받았는지 적어 두는 파일
def collect_new(name, file):
    last = STATE.read_text() if STATE.exists() else ""
    new = [r for r in parse(file, fetch(file)) if r["borrowed_at"] > last]   # 2026-12-17T11:40:00 꼴은 글자로 비교해도 시간 순서예요
    if new:
        save(name, new)
        STATE.write_text(max(r["borrowed_at"] for r in new))   # 저장이 끝난 다음에 표시를 옮겨요
    return new

day1 = collect_new("loans_1217", "loans_1217.csv")
day2 = collect_new("loans_1218", "loans_1218.csv")
day2_again = collect_new("loans_1218", "loans_1218.csv")

# ⑤ 받은 원본 남겨 두기
broken = (OUT / "reviews.raw").read_text(encoding="utf-8")   # 실패한 출처도 원본이 있으니 열어 볼 수 있어요

print(report)
print([len(d) for d in (day1, day2, day2_again)], broken[-20:])
