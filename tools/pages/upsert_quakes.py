"""백엔드 > 데이터베이스 > 바뀐 데이터만 DB에 반영하기 (2부 Day04 2026-12-23).
examples/upsert/sync_quakes.py 를 노트 전용 DB에서 단계별로 실제 실행한다 (tools/notes_pg.py, 비밀번호는 출력하지 않음).
실행: NOTES_PG_ENV=<.env 경로> practice_assignment/.venv/Scripts/python.exe tools/pages/upsert_quakes.py   (20초쯤, PostgreSQL 15 이상)
핵심 질문: 매일 다시 받는 파일에서 새로 생기거나 바뀐 것만 DB에 반영하려면?
"""
import statistics
import sys
import time
from html import escape as E
from importlib.metadata import version
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import notes_pg  # noqa: E402
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402

import psycopg  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ROOT = K.ROOT
EX = ROOT / "examples" / "upsert"
FILE = "sync_quakes.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
outs = {}
INS = "INSERT INTO quakes (id, time, mag, place, depth_km) VALUES (%s, %s, %s, %s, %s)"
Q = "SELECT id, mag, place, depth_km FROM quakes WHERE id = %s"


def at(k, patch=None):
    notes_pg.fresh()
    return S.run(code, k, S.workdir(EX), patch=patch, filename=FILE)


def failing(conn, fn):
    """fn이 내는 DB 오류의 이름과 첫 줄. 되돌린 뒤 돌려준다."""
    try:
        fn()
    except psycopg.Error as e:
        conn.rollback()
        return type(e).__name__, notes_pg.scrub(str(e).splitlines()[0])
    raise AssertionError("오류가 나야 하는데 성공했어요")


try:
    # ---------- ① ----------
    ns = at(1)
    conn = ns["conn"]
    server = conn.execute("SHOW server_version").fetchone()[0].split()[0]
    n1 = ns["first"]
    head = (EX / "data" / "yesterday.csv").read_text(encoding="utf-8").splitlines()[:3]
    outs["s1"] = S.box("① 파일의 앞부분과 넣은 행 수", [*head, "…", (f"first → {n1}", 1)], ["COPY가 넣은 행 수예요. 파일의 제목 줄은 빼고 셌어요."])

    # 넣는 방법 셋의 시간: 같은 2만 행
    N = 20000
    base = conn.execute("SELECT id, time, mag, place, depth_km FROM quakes ORDER BY id").fetchall()
    many = [(f"{r[0]}_{i}", *r[1:]) for i in range(N // len(base) + 1) for r in base][:N]

    def one_by_one(cur):
        for r in many:
            cur.execute(INS, r)

    def by_many(cur):
        cur.executemany(INS, many)

    def by_copy(cur):
        with cur.copy("COPY quakes (id, time, mag, place, depth_km) FROM STDIN") as cp:
            for r in many:
                cp.write_row(r)

    took = {f.__name__: [] for f in (one_by_one, by_many, by_copy)}
    for _ in range(5):  # 번갈아 다섯 번
        for f in (one_by_one, by_many, by_copy):
            conn.execute("TRUNCATE quakes")
            conn.commit()
            t = time.perf_counter()
            with conn.cursor() as cur:
                f(cur)
            conn.commit()
            took[f.__name__].append(time.perf_counter() - t)
            assert conn.execute("SELECT count(*) FROM quakes").fetchone()[0] == N
            conn.commit()
    med = {k: statistics.median(v) for k, v in took.items()}
    S.claim(max(took["by_copy"]) < min(took["by_many"]) and max(took["by_many"]) < min(took["one_by_one"]), "① 다섯 번 모두 COPY < executemany < 한 줄씩")
    ratio = med["one_by_one"] / med["by_copy"]
    outs["speed"] = S.table(f"같은 {N:,}행을 넣는 데 걸린 시간 (다섯 번의 중앙값)", ["방법", "보내는 방식", "시간"], [
        ["<code>execute</code>를 반복", "한 행 보내고 답을 받은 뒤 다음 행", f"<span class=\"bad\">{med['one_by_one']:.2f}초</span>"],
        ["<code>executemany</code>", "답을 기다리지 않고 INSERT를 이어서 보냄", f"{med['by_many']:.2f}초"],
        ["<code>COPY</code>", "INSERT 문 없이 값만 한 줄기로 보냄", f"<span class=\"newf\">{med['by_copy']:.2f}초</span>"]],
        [f"COPY가 한 줄씩보다 {ratio:.0f}배쯤 빨랐어요. 세 방법 모두 마지막에 한 번만 확정(commit)했어요.",
         "DB가 같은 PC에 있을 때의 값이에요. DB가 다른 서버에 있으면 답을 기다리는 시간이 길어서 한 줄씩 넣기가 더 불리해요."])
    conn.close()

    # ---------- 왜 / ② ----------
    ns = at(1)
    conn = ns["conn"]
    today = ns["DATA"] / "today.csv"
    dup = failing(conn, lambda: ns["copy_csv"]("quakes", today))
    S.claim(dup[0] == "UniqueViolation", "왜: 그대로 또 넣으면 기본 키 충돌")
    rows_today = [r.split(",")[0] for r in today.read_text(encoding="utf-8").splitlines()[1:]]
    conn.execute("CREATE TEMP TABLE s (LIKE quakes INCLUDING ALL)")
    ns["copy_csv"]("s", today)
    nothing = conn.execute("INSERT INTO quakes SELECT * FROM s ON CONFLICT DO NOTHING").rowcount
    old_mag = conn.execute(Q, ("us6000m0xm",)).fetchone()[1]
    new_mag = conn.execute("SELECT mag FROM s WHERE id = 'us6000m0xm'").fetchone()[0]
    S.claim(nothing == 22 and str(old_mag) == "6.0" and str(new_mag) == "6.2", "왜: DO NOTHING은 6.0을 그대로 둔다")
    conn.rollback()
    outs["why"] = S.table("어제 넣은 표에 오늘 파일을 또 넣으면", ["방법", "결과", "문제"], [
        ["그대로 <code>COPY</code>", f"<span class=\"bad\">{dup[0]}</span>", "이미 있는 지진이 하나라도 있으면 전부 취소돼요"],
        ["<code>ON CONFLICT DO NOTHING</code>", f"새 지진 {nothing}건이 들어감", f"<span class=\"bad\">고친 값이 반영되지 않아요.</span> 오늘 파일의 규모는 {new_mag}인데 DB는 {old_mag} 그대로예요"],
        ["표를 비우고 다시 넣기", f"{len(rows_today)}건 모두 최신", "무엇이 바뀌었는지 모르고, 표가 클수록 오래 걸려요. 다른 표가 이 표를 가리키면 비울 수 없어요"]])

    ns = at(2)
    conn = ns["conn"]
    staged = ns["staged"]
    kept = conn.execute("SELECT count(*) FROM quakes").fetchone()[0]
    S.claim(staged == 178 and kept == n1, "② 임시 표에만 들어감")
    outs["s2"] = S.box("② 두 표의 행 수", [(f"staging → {staged}", 1), (f"quakes  → {kept}", 2)], ["오늘 파일이 모두 들어왔어요.", "본 표는 아직 어제 그대로예요. 여기서 멈춰도 잃는 게 없어요."])
    bad = today.read_bytes().replace(b",7.5,", b",,", 1)
    dupe = today.read_bytes() + today.read_bytes().splitlines(keepends=True)[1]
    swapped = today.read_bytes().replace(b"id,time,mag,place,depth_km", b"id,time,depth_km,place,mag", 1)
    conn.commit()
    tries = []
    for label, content in [("규모가 빈 행이 하나 있다", bad), ("같은 지진이 두 번 있다", dupe), ("제목 줄의 순서가 바뀌었다", swapped)]:
        p = ns["DATA"] / "broken.csv"
        p.write_bytes(content)
        conn.execute("TRUNCATE staging")
        name, msg = failing(conn, lambda: ns["copy_csv"]("staging", p))
        tries.append([label, f"<b>{name}</b>", E(msg)])
    S.claim(conn.execute("SELECT count(*) FROM quakes").fetchone()[0] == n1, "② 잘못된 파일은 본 표에 닿지 않음")
    S.claim([t[1] for t in tries][:2] == ["<b>NotNullViolation</b>", "<b>UniqueViolation</b>"], "② 오류 종류")
    outs["try_bad"] = S.table("잘못된 파일 세 가지를 staging에 넣으면", ["파일", "오류", "DB의 메시지"], tries,
                              [f"세 번 모두 임시 표에서 멈췄고, 본 표는 {n1}행 그대로예요. <code>INCLUDING ALL</code>로 본 표의 규칙까지 복사했기 때문이에요."])
    conn.close()

    # ---------- ③ ----------
    ns = at(3)
    conn, plan = ns["conn"], ns["plan"]
    S.claim(plan == {"신규": 22, "변경": 4, "그대로": 152} and sum(plan.values()) == staged, "③ 나눈 수")
    changed = conn.execute("""SELECT s.id, q.mag, s.mag, q.place, s.place, q.depth_km, s.depth_km FROM staging s JOIN quakes q USING (id)
                              WHERE (s.time, s.mag, s.place, s.depth_km) IS DISTINCT FROM (q.time, q.mag, q.place, q.depth_km) ORDER BY id""").fetchall()
    show = lambda a, b: E(str(a)) if a == b else f"<span class=\"bad\">{E(str(a))}</span> → <span class=\"newf\">{E(str(b))}</span>"  # noqa: E731
    outs["s3"] = S.box("③ plan", [(f"신규 {plan['신규']}, 변경 {plan['변경']}, 그대로 {plan['그대로']}", 1)], [f"모두 더하면 오늘 파일의 {staged}행이에요. 손댈 행은 {plan['신규'] + plan['변경']}개뿐이에요."])
    outs["s3b"] = S.table("③ 변경으로 나온 네 건 (DB의 값 → 오늘 파일의 값)", ["id", "규모", "위치", "깊이(km)"], [[E(r[0]), show(r[1], r[2]), show(r[3], r[4]), show(r[5], r[6])] for r in changed])
    conn.close()

    # ---------- ④ ----------
    ns = at(4)
    conn = ns["conn"]
    S.claim(ns["written"] == plan["신규"] + plan["변경"] and ns["again"] == 0, "④ 26행만 쓰고, 다시 하면 0행")
    after = conn.execute(Q, ("us6000m0xm",)).fetchone()[1]
    S.claim(after == new_mag, "④ 규모가 고쳐짐")
    outs["s4"] = S.box("④ Upsert가 쓴 행 수", [(f"written → {ns['written']}", 1), (f"again   → {ns['again']}", 2), (f"us6000m0xm의 규모 → {after}", 3)],
                       [f"신규 {plan['신규']} + 변경 {plan['변경']}이에요. ③에서 센 수와 같아요.", "같은 파일을 또 반영하면 쓸 게 없어요. 도중에 끊겨서 다시 실행해도 결과가 같아요(<b>멱등성</b>).", f"{old_mag}에서 고쳐졌어요."])
    conn.close()
    src = "\n".join(c_["t"] for c_ in code)
    where = src[src.index("    WHERE (q.time, q.mag, q.place, q.depth_km)\n"):src.index('"""\nwritten')]
    ns = at(4, patch=[("\n" + where, "")])
    S.claim(ns["written"] == staged and ns["again"] == staged, "④ WHERE가 없으면 매번 모두 다시 씀")
    outs["try_where"] = S.box("마지막 WHERE를 빼면", [(f"written → {ns['written']}", 1, "bad"), (f"again   → {ns['again']}", 1, "bad")],
                              [f"저장된 값은 똑같이 맞지만, 그대로인 {plan['그대로']}건까지 다시 써요. <code>loaded_at</code>도 모두 지금 시각이 되어서, 언제 바뀐 행인지 알 수 없게 돼요."])
    ns["conn"].close()

    # ---------- ⑤ ----------
    ns = at(5)
    conn = ns["conn"]
    final = conn.execute("SELECT count(*) FROM quakes").fetchone()[0]
    S.claim(len(ns["gone"]) == 1 and ns["gone"][0][0] == "demo0001" and not ns["diff"] and final == staged, "⑤ 사라진 한 건, 차이 0")
    fresh_rows = conn.execute("SELECT count(*) FROM quakes WHERE loaded_at = (SELECT max(loaded_at) FROM quakes)").fetchone()[0]
    S.claim(fresh_rows == ns["written"], "⑤ loaded_at이 새로 찍힌 행")
    g = ns["gone"][0]
    outs["s5"] = S.box("⑤ 대조 결과", [(f"gone → {g[0]}, 규모 {g[1]}, {g[2]}", 1), (f"diff → {len(ns['diff'])}행", 2), (f"quakes의 행 수 → {final}", 3)],
                       ["어제는 있었는데 오늘 파일에는 없는 지진이에요. Upsert는 넣고 고치기만 해서, 지우는 일은 따로 해야 해요.",
                        "양쪽 표의 값이 완전히 같아요.", f"오늘 파일의 {staged}건과 같아요. 이 중 <code>loaded_at</code>이 오늘인 행은 {fresh_rows}개예요."])
    conn.close()
    # 건수만 비교하면 놓치는 경우: 값 하나를 못 고친 상태
    ns = at(4)
    conn = ns["conn"]
    conn.execute("DELETE FROM quakes WHERE id = 'demo0001'")
    conn.execute("UPDATE quakes SET mag = 6.0 WHERE id = 'us6000m0xm'")
    cnt = [conn.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for t in ("staging", "quakes")]
    C = "id, time, mag, place, depth_km"
    d = conn.execute(f"(SELECT {C} FROM staging EXCEPT SELECT {C} FROM quakes) UNION ALL (SELECT {C} FROM quakes EXCEPT SELECT {C} FROM staging)").fetchall()
    S.claim(cnt[0] == cnt[1] and len(d) == 2, "⑤ 건수는 같지만 값이 다르다")
    outs["try_count"] = S.box("규모 하나를 일부러 옛 값 6.0으로 되돌린 뒤", [f"행 수: staging {cnt[0]}, quakes {cnt[1]}  (같음)", *[(f"diff: {r[0]}, 규모 {r[2]}", i, "bad") for i, r in enumerate(d, 1)]],
                              ["오늘 파일에만 있는 값이에요.", "DB에만 있는 값이에요. 행 수는 같아서, 세기만 했다면 몰랐을 차이예요."])
    conn.close()
finally:
    notes_pg.drop()

flow = [[1, "첫 적재", "COPY", f"{n1}행"], [2, "임시 표에 받기", "staging", f"{staged}행"], [3, "비교", "신규, 변경, 그대로", f"{plan['신규']}, {plan['변경']}, {plan['그대로']}"],
        [4, "Upsert", "없으면 넣고 다르면 고침", f"{plan['신규'] + plan['변경']}행"], [5, "대조와 확정", "값까지 비교", "차이 0"]]
outs["final"] = S.table("하루치를 반영한 결과", ["오늘 파일의 행", "건수", "DB에 한 일"], [
    ["새로 생김", plan["신규"], "넣기"], ["값이 바뀜", plan["변경"], "고치기"], ["그대로", plan["그대로"], "건드리지 않음"], ["(파일에서 사라짐)", 1, "지우기"]])
env = ", ".join([f"Python {sys.version.split()[0]}", f"PostgreSQL {server}", f"psycopg {version('psycopg')}"])
S.save(ROOT / "topics" / "backend" / "upsert-data.js", {"code": code, "names": names, "range": [1, 5], "outs": outs, "flow": flow, "env": env})

why = f"""<p>밖에서 받은 자료는 한 번 넣고 끝나지 않아요. 다음 날 다시 받으면 새 행이 생기고, 어제 값이 고쳐지고, 취소된 행은 사라져요. 지진 기록도 분석이 끝나면 규모와 위치가 수정돼요.</p>
<p>이 쪽의 예제는 <b>지진 목록 파일 두 개</b>예요. <code>yesterday.csv</code>({n1}건)를 이미 넣은 DB에 <code>today.csv</code>({staged}건)를 반영해요. 오늘 파일은 실제 USGS 기록이고, 어제 파일은 거기서 몇 건을 일부러 바꿔 만든 거예요.</p>
<p>간단해 보이는 방법은 저마다 문제가 있어요.</p>
{K.out("why")}"""
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "표를 만들고 어제 파일을 COPY로 한 번에 넣어요.",
           K.idea("INSERT는 물건을 하나씩 건네고 매번 \"받았어요\"를 듣는 방식이에요. <b>COPY</b>는 상자째 넘기고 마지막에 한 번만 확인받아요. 그래서 많은 행을 넣을 때 빨라요.",
                  "대신 COPY에는 \"이미 있으면 고쳐라\" 같은 규칙을 붙일 수 없어요. 그래서 ②부터는 다른 방법이 더 필요해요.")
           + K.result("s1") + K.out("speed")
           + K.code_table([("FROM STDIN", "DB 서버의 파일이 아니라, 파이썬이 보내는 내용을 읽어요"), ("HEADER match", "첫 줄이 제목이고, 그 이름과 순서가 괄호 안의 열과 같아야 해요. 다르면 멈춰요 (PostgreSQL 15부터)"),
                           ("DEFAULT now()", "값을 주지 않으면 지금 트랜잭션이 시작된 시각")])),
    K.step(2, names[2], "오늘 파일을 본 표에 바로 넣지 않고, 똑같이 생긴 빈 표에 먼저 넣어요.",
           K.idea("택배를 받으면 바로 냉장고에 넣지 않고 식탁에 펼쳐 확인하죠. 그 식탁이 <b>Staging 표</b>예요. 잘못된 물건이 섞여 있어도 냉장고 안은 그대로예요.",
                  "DB 안에 들어온 다음이라, 어제 값과 비교하는 일도 SQL로 할 수 있어요.")
           + K.result("s2")
           + K.code_table([("CREATE TEMP TABLE", "이 접속에서만 보이고, 접속이 끝나면 사라지는 표"), ("LIKE quakes INCLUDING ALL", "열뿐 아니라 기본 키, NOT NULL, 기본값까지 복사해요")])
           + K.try_("잘못된 파일을 넣으면 어디서 멈출까?", "try_bad", hint="규모가 비었을 때, 같은 지진이 두 번 있을 때, 열 순서가 바뀌었을 때를 넣어 봤어요.")
           + K.more("ETL과 ELT", "받아서(Extract), 고쳐서(Transform), 넣는(Load) 흐름을 <b>ETL</b>이라고 해요. 파이썬에서 다 고친 뒤 DB에 넣는 방식이에요. 이 쪽처럼 먼저 DB에 넣고 SQL로 비교하고 고치면 순서가 바뀌어 <b>ELT</b>에 가까워요.",
                    "SQL로 하면 큰 표를 파이썬으로 꺼내 오지 않아도 돼요. 대신 다듬기 전의 원본이 DB에 들어가니, 개인정보처럼 넣으면 안 되는 열은 넣기 전에 빼야 해요.")),
    K.step(3, names[3], f"오늘 파일의 행마다 DB에 같은 id가 있는지, 있으면 값도 같은지 봐요. {plan['신규'] + plan['변경']}건만 손대면 돼요.",
           K.idea("출석부 두 장을 이름으로 맞춰 보는 일이에요. 어제 출석부에 없는 이름은 <b>신규</b>, 이름은 있는데 내용이 다르면 <b>변경</b>, 모두 같으면 <b>그대로</b>예요.",
                  "④가 이 구분을 스스로 하지만, 먼저 세어 두면 이상한 날을 알아챌 수 있어요. 평소 몇 건이던 변경이 갑자기 수백 건이면 파일의 단위나 형식이 바뀌었을 수 있어요.")
           + K.result("s3") + K.out("s3b")
           + K.code_table([("LEFT JOIN … q.id IS NULL", "오늘 파일은 모두 남기고, DB에 짝이 없으면 q 쪽이 NULL이에요"),
                           ("IS DISTINCT FROM", "\"다르다\"예요. <code>&lt;&gt;</code>와 달리 NULL도 값처럼 비교해요. <code>&lt;&gt;</code>는 한쪽이 NULL이면 참도 거짓도 아니라서 바뀐 행을 놓쳐요")])),
    K.step(4, names[4], f"문장 하나로 {ns['written']}건을 넣거나 고쳐요. 같은 파일을 또 반영해도 바뀌는 게 없어요.",
           K.idea("<b>Upsert</b>는 Update와 Insert를 합친 말이에요. \"이 id가 없으면 넣고, 있으면 고쳐 줘\"를 한 번에 부탁해요.",
                  "먼저 조회하고 INSERT나 UPDATE를 고르는 방법은, 그 사이에 다른 프로그램이 같은 id를 넣으면 실패해요. Upsert는 DB가 그 틈 없이 처리해요.")
           + K.result("s4")
           + K.code_table([("ON CONFLICT (id) DO UPDATE", "같은 id가 이미 있으면 오류 대신 아래 SET으로 고쳐요"), ("EXCLUDED.mag", "넣으려다 부딪힌 새 값. <code>q.mag</code>는 이미 저장된 값이에요"),
                           ("WHERE … IS DISTINCT FROM", "값이 정말 다를 때만 고쳐요"), (".rowcount", "실제로 넣거나 고친 행 수")])
           + K.try_("마지막 WHERE를 빼면 몇 행을 쓸까?", "try_where")),
    K.step(5, names[5], "오늘 파일에서 사라진 행을 지우고, 두 표의 값이 모두 같은지 확인한 다음에만 확정해요.",
           K.idea("이사가 끝나면 상자 수만 세지 않고 안에 든 것도 목록과 맞춰 보죠. 행 수가 같아도 값이 다를 수 있어요.",
                  "②부터 여기까지는 아직 확정(commit)하지 않은 한 묶음이에요. 대조에서 하나라도 다르면 멈추고, 접속이 닫히면서 모두 취소돼 DB는 어제 상태로 남아요. 트랜잭션은 <a href=\"postgres.html\">PostgreSQL 입문</a> ⑦에 있어요.")
           + K.result("s5")
           + K.code_table([("A EXCEPT B", "A에는 있고 B에는 없는 행. 한 방향만 보여서 양쪽을 다 해요"), ("UNION ALL", "두 결과를 이어 붙여요"), ("WHERE NOT EXISTS (…)", "staging에 같은 id가 없는 행만")])
           + K.try_("행 수만 세면 놓치는 것은?", "try_count")
           + "<p>지우기는 오늘 파일이 <b>전체 목록일 때만</b> 맞아요. 바뀐 것만 담긴 파일이라면 파일에 없는 행도 멀쩡한 행이에요.</p>"),
]
practice = [
    ("파일이 잘려서 왔다", "전체 목록이라고 믿고 지우면 멀쩡한 행이 사라져요. 지우기 전에 사라진 행의 비율을 보고, 평소보다 크면(예: 5% 넘게) 멈추고 사람이 확인해요."),
    ("지운 기록도 필요하다", "행을 지우는 대신 <code>deleted_at</code> 열에 시각을 적어요. 조회할 때는 <code>deleted_at IS NULL</code>인 행만 봐요. 옛 값까지 모두 남기려면 고치지 말고 판 번호를 붙여 새 행을 넣어요(<a href=\"indexing.html\">인덱싱</a>)."),
    ("파일이 너무 커서 매번 다 받기 어렵다", "마지막으로 받은 시각 뒤에 바뀐 것만 받아요(<b>Watermark</b>, <a href=\"collection-pipeline.html\">수집 파이프라인</a> ④). 이때는 사라진 행을 알 수 없으니, 가끔 전체를 받아 맞춰요."),
    ("상대 DB의 변경을 바로 따라가야 한다", "<b>CDC</b>(Change Data Capture)는 DB가 남기는 변경 기록에서 넣기, 고치기, 지우기를 차례로 읽어 와요. 지운 것도 알 수 있지만 따로 운영할 도구가 필요해요."),
    ("언제 돌릴까", "하루치를 모아 한 번에 처리하면 <b>Batch</b>, 생길 때마다 계속 처리하면 <b>Streaming</b>이에요. 결제 이상 탐지처럼 몇 초 안에 알아야 하는 일이 아니면 Batch가 만들고 고치기 쉬워요."),
    ("도구 이름이 헷갈린다", "<b>Airflow</b>는 정해진 시각과 순서로 작업을 실행하고, <b>Spark</b>는 큰 데이터를 여러 대가 나눠 계산하고, <b>Kafka</b>는 계속 생기는 이벤트를 쌓아 두고 전달해요. 하는 일이 달라서 함께 쓰기도 해요. 이 쪽의 코드는 Airflow가 매일 실행하는 작업 하나가 될 수 있어요."),
    ("저장소 이름이 헷갈린다", "<b>Data Lake</b>는 원본 파일을 그대로 모아 두는 곳, <b>Data Warehouse</b>는 회사 전체의 분석용으로 정리한 DB, <b>Data Mart</b>는 그중 한 팀이 쓰는 부분이에요."),
]
libs = [("①②", "<code>psycopg.connect</code>, <code>cursor.copy</code>, <code>copy.write</code>, <code>cursor.rowcount</code>", "접속, COPY로 보내기, 처리한 행 수 (psycopg)"),
        ("③", "<code>LEFT JOIN</code>, <code>CASE WHEN</code>, <code>IS DISTINCT FROM</code>", "짝 맞추기, 나누기, NULL까지 비교하기 (PostgreSQL)"),
        ("④⑤", "<code>INSERT … ON CONFLICT DO UPDATE</code>, <code>DELETE … RETURNING</code>, <code>EXCEPT</code>", "Upsert, 지운 행 돌려받기, 차이 찾기 (PostgreSQL)")]
K.build(ROOT / "topics" / "backend" / "upsert.html", title="바뀐 데이터만 DB에 반영하기", h1="바뀐 데이터만 DB에 반영하기: COPY, Staging, Upsert", track="백엔드", crumb="백엔드 &gt; 데이터베이스",
        one_line="다시 받은 파일은 <b>임시 표(Staging)</b>에 먼저 넣고, 어제와 비교해 <b>새로 생기거나 바뀐 행만 Upsert</b>해요. 값까지 대조한 뒤에 확정해요.",
        why=why, whole=whole, steps=steps, code_file="examples/upsert/sync_quakes.py", practice=practice, libs=libs, libs_note="<code>copy_csv</code>는 이 파일 안에서 정의한 함수예요.",
        next_rows=[("<a href=\"postgres.html\">PostgreSQL 입문</a>", "기본 키, 제약 조건, 트랜잭션"), ("<a href=\"collection-pipeline.html\">수집 파이프라인</a>", "파일을 받아 원본과 기록을 남기기"), ("<a href=\"indexing.html\">인덱싱</a>", "문서 조각과 벡터를 판 번호로 관리하기")],
        sources=["다루는 범위: 2부 Day04 (2026-12-23) ETL Data Pipeline 중 INSERT와 Batch와 COPY, Staging, Upsert, 증분 적재, 멱등성, 적재 후 검증, ETL과 ELT, CDC, 저장소와 도구의 역할",
                 "데이터: <code>examples/upsert/data/</code>. <code>today.csv</code>는 USGS FDSN Event API 응답(퍼블릭 도메인, 2024-01-01~2024-01-08, 규모 4.5 이상)에서 다섯 열을 옮겼어요. <code>yesterday.csv</code>는 <code>make_files.py</code>가 today.csv의 값을 일부러 바꿔 만든 연습용 파일이라, 실제로 그렇게 수정된 기록이 아니에요",
                 "결과 값: <code>tools/pages/upsert_quakes.py</code>가 실제 PostgreSQL에서 실행해 만든 <code>topics/backend/upsert-data.js</code>",
                 "공식 문서: <a href=\"https://www.postgresql.org/docs/current/sql-insert.html\" target=\"_blank\">PostgreSQL INSERT</a>, <a href=\"https://www.postgresql.org/docs/current/sql-copy.html\" target=\"_blank\">PostgreSQL COPY</a>, <a href=\"https://www.psycopg.org/psycopg3/docs/basic/copy.html\" target=\"_blank\">psycopg COPY</a>"])
print({k: round(v, 3) for k, v in med.items()}, tries, env)
