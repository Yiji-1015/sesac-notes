"""백엔드 > 데이터 수집 > 수집 파이프라인 (2부 Day01 2026-12-18).
실행: C:/practice_assignment/.venv/Scripts/python.exe tools/pages/collection_pipeline.py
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
wd = S.workdir(EX)
ns = S.run(code, 7, wd, filename=FILE)
c = lambda s: f"<code>{escape(str(s))}</code>"  # noqa: E731
SRC = EX / "sources"
outs = {}

# ---------- 왜 ----------
cfg = ns["CONFIG"]
outs["sources"] = S.table("이번에 모을 출처 4개", ["이름", "가져오는 곳", "들어 있는 것"], [
    ["loans", c("sources/loans_1217.csv"), "대출 기록 3건"],
    ["visits", c("sources/visits_1225.json"), "휴관일이라 <code>items</code>가 빈 목록"],
    ["reviews", c("sources/reviews.json"), "받다가 끊겨서 중간에 잘린 JSON"],
    ["weather", "Open-Meteo 날씨 API", "이 실행 환경은 외부로 나갈 수 없어요"],
], ["처음 셋은 이 노트용 가상의 가람 도서관 자료이고, 앞에서 이미 받아 둔 파일(snapshot)이에요."])
done, crash = [], None
for s in cfg["sources"]:
    try:
        if "path" not in s:
            raise ConnectionError("외부 연결 없음")
        b = (SRC.parent / s["path"]).read_bytes()
        json.loads(b) if s["kind"] == "json" else b.decode()
        done.append(s["name"])
    except Exception as e:  # noqa: BLE001
        crash = (s["name"], type(e).__name__)
        break
S.claim(done == ["loans", "visits"] and crash == ("reviews", "JSONDecodeError"), "단순 반복은 reviews에서 멈춘다")
outs["why"] = S.box("출처를 차례로 읽기만 하는 반복문을 돌리면", [
    (f"읽은 출처 → {done}", 1), (f"멈춘 곳 → {crash[0]}: {crash[1]}", 2, "bad"), ("weather → 시도도 안 함", 3, "bad"),
], ["visits는 0건인데 오류가 없어서, 반복문은 \"잘 읽었다\"와 구분하지 못해요.",
    "잘린 JSON에서 프로그램 전체가 멈췄어요. 앞에서 받은 loans도 어디에 무엇이 남았는지 기록이 없어요.",
    "외부에 못 나가는 환경인지, 실패한 건지, 원래 0건인지 아무 흔적이 없어요."])

# ---------- ① ----------
outs["s1"] = S.box("① 만들어진 실행 폴더", [
    (f"RUN → out/runs/{cfg['run_id']}/", 1), ("  config.json", 2, "newf"), ("  raw/", 3),
], ["실행마다 폴더 하나예요. 다음 실행이 이전 결과를 덮어쓰지 않아요.", "이번 실행이 어떤 설정으로 돌았는지 결과 옆에 함께 남겨요.", "받은 원본이 들어갈 곳이에요(③)."])

# ---------- ② ----------
w = ns["collect"](cfg["sources"][3])
S.claim(w["status"] == "not_run" and w["count"] is None, "② 외부 연결이 없으면 not_run")
outs["s2"] = S.box("② collect(weather)", [f"{k} → {v!r}" for k, v in w.items()],
                   ["실패(<code>failed</code>)가 아니라 <b>안 함</b>(<code>not_run</code>)이에요. 고칠 것은 API가 아니라 실행 환경이에요. 모든 출처가 같은 일곱 칸을 돌려주니, 출처가 늘어도 결과를 한 표로 모을 수 있어요."])

# ---------- ③④ ----------
rows = ns["rows"]
by = {r["source"]: r for r in rows}
S.claim(by["visits"]["count"] == 0 and by["reviews"]["count"] is None and by["reviews"]["raw_path"], "④ 0건과 None, 실패해도 원본은 남음")
outs["s3"] = S.table("③ raw/ 에 남은 원본", ["source", "raw_path", "sha256 (앞 16자리)"],
                     [[r["source"], c(r["raw_path"]), c(r["sha256"][:16] + "…")] for r in rows if r["raw_path"]],
                     ["잘린 <code>reviews.json</code>도 원본으로 남았어요. 왜 실패했는지 나중에 열어 볼 수 있어요. 받지 않은 weather는 원본이 없어요."])
outs["s4"] = S.table("④ 출처별 결과 (rows)", ["source", "mode", "status", "count", "reason"],
                     [[r["source"], r["mode"], f"<b>{r['status']}</b>", c(r["count"]), r["reason"] or ""] for r in rows],
                     ["visits의 <code>0</code>은 \"확인해 보니 0건\", reviews의 <code>None</code>은 \"몇 건인지 모름\"이에요. 둘을 같은 0으로 적으면 실패가 빈 날로 숨어요.",
                      "잘린 JSON은 예외를 잡아 <code>failed</code>로 적고, 다음 출처로 넘어갔어요. 한 출처의 실패가 전체를 멈추지 않아요."])

# ---------- ⑤ ----------
ov = ns["overall"]
mf = json.loads((wd / "out" / "runs" / cfg["run_id"] / "manifest.json").read_text(encoding="utf-8"))
S.claim(mf["overall"] == "partial", "⑤ 이번 실행은 partial")
txt = json.dumps({**mf, "sources": mf["sources"][:1] + ["…"]}, ensure_ascii=False, indent=2).split("\n")
outs["s5"] = S.box("⑤ manifest.json (앞부분)", txt, [f"출처 {len(rows)}개 중 success {sum(r['status'] == 'success' for r in rows)}, empty {sum(r['status'] == 'empty' for r in rows)}, failed {sum(r['status'] == 'failed' for r in rows)}, not_run {sum(r['status'] == 'not_run' for r in rows)}이라 전체는 <code>{mf['overall']}</code>(일부만 받음)예요."])
cases = [("모두 success 또는 empty", ["success", "empty"]), ("하나라도 failed나 not_run", ["success", "failed", "not_run"]), ("받은 게 하나도 없음", ["failed", "not_run"])]
res = [ov([{"status": s} for s in st]) for _, st in cases]
S.claim(res == ["success", "partial", "incomplete"], "⑤ 세 경우")
outs["try_overall"] = S.table("overall()에 다른 결과를 넣어 보면", ["경우", "출처 상태", "overall"], [[n, ", ".join(st), f"<b>{r}</b>"] for (n, st), r in zip(cases, res)],
                              ["empty는 정상 결과라 success에 포함돼요. 전체 상태가 partial이면 다음 단계(전처리, 학습)에 넘기기 전에 사람이 확인해요."])

# ---------- ⑥ ----------
S.claim(ns["before"]["loans"] == "같음" and ns["after"]["loans"] == "바뀜", "⑥ 고친 원본만 바뀜")
outs["s6"] = S.table("⑥ verify 결과", ["source", "저장 직후", "loans_1217.csv에 한 줄 덧붙인 뒤"],
                     [[k, ns["before"][k], ("<span class=\"bad\">" + ns["after"][k] + "</span>") if ns["after"][k] == "바뀜" else ns["after"][k]] for k in ns["before"]],
                     ["한 줄만 덧붙였는데도 지문이 달라져서 바로 드러나요. 파일 이름, 크기, 수정 시각은 바뀌지 않게 고칠 수도 있지만 지문은 내용 전체로 계산해서 속일 수 없어요."])

# ---------- ⑦ ----------
r1, r2, r3 = ns["first_run"], ns["second_run"], ns["third_run"]
S.claim(r1[0] == ["L-0001", "L-0002", "L-0003"] and r2[0] == ["L-0004", "L-0005"] and r3[0] == [], "⑦ 증분")
outs["s7"] = S.table("⑦ 세 번 실행", ["실행", "읽은 파일", "그때의 watermark", "새로 받은 것"], [
    ["첫 번째", c("loans_1217.csv (3건)"), c(r1[1] or "(없음)"), c(r1[0])],
    ["두 번째", c("loans_1218.csv (5건)"), c(r2[1]), c(r2[0])],
    ["세 번째", c("loans_1218.csv (5건)"), c(r3[1]), c(r3[0])],
], ["처음에는 기준이 없어서 전부 받아요.", "하루 뒤 파일에는 5건이 있지만, 앞의 3건은 이미 받았으니 기준 시각 뒤의 2건만 받아요.", "같은 파일을 또 돌리면 새로 받을 게 없어요. 겹쳐 쌓이지 않아요."])

flow = [[1, "설정", "실행 폴더", "config.json"], [2, "수집기", "같은 모양의 행", "not_run"], [3, "원본", "raw + sha256", "실패해도 남김"], [4, "확인", "success / empty / failed", "0과 None"],
        [5, "manifest", "실행 전체 상태", "partial"], [6, "검증", "지문 다시 계산", "바뀜 찾기"], [7, "증분", "watermark", "새 것만"]]
outs["final"] = outs["s4"]
S.save(ROOT / "topics" / "backend" / "collection-pipeline-data.js", {"code": code, "names": names, "range": [1, 7], "outs": outs, "flow": flow, "env": f"Python {sys.version.split()[0]} (표준 라이브러리만)"})

why = f"""<p>수집 하나하나(<a href="api-collection.html">API</a>, <a href="web-collection.html">웹</a>, 파일)를 할 줄 알아도, 출처가 여러 개면 새 문제가 생겨요. 어떤 건 받고, 어떤 건 0건이고, 어떤 건 실패하고, 어떤 건 아예 시도하지 못해요. 이번에 모을 출처가 이렇다고 해 볼게요.</p>
{K.out("sources")}{K.out("why")}
<p><b>수집 파이프라인</b>은 여러 출처의 수집을 정해진 순서로 돌리고, 출처마다 <b>무엇을 받았고 어떤 상태인지</b>를 같은 모양으로 기록하는 흐름이에요. 이 기록(manifest)이 있어야 다음 단계(전처리, 학습)가 \"무엇을 믿고 써도 되는지\" 알 수 있어요.</p>
{K.table(["상태", "뜻", "count"], [
    ["<code>success</code>", "받았고, 내용도 확인했고, 1건 이상", "건수"],
    ["<code>empty</code>", "받았고 확인했는데 0건 (정상 결과)", "<code>0</code>"],
    ["<code>failed</code>", "시도했지만 못 받았거나, 받은 것이 기대한 모양이 아님", "<code>None</code> (모름)"],
    ["<code>not_run</code>", "환경이나 설정 때문에 시도하지 않음", "<code>None</code>"],
])}"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "출처 목록과 실행 조건을 설정 하나에 모으고, 실행마다 새 폴더를 만들어요.",K.idea("수집을 매일 돌리다 보면 \"어제 실행은 어떤 설정으로 돌았지?\"를 알아야 할 때가 와요. 설정이 코드 여기저기 흩어져 있으면 알 수 없어요.", "그래서 출처 목록과 실행 조건을 설정 하나에 모으고, 실행할 때마다 날짜와 시각이 붙은 새 폴더를 만들어요. 실행끼리 결과가 섞이지 않고, 폴더 하나가 실행 한 번의 기록이 돼요.")
           + 
           "<p>출처 주소, 조건, 실행 방식을 코드 여기저기가 아니라 <b>설정(config)</b> 한 곳에 둬요. 출처를 하나 늘릴 때 설정에 한 줄만 더하면 되고, 설정 파일을 결과와 같이 저장하면 나중에 같은 수집을 다시 돌릴 수 있어요.</p>"
           + K.table(["mode", "뜻"], [["<code>live</code>", "지금 외부에서 받기"], ["<code>snapshot</code>", "전에 받아 둔 원본을 다시 쓰기"], ["<code>offline</code>", "외부 없이 손으로 만든 예제로 흐름만 시험"]])
           + K.result("s1")
           + K.code_table([("CONFIG[\"run_id\"]", "실행 하나의 이름. 이 예제는 결과를 똑같이 만들려고 고정했어요"), ("CONFIG[\"network\"]", "이 실행에서 외부 연결이 되는지"),
                           ("shutil.rmtree(RUN, ignore_errors=True)", "연습용으로 같은 이름의 폴더를 지워요. 실제로는 실행마다 새 이름이라 지우지 않아요")]), "s1"),
    K.step(2, names[2], "출처마다 수집 방법은 달라도 결과는 같은 칸을 가진 행 하나로 돌려줘요.",K.idea("출처마다 받는 방법은 달라요. 어떤 곳은 API, 어떤 곳은 웹 페이지, 어떤 곳은 파일이에요.", "방법은 달라도 결과는 같은 칸(출처 이름, 받은 시각, 원본 위치, 상태 …)을 가진 행 하나로 돌려주게 약속해요. 그러면 뒤 단계(저장, 검사, 기록)는 출처가 늘어도 고칠 필요가 없어요. 콘센트 모양을 하나로 맞춰 두면 어떤 기기든 꽂을 수 있는 것과 같아요.")
           + 
           K.result("s2")
           + K.code_table([("new_row(src)", "모든 칸을 None으로 채운 빈 행. 출처가 달라도 칸이 같아요"), ("src[\"mode\"] == \"live\" and not CONFIG[\"network\"]", "외부가 필요한데 연결이 없으면 시도하지 않음"),
                         ("{**row, \"status\": …}", "기존 행을 복사해서 몇 칸만 바꾼 새 행")]), "s2"),
    K.step(3, names[3], "받은 바이트를 해석하기 전에 원본으로 저장하고 SHA-256 지문을 함께 적어요.",K.idea("받은 데이터를 바로 해석하고 원본은 버리면, 해석 코드에 버그가 있었을 때 다시 받는 수밖에 없어요. 그 사이 원본이 바뀌었거나 사라졌을 수도 있고요.", "그래서 해석하기 전에 받은 바이트 그대로 저장해요. 그리고 내용으로 만든 지문(<b>SHA-256</b> 해시)을 함께 적어요. 내용이 한 글자라도 바뀌면 지문이 완전히 달라져서, 나중에 원본이 그대로인지 확인할 수 있어요.")
           + 
           "<p>원본 저장은 확인(④)보다 먼저예요. 확인에서 실패해도 무엇을 받았는지 남아 있어야 원인을 볼 수 있거든요.</p>"
           + K.result("s3")
           + K.code_table([("hashlib.sha256(data).hexdigest()", "내용으로 만든 64자리 지문"), ("path.relative_to(RUN).as_posix()", "실행 폴더 기준 경로. 폴더를 옮겨도 기록이 맞아요")]), "s3"),
    K.step(4, names[4], "원본을 읽어 기대한 모양인지 보고, success, empty, failed 중 하나로 정해요.",K.idea("요청이 성공(HTTP 200)했다고 데이터가 제대로 온 건 아니에요. 빈 목록이 오거나, 오류 안내 페이지가 200으로 오기도 해요.", "그래서 원본을 열어 기대한 모양인지 확인하고 세 가지로 나눠요. 기대한 데이터가 있으면 <b>success</b>, 모양은 맞는데 비어 있으면 <b>empty</b>, 모양이 틀리거나 받지 못했으면 <b>failed</b>. empty와 failed를 나눠야 \"오늘은 새 글이 없다\"와 \"수집이 고장 났다\"를 구별해요.")
           + 
           K.result("s4")
           + K.code_table([("csv.DictReader(io.StringIO(text))", "CSV 글자를 행마다 사전으로"), ("json.loads(data)[src[\"list_key\"]]", "JSON에서 이 출처의 데이터 자리"),
                         ("except (…, json.JSONDecodeError, KeyError)", "읽을 수 없거나 자리가 없으면 실패로 적고 다음으로")]), "s4"),
    K.step(5, names[5], "출처별 결과와 실행 전체의 상태를 manifest.json 하나로 남겨요.",K.idea("실행이 끝나면 \"무엇을 받았고, 무엇이 실패했나\"를 한눈에 알아야 해요. 폴더를 하나하나 열어 보지 않고요.", "<b>manifest</b>는 실행 한 번의 영수증이에요. 출처마다 상태, 원본 파일 위치, 지문을 적고, 실행 전체의 상태(모두 성공, 일부 실패 …)도 적어요. 다음 단계 프로그램은 이 파일 하나만 읽으면 돼요.")
           + 
           "<p><b>manifest</b>는 \"이번 실행에서 무엇이 어디에 어떤 상태로 있는지\"의 목록이에요. 다음 단계는 폴더를 뒤지는 대신 이 파일을 읽고, <code>success</code>와 <code>empty</code>만 가져가요.</p>"
           + K.result("s5")
           + K.code_table([("states <= {\"success\", \"empty\"}", "모든 상태가 이 둘 중 하나인지 (집합의 부분집합)")])
           + K.try_("다른 결과 조합이면 전체 상태는?", "try_overall"), "s5"),
    K.step(6, names[6], "저장된 원본의 지문을 다시 계산해 manifest의 지문과 비교해요.",K.idea("저장해 둔 원본이 나중에 그대로인지 어떻게 알까요? 누가 실수로 고쳤거나 파일이 깨졌을 수 있어요.", "③에서 적어 둔 지문과, 지금 파일로 다시 계산한 지문을 비교해요. 같으면 그대로이고, 다르면 바뀐 거예요. 택배 상자의 봉인 스티커를 확인하는 것과 같아요.")
           + 
           K.result("s6")
           + K.code_table([("now == r[\"sha256\"]", "지금 파일의 지문이 저장 때와 같은지")]), "s6"),
    K.step(7, names[7], "지난번에 어디까지 받았는지(watermark)를 저장해 두고, 다음에는 그 뒤의 것만 받아요.",K.idea("매번 처음부터 전부 받으면 시간도 오래 걸리고 상대 서버에도 부담이에요.", "<b>watermark</b>는 \"지난번에 여기까지 받았다\"는 표시(예: 마지막 글의 시각이나 번호)예요. 저장해 두고, 다음 실행에서는 그 뒤의 것만 요청해요. 책갈피를 꽂아 두고 다음엔 거기서부터 읽는 셈이에요. 실제로는 받은 걸 다 저장한 뒤에 표시를 옮겨야, 중간에 실패해도 빠뜨리지 않아요.")
           + 
           "<p>매번 전부 다시 받는 것(Full Load)은 간단하지만 느리고, 이미 받은 것과 겹쳐요. <b>증분 수집</b>(Incremental Load)은 \"마지막으로 받은 시각\" 같은 기준(<b>watermark</b>)을 남겨 두고 그 뒤의 것만 받아요. API라면 이 기준을 조건(<code>starttime=…</code>, <code>$where=updated_at &gt; …</code>)으로 보내요.</p>"
           + K.result("s7")
           + K.code_table([("rec[\"borrowed_at\"] > last", "기준 시각보다 뒤인 것만"), ("state.json", "다음 실행이 읽을 기준. 새로 받은 게 있을 때만 앞으로 옮겨요")]), "s7"),
]
practice = [
    ("실행 이름", "보통 실행 시각(<code>datetime.now().strftime(\"%Y%m%d_%H%M%S\")</code>)으로 지어요. 같은 이름이 있으면 덮어쓰지 말고 멈춰요."),
    ("기록할 것", "출처 주소와 조건, 받은 시각, HTTP 상태, 건수, 원본 경로, 지문, 이용 조건(라이선스, 출처 표시). 키나 개인정보는 기록에 넣지 않아요(<a href=\"api-collection.html\">API로 수집하기</a>)."),
    ("watermark의 함정", "같은 시각에 여러 건이 생기거나, 늦게 도착한 기록이 예전 시각을 달고 오면 놓쳐요. 기준을 조금 겹치게 잡고(예: 마지막 시각 10분 전부터) 고유 번호로 중복을 지워요. 수정된 기록까지 받으려면 생성 시각이 아니라 수정 시각(<code>updated_at</code>)을 기준으로 해요."),
    ("정기 실행", "매일 같은 시각에 돌리려면 cron, Windows 작업 스케줄러, Airflow 같은 도구가 실행을 맡고, 파이프라인 코드는 이 쪽의 흐름 그대로예요."),
    ("partial일 때", "실패한 출처만 다시 돌릴 수 있게, 출처마다 따로 실행할 수 있는 구조로 만들어요."),
]
libs = [("①", "<code>Path.mkdir(parents=True)</code>, <code>shutil.rmtree()</code>", "폴더 만들기, 지우기"),
        ("③⑥", "<code>hashlib.sha256().hexdigest()</code>", "지문"),
        ("④⑦", "<code>csv.DictReader()</code>, <code>io.StringIO()</code>, <code>json.loads()</code>", "CSV, JSON 읽기 (표준 라이브러리)"),
        ("⑤", "<code>json.dumps(ensure_ascii=False, indent=2)</code>", "사람이 읽을 수 있는 JSON으로 저장")]
K.build(ROOT / "topics" / "backend" / "collection-pipeline.html", title="수집 파이프라인", h1="수집 파이프라인: 여러 출처를 모으고 기록하기", track="백엔드", crumb="백엔드 &gt; 데이터 수집",
        one_line="여러 출처를 수집할 때는 출처마다 <b>같은 모양의 결과</b>(상태, 건수, 원본 경로, 지문)를 남기고, 실행 전체를 <b>manifest</b>로 기록해요. 0건과 실패와 안 함을 구분하고, 다음에는 새로 생긴 것만 받아요.",
        why=why, whole=whole, steps=steps, code_file="examples/pipeline/collect_pipeline.py", practice=practice, libs=libs,
        libs_note="<code>collect</code>, <code>save_raw</code>, <code>validate</code>, <code>overall</code>, <code>verify</code>, <code>incremental</code>은 이 파일 안에서 정의한 함수예요.",
        next_rows=[("<a href=\"api-collection.html\">API로 수집하기</a>", "출처 하나를 제대로 받는 법"), ("<a href=\"data-formats.html\">데이터 형식</a>", "받은 파일을 여는 법")],
        sources=["다루는 범위: 2부 Day01 (2026-12-18) Data Acquisition &amp; Collection 중 수집 파이프라인, 실행 모드(live, snapshot, offline), 출처 기록(Provenance), 원본 보존과 해시, 검증 상태, 증분 수집",
                 "데이터: <code>examples/pipeline/sources/</code> (이 노트용으로 만든 가상의 가람 도서관 자료)",
                 "결과 값: <code>tools/pages/collection_pipeline.py</code>가 코드를 단계별로 실제 실행해 만든 <code>topics/backend/collection-pipeline-data.js</code>",
                 "공식 문서: <a href=\"https://docs.python.org/3/library/hashlib.html\" target=\"_blank\">hashlib</a>, <a href=\"https://docs.python.org/3/library/csv.html\" target=\"_blank\">csv</a>, <a href=\"https://dev.socrata.com/docs/queries/where.html\" target=\"_blank\">Socrata $where</a>"])
print("ok")
