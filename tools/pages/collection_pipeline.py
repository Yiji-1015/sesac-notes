"""백엔드 > 데이터 수집 > 수집 파이프라인 (2부 Day01 2026-12-18).
핵심(받기, 확인, 저장)을 ①에서 끝내고, ②~⑤는 "이 몇 줄이 없으면 나는 사고"를 하나씩 막는다.
실행: python tools/pages/collection_pipeline.py
출처 파일은 examples/pipeline/sources/ (가상의 가람 도서관 자료).
"""
from html import escape
from pathlib import Path
import json
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "pipeline"
FILE = "collect_pipeline.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
runs = {}
for k in range(1, 6):                                    # 단계마다 그 단계까지의 줄만 새 폴더에서 돌린다
    wd = S.workdir(EX)
    runs[k] = (S.run(code, k, wd, filename=FILE), wd / "out")
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
src = lambda f: (EX / "sources" / f).read_text(encoding="utf-8")  # noqa: E731
n_lines = {k: sum(1 for x in code if x["s"] == k and x["t"].strip() and not x["t"].lstrip().startswith("#") and not x["t"].startswith(("import ", "from ", "print("))) for k in runs}
outs = {}

# ---------- 왜 ----------
outs["sources"] = S.table("오늘 모을 출처 3개", ["이름", "파일", "들어 있는 것"], [
    ["loans", c("loans_1217.csv"), "<br>".join(c(x) for x in src("loans_1217.csv").splitlines())],
    ["reviews", c("reviews.json"), c(src("reviews.json").strip()) + "<br>받다가 끊겨서 뒤가 잘렸어요"],
    ["visits", c("visits_1225.json"), c(src("visits_1225.json").strip()) + "<br>휴관일이라 방문이 0건이에요. 정상이에요"],
], ["실제로는 인터넷에서 받아 오지만, 여기서는 누가 돌려도 결과가 같게 파일로 두었어요."])

# ---------- ① ----------
ns, out = runs[1]
S.claim(len(ns["loans"]) == 3 and sorted(p.name for p in out.iterdir()) == ["loans.json"], "① loans 3건을 받아 loans.json 하나를 저장")
outs["s1"] = S.box("① loans 하나를 모은 결과", [(f"collect(\"loans\", \"loans_1217.csv\") → {len(ns['loans'])}건", 1), (f"첫 건 → {ns['loans'][0]}", 2), ("out/loans.json 저장", 3, "newf")],
                   ["받은 바이트가 행 목록이 됐어요.", "CSV의 한 줄이 이름 붙은 칸들(dict)이 돼요.", "수집은 이걸로 끝이에요. 출처가 하나고, 한 번만 돌리고, 아무 문제가 없다면요."])

# ---------- ② ----------
crash, done = None, []
for name, file in runs[2][0]["SOURCES"].items():         # ①의 collect를 그대로 반복만 하면
    try:
        ns["collect"](name, file)
        done.append(name)
    except Exception as e:  # noqa: BLE001
        crash = (name, type(e).__name__)
        break
S.claim(done == ["loans"] and crash == ("reviews", "JSONDecodeError"), "② 그냥 반복하면 reviews에서 멈춘다")
outs["b2"] = S.box("①의 collect를 세 출처에 그냥 반복하면", [(f"loans → {len(ns['loans'])}건", 1), (f"reviews → {crash[1]}, 프로그램이 멈춤", 2, "bad"), ("visits → 차례가 오지 않음", 3, "bad")],
                   ["여기까지는 괜찮아요.", "잘린 JSON을 읽다가 오류가 났어요.", "visits는 아무 문제가 없는데도 못 받았어요."])
counts = runs[2][0]["counts"]
S.claim(counts == {"loans": 3, "reviews": 0, "visits": 0}, "② 세 출처를 모두 돌고, reviews와 visits가 둘 다 0")
outs["s2"] = S.box("② counts", [(f"{k} → {v}건", i, *(["newf"] if k == "visits" else [])) for i, (k, v) in enumerate(counts.items(), 1)],
                   ["전과 같아요.", "실패했지만 멈추지 않고 다음으로 넘어갔어요.", "이제 visits까지 차례가 왔어요. 그런데 reviews도 0건, visits도 0건이에요. 어느 쪽이 문제일까요?"])

# ---------- ③ ----------
ns, out = runs[3]
rep = json.loads((out / "report.json").read_text(encoding="utf-8"))
S.claim([r["status"] for r in rep.values()] == ["success", "failed", "empty"] and rep["reviews"]["count"] is None and rep["visits"]["count"] == 0, "③ 세 상태")
outs["s3"] = S.table("③ report.json", ["출처", "②의 counts", "status", "count", "error"],
                     [[k, counts[k], f"<b>{r['status']}</b>", c(json.dumps(r["count"])), r["error"] or ""] for k, r in rep.items()],
                     ["②에서 똑같이 0이던 둘이 갈렸어요. visits의 <code>0</code>은 \"확인해 보니 0건\", reviews의 <code>null</code>은 \"몇 건인지 모름\"이에요.",
                      "이제 할 일이 보여요. reviews만 다시 받으면 되고, visits는 그냥 두면 돼요."])

# ---------- ④ ----------
ns, out = runs[4]
d1, d2, d3 = ns["day1"], ns["day2"], ns["day2_again"]
ids = lambda rows: [r["loan_id"] for r in rows]  # noqa: E731
last = lambda rows: max(r["borrowed_at"] for r in rows)  # noqa: E731
S.claim(ids(d1) == ["L-0001", "L-0002", "L-0003"] and ids(d2) == ["L-0004", "L-0005"] and d3 == [], "④ 처음 3건, 다음 날 2건, 다시 돌리면 0건")
n18 = len(ns["parse"]("loans_1218.csv", ns["fetch"]("loans_1218.csv")))
outs["s4"] = S.table("④ 세 번 돌리기", ["실행", "출처에 있는 것", "그때의 표시", "새로 받은 것"], [
    ["17일", f"{len(d1)}건", "(없음)", c(", ".join(ids(d1)))],
    ["18일", f"{n18}건 (어제 3건 포함)", c(last(d1)), c(", ".join(ids(d2)))],
    ["18일에 한 번 더", f"{n18}건", c(last(d2)), "없음"],
], ["처음에는 표시가 없으니 전부 받아요.", "18일 파일에는 어제 것도 들어 있지만, 표시보다 뒤인 2건만 받아요.", "실수로 두 번 돌려도 같은 기록이 겹쳐 쌓이지 않아요."])
# 표시와 저장의 순서: 18일 것을 저장하다가 멈춘 경우를 두 순서로 실제로 돌려 본다
res = []
for order in ("표시 먼저", "저장 먼저"):
    wd = S.workdir(EX)
    n = S.run(code, 4, wd, [("day2 = collect_new(\"loans_1218\", \"loans_1218.csv\")\n", ""), ("day2_again = collect_new(\"loans_1218\", \"loans_1218.csv\")", "")], filename=FILE)
    if order == "표시 먼저":
        n["STATE"].write_text(last(d2))                  # 표시만 옮기고, 저장하다가 멈춤
    res.append(ids(n["collect_new"]("loans_1218", "loans_1218.csv")))   # 다시 돌렸을 때 받는 것
S.claim(res == [[], ["L-0004", "L-0005"]], "④ 표시를 먼저 옮기면 2건을 영영 놓치고, 저장이 먼저면 다시 받는다")
outs["t4"] = S.table("18일 것을 저장하다가 프로그램이 꺼졌다면, 다시 돌렸을 때", ["순서", "꺼진 순간의 표시", "다시 돌리면 받는 것"], [
    ["표시를 먼저 옮기고 저장", c(last(d2)), "<span class=\"bad\">없음. L-0004, L-0005를 영영 놓쳐요</span>"],
    ["<b>저장하고 표시를 옮김</b> (지금)", c(last(d1)), c(", ".join(res[1])) + " 다시 받아요"],
], ["표시는 \"여기까지는 확실히 갖고 있다\"는 뜻이에요. 그러니 갖고 난 다음에 옮겨야 해요."])

# ---------- ⑤ ----------
ns, out = runs[5]
S.claim(not list(runs[4][1].glob("*.raw")) and (out / "reviews.raw").exists() and not (out / "reviews.json").exists(), "⑤ 원본은 이 단계부터 남고, 실패한 reviews는 원본만 있다")
outs["s5"] = S.box("⑤ 실패한 reviews를 열어 보기", [(f"report.json → error: {rep['reviews']['error']}", 1), (f"reviews.raw 끝부분 → {ns['broken'][-20:]}", 2, "newf")],
                   ["기록만 보면 \"JSON이 깨졌다\"까지만 알 수 있어요.", "원본을 열어 보니 두 번째 글 중간에서 끊겼어요. 출처의 형식이 바뀐 게 아니라 받다가 끊긴 거니, 다시 받으면 돼요."])

outs["final"] = S.table("①에 붙인 것들, 그리고 없으면 나는 사고", ["단계", "붙인 줄 수", "없으면 나는 사고"], [
    ["<b>① 받기, 확인, 저장</b>", f"{n_lines[1]}줄 (핵심)", "수집 자체가 안 돼요"],
    ["② 실패해도 계속", f"{n_lines[2]}줄", "출처 하나가 깨지면 멀쩡한 출처까지 못 받아요"],
    ["③ 상태 기록", f"{n_lines[3]}줄", "0건과 실패가 똑같이 0으로 보여요"],
    ["④ 새 것만", f"{n_lines[4]}줄", "매일 전부 다시 받고, 같은 기록이 쌓여요"],
    ["⑤ 원본 보관", f"{n_lines[5]}줄", "왜 실패했는지 볼 수 없어요"],
], ["급하면 ①만 이해해도 돼요. ②~⑤는 그 사고가 걱정될 때 붙이는 것들이라, 한 번 쓰고 버릴 수집이라면 없어도 괜찮아요."])

flow = [[1, "핵심", "받기, 확인, 저장", "출처 하나"], [2, "실패해도 계속", "try / except", "출처 여럿"], [3, "기록", "success, empty, failed", "0과 모름"], [4, "새 것만", "어디까지 받았나", "매일"], [5, "원본", "해석 전에 저장", "실패 원인"]]
S.save(ROOT / "topics" / "backend" / "collection-pipeline-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": f"Python {sys.version.split()[0]} (표준 라이브러리만)"})

why = f"""<p>수집은 어디서든 세 가지 일이에요. <b>받고, 기대한 모양인지 확인하고, 저장해요.</b> 출처가 API든 웹이든 파일이든 같아요. 받는 방법 하나하나는 <a href="api-collection.html">API로 수집하기</a>와 <a href="web-collection.html">웹 수집</a>에서 다뤄요.</p>
<p>그런데 이걸 <b>여러 출처에 대해 매일</b> 돌리면 사고가 나요. 도서관 자료 세 개를 모은다고 해 볼게요. 하나는 멀쩡하고, 하나는 깨졌고, 하나는 비어 있어요.</p>
{K.out("sources")}
<p><b>수집 파이프라인</b>은 이 세 가지 일을 정해진 순서로 묶고, 사고가 나도 <b>무엇을 갖고 있고 무엇이 빠졌는지</b> 알 수 있게 만든 흐름이에요. 그래서 이 쪽은 핵심부터 짜고, 사고가 날 때마다 그걸 막는 몇 줄만 붙여요.</p>"""
whole = f"""<p>①이 핵심이고 나머지는 그 위에 붙인 거예요. 상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "출처 하나를 받아서, 행 목록으로 바꾸고, 파일로 저장해요. 수집의 전부예요.",
           K.idea("택배를 받는 것과 같아요. 상자를 받고(<b>받기</b>), 열어서 주문한 물건이 맞는지 보고(<b>확인</b>), 제자리에 넣어요(<b>저장</b>).", "세 일을 함수 셋으로 나눠 두면, 출처가 바뀌어도 고칠 곳이 정해져요. 파일 대신 API에서 받게 되면 <code>fetch</code>만, 형식이 하나 늘면 <code>parse</code>만 고쳐요.")
           + "<p>확인은 따로 검사 코드를 쓰지 않았어요. <code>parse</code>가 기대한 모양으로 <b>읽어 보는 것</b>이 곧 확인이에요. JSON이 깨졌거나 <code>items</code> 칸이 없으면 여기서 오류가 나요.</p>"
           + K.result("s1")
           + K.code_table([("fetch(file)", "받은 그대로의 바이트. 실제 수집에서는 이 줄이 <code>requests.get(url).content</code>"), ("csv.DictReader(io.StringIO(text))", "CSV 글자를 행마다 dict로"),
                           ("json.loads(text)[\"items\"]", "JSON에서 데이터가 든 칸"), ("shutil.rmtree(OUT, ignore_errors=True)", "연습용으로 지난 결과를 지우고 시작해요. 실제로는 지우지 않아요")]), "s1"),
    K.step(2, names[2], "출처마다 <code>try</code>로 감싸서, 하나가 깨져도 다음 출처로 넘어가요.",
           K.idea("장을 볼 때 우유가 떨어졌다고 빈손으로 집에 오지는 않아요. 우유만 빼고 나머지를 사 와요.", "출처들은 서로 상관이 없어요. 그러니 한 출처의 실패는 그 출처에서 끝나야 해요.")
           + K.out("b2")
           + "<p><code>try</code>를 반복문 <b>안</b>에 두는 게 핵심이에요. 바깥에 두면 오류가 나는 순간 반복 자체가 끝나서, 위와 똑같이 visits를 못 받아요.</p>"
           + K.result("s2")
           + K.code_table([("except (json.JSONDecodeError, KeyError)", "데이터가 깨졌거나 칸이 없을 때만 넘어가요. 내 코드의 오타 같은 다른 오류는 숨기지 않고 멈추게 둬요")]), "s2"),
    K.step(3, names[3], "출처마다 success, empty, failed 중 하나를 적어 파일로 남겨요.",
           K.idea("가게에 손님이 0명인 것과, 문 앞 카운터가 고장 나서 0으로 찍힌 것은 전혀 달라요. 그런데 숫자만 보면 똑같이 0이에요.", "그래서 숫자 옆에 <b>상태</b>를 같이 적어요. 그리고 실패했을 때 건수는 0이 아니라 \"모름\"(<code>None</code>)으로 적어요.")
           + K.table(["상태", "뜻", "건수", "다음에 할 일"], [["<code>success</code>", "받았고 1건 이상", "건수", "그대로 써요"], ["<code>empty</code>", "제대로 받았는데 0건", "<code>0</code>", "그대로 둬요"], ["<code>failed</code>", "못 받았거나 읽을 수 없음", "<code>None</code>", "원인을 보고 다시 받아요"]])
           + K.result("s3")
           + "<p>이렇게 실행 한 번의 결과를 적은 파일을 흔히 <b>manifest</b>라고 불러요. 다음 단계(전처리, 학습)는 폴더를 뒤지는 대신 이 파일을 읽고, 믿고 써도 되는 출처만 가져가요.</p>"
           + K.code_table([("\"failed\" if error else \"success\" if rows else \"empty\"", "오류가 있으면 failed, 없고 행이 있으면 success, 둘 다 아니면 empty"), ("json.dumps(…, ensure_ascii=False, indent=2)", "한글 그대로, 사람이 읽기 좋게")]), "s3"),
    K.step(4, names[4], "어디까지 받았는지 적어 두고, 다음에는 그 뒤의 것만 받아요.",
           K.idea("책을 읽다 덮을 때 책갈피를 꽂아 두면, 다음 날 처음부터 다시 읽지 않아도 돼요.", "수집도 같아요. 마지막으로 받은 기록의 시각을 파일에 적어 두고, 다음에는 그보다 뒤의 것만 받아요. 이 표시를 <b>watermark</b>라고 해요.")
           + "<p>매번 전부 다시 받는 방식을 <b>Full Load</b>, 새 것만 받는 방식을 <b>증분 수집</b>(Incremental Load)이라고 해요. 데이터가 작으면 전부 받는 쪽이 간단하고 안전해요. 커지면 증분이 필요해요.</p>"
           + K.result("s4")
           + "<p>여기서는 파일을 다 읽고 골라냈지만, API라면 이 시각을 조건으로 보내서(<code>starttime=…</code>) 처음부터 새 것만 받아요.</p>"
           + K.code_table([("r[\"borrowed_at\"] > last", "표시보다 뒤인 것만"), ("STATE.write_text(…)", "이번에 받은 것 중 가장 늦은 시각을 새 표시로. 새 것이 없으면 그대로 둬요")])
           + K.try_("표시 옮기기와 저장의 순서를 바꾸면 무슨 일이 생길까요?", "t4"), "s4"),
    K.step(5, names[5], "해석하기 전에 받은 바이트를 그대로 저장해요. ①의 <code>collect</code> 안에 한 줄을 끼워 넣어요.",
           K.idea("사진 보정을 하기 전에 원본을 따로 두는 것과 같아요. 보정을 망쳐도 다시 찍으러 가지 않아도 돼요.", "수집에서는 해석 코드가 틀렸거나 출처가 이상한 걸 보냈을 때 원본이 필요해요. 다시 받으려고 하면 그 사이 출처의 내용이 바뀌었을 수 있거든요.")
           + "<p>끼워 넣는 <b>자리</b>가 중요해요. <code>parse</code>보다 앞이어야 해요. 뒤에 두면 정작 원본이 필요한 순간, 곧 해석하다 실패했을 때 남지 않아요.</p>"
           + K.result("s5")
           + K.code_table([("(OUT / f\"{name}.raw\").write_bytes(data)", "글자로 바꾸지 않은 바이트 그대로 저장")]), "s5"),
]
practice = [
    ("매일 정해진 시각에 돌리기", "이 코드는 한 번 돌리는 일만 해요. 매일 돌리는 건 cron, Windows 작업 스케줄러, Airflow 같은 도구에 맡겨요. Airflow는 순서, 재시도, 실행 기록까지 맡아 줘요. 0건과 실패를 가르는 기준이나 원본 보관은 도구를 써도 직접 정해서 짜야 해요."),
    ("외부 없이 시험하기", "이 예제처럼 <code>fetch</code>만 저장해 둔 파일을 읽게 바꾸면, 인터넷 없이도 나머지 코드를 그대로 시험할 수 있어요."),
    ("출처에 접속이 안 될 때", "<code>requests</code>로 받는다면 연결 오류와 4xx, 5xx 응답도 failed로 적어요. <code>raise_for_status()</code>와 <code>except requests.RequestException</code>을 ②에 더해요. 잠깐 끊긴 거라면 몇 번 다시 시도해요(<a href=\"api-collection.html\">API로 수집하기</a>)."),
    ("실행마다 폴더 나누기", "<code>out/20261218_0900/</code>처럼 실행 시각으로 폴더를 만들면 어제 결과를 덮어쓰지 않아요. 단, ④의 표시 파일은 실행끼리 이어져야 하니 그 밖에 둬요."),
    ("기록에 더 적을 것", "출처 주소와 조건, 받은 시각, 원본 경로, 이용 조건(라이선스, 출처 표시). API 키나 개인정보는 적지 않아요."),
    ("원본이 그대로인지 확인하기", "저장할 때 <code>hashlib.sha256(data).hexdigest()</code>로 지문을 만들어 기록에 적어 둬요. 나중에 파일로 다시 계산해서 같으면 그대로, 다르면 누가 고쳤거나 깨진 거예요."),
    ("표시(watermark)로 놓치는 것", "늦게 도착한 기록이 예전 시각을 달고 오거나, 표시와 똑같은 시각의 기록이 나중에 더 생기면 놓쳐요. 조금 겹치게(예: 10분 전부터) 받고 고유 번호로 중복을 지워요. 내용이 고쳐진 기록까지 받으려면 만든 시각이 아니라 수정 시각(<code>updated_at</code>)을 써요. 받은 걸 DB에 겹치지 않게 넣는 방법은 <a href=\"upsert.html\">바뀐 데이터만 DB에 반영하기</a>에서 다뤄요."),
]
libs = [("①", "<code>Path.read_bytes()</code>, <code>csv.DictReader()</code>, <code>json.loads()</code>", "받기, CSV와 JSON 읽기"),
        ("①③", "<code>json.dumps(ensure_ascii=False, indent=2)</code>, <code>Path.write_text()</code>", "결과와 기록 저장"),
        ("④", "<code>Path.exists()</code>, <code>Path.read_text()</code>", "지난번 표시 읽기"),
        ("⑤", "<code>Path.write_bytes()</code>", "원본 그대로 저장")]
K.build(ROOT / "topics" / "backend" / "collection-pipeline.html", title="수집 파이프라인", h1="수집 파이프라인: 여러 출처를 매일 모으기", track="백엔드", crumb="백엔드 &gt; 데이터 수집",
        one_line="수집의 핵심은 <b>받기, 확인, 저장</b> 셋이에요. 여러 출처를 매일 모으려면 여기에 <b>실패해도 계속하기, 상태 기록, 새 것만 받기, 원본 보관</b>을 몇 줄씩 붙여요.",
        why=why, whole=whole, steps=steps, code_file="examples/pipeline/collect_pipeline.py", practice=practice, libs=libs,
        libs_note="모두 Python 표준 라이브러리예요. <code>fetch</code>, <code>parse</code>, <code>save</code>, <code>collect</code>, <code>collect_new</code>는 이 파일 안에서 정의한 함수예요.",
        next_rows=[("<a href=\"api-collection.html\">API로 수집하기</a>", "<code>fetch</code> 자리에 들어갈 진짜 요청"), ("<a href=\"data-formats.html\">데이터 형식</a>", "<code>parse</code>가 읽을 수 있는 형식 늘리기"), ("<a href=\"upsert.html\">바뀐 데이터만 DB에 반영하기</a>", "모은 것을 DB에 넣기")],
        sources=["다루는 범위: 2부 Day01 (2026-12-18) Data Acquisition &amp; Collection 중 수집 파이프라인, 검증 상태, 실행 기록(Provenance), 증분 수집, 원본 보존. 실행 모드(live, snapshot, offline), 해시, 실행 폴더는 🛠️ 실제로 할 때에 줄여서 정리했어요",
                 "데이터: <code>examples/pipeline/sources/</code> (이 노트용으로 만든 가상의 가람 도서관 자료)",
                 "결과 값: <code>tools/pages/collection_pipeline.py</code>가 코드를 단계별로 실제 실행해 만든 <code>topics/backend/collection-pipeline-data.js</code>",
                 "공식 문서: <a href=\"https://docs.python.org/3/library/csv.html\" target=\"_blank\">csv</a>, <a href=\"https://docs.python.org/3/library/json.html\" target=\"_blank\">json</a>, <a href=\"https://docs.python.org/3/library/hashlib.html\" target=\"_blank\">hashlib</a>, <a href=\"https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html\" target=\"_blank\">Airflow Tasks</a>"])
print("ok", n_lines)
