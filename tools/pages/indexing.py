"""백엔드 > 검색과 RAG > 인덱싱 (Day24 2026-11-19 중 저장과 검색).
노트 전용 DB(sesac_notes_lab)를 만들어 쓰고 마지막에 지운다 (tools/notes_pg.py, 비밀번호는 출력하지 않음).
실행: NOTES_PG_ENV=<.env 경로> HF_HUB_OFFLINE=1 python tools/pages/indexing.py
"""
import contextlib
import io
import sys
from html import escape
from importlib.metadata import version
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import notes_pg  # noqa: E402
import pagekit as K  # noqa: E402
import stepcode as S  # noqa: E402
import psycopg  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
EX = K.ROOT / "examples" / "ingest"
FILE = "index_docs.py"
code = S.parse((EX / FILE).read_text(encoding="utf-8"))
names = S.names(code)
outs = {}


def run(k, patch=None):
    with contextlib.redirect_stdout(io.StringIO()):
        return S.run(code, k, EX, patch, filename=FILE)


def line(body, word=None):
    ls = [x for x in body.splitlines() if x.strip()]
    return next((x for x in ls if word and word in x), ls[0])


def hl(s):
    s = escape(s)
    for d in ("14일", "21일"):
        s = s.replace(d, f'<b class="newf">{d}</b>')
    return s


def table(title, rows, notes, word="대출 기간"):
    return S.table(title, ["순위", "파일", "제목", "거리", "본문"], [[i + 1, f"<code>{f}</code>", escape(h or "(없음)"), f"{d:.3f}", hl(line(b, word))] for i, (f, h, b, d) in enumerate(rows)], notes)


count = lambda c: c.execute("SELECT count(*) FROM library_chunks WHERE file = 'guide.md'").fetchone()[0]  # noqa: E731

try:
    notes_pg.fresh()
    ns = run(3)
    conn, chunks, vectors, Q = ns["conn"], ns["chunks"], ns["vectors"], ns["Q"]
    pg = conn.execute("SHOW server_version").fetchone()[0].split()[0]
    pgv = conn.execute("SELECT extversion FROM pg_extension WHERE extname = 'vector'").fetchone()[0]
    n_guide = count(conn)
    # ---------- ① ----------
    qv = ns["embed"]([Q], "query")[0]
    near = sorted(((1 - float(v @ qv), c) for v, c in zip(vectors, chunks)), key=lambda x: x[0])
    S.claim(vectors.shape == (12, 384) and near[0][1]["heading"] == "대출과 반납", "① 12개, 384칸, 가장 가까운 건 대출과 반납")
    outs["s1"] = S.box("① 조각 12개를 벡터로", [(f"vectors.shape → {vectors.shape}", 1), ("vectors[0] → [" + ", ".join(f"{x:.3f}" for x in vectors[0][:5]) + ", …]", 2)],
                       ["조각 12개, 하나에 숫자 384개예요.", "숫자 하나하나에는 사람이 읽을 뜻이 없어요. 벡터끼리 얼마나 가까운지만 써요."])
    outs["s1b"] = S.table(f"① \"{Q}\"와의 거리 (가까운 둘과 가장 먼 하나)", ["파일", "제목", "거리"], [[f"<code>{c['file']}</code>", escape(c["heading"] or "(없음)"), f"{d:.3f}"] for d, c in (near[0], near[1], near[-1])],
                          ["거리는 1에서 코사인 유사도를 뺀 값이에요. 작을수록 가까워요.", "값의 차이가 작아 보여도 순서가 중요해요. 이 모델은 관계없는 글도 거리가 크게 벌어지지 않아요."])
    # ---------- ② ----------
    total = conn.execute("SELECT count(*) FROM library_chunks").fetchone()[0]
    r = conn.execute("SELECT file, location, heading, body, embedding FROM library_chunks LIMIT 1").fetchone()
    S.claim(total == len(chunks), "② 조각 수만큼 행이 생긴다")
    outs["s2"] = S.table(f"② library_chunks에 들어간 {total}행 중 첫 행", ["열", "값"], [["<code>file</code>", escape(r[0])], ["<code>location</code>", escape(r[1])], ["<code>heading</code>", escape(r[2] or "(없음)")], ["<code>body</code>", escape(line(r[3])) + " …"], ["<code>embedding</code>", f"숫자 {len(vectors[0])}개"]],
                         ["본문과 벡터가 같은 행에 있어요. 벡터로 찾고, 본문과 출처를 함께 꺼내요."])
    # ---------- ③ ----------
    S.claim("14일" in ns["hits"][0][2] and abs(ns["hits"][0][3] - near[0][0]) < 1e-4, "③ 1위에 14일, DB의 거리는 ①과 같다")
    outs["s3"] = table(f"③ search(\"{Q}\")", ns["hits"], ["답이 든 조각이 1위예요.", "거리는 ①에서 파이썬으로 잰 값과 같아요. 재고 줄 세우는 일을 DB가 대신했어요."])
    WQ = "주말에도 열람실을 쓸 수 있나요?"
    wk = ns["search"](WQ, 5)
    rank = next(i + 1 for i, x in enumerate(wk) if "주말: 휴실" in x[2])
    S.claim(rank > 1, "③ 주말 열람실의 답은 1위가 아니다")
    outs["miss"] = S.table(f"③ \"{WQ}\"", ["순위", "파일", "제목", "답이 있나"], [[i + 1, f"<code>{f}</code>", escape(h or "(없음)"), "<b class=\"newf\">주말: 휴실</b>" if "주말: 휴실" in b else "없음"] for i, (f, h, b, d) in enumerate(wk[:max(3, rank)])],
                           [f"답이 든 조각은 {rank}위예요. 그 조각에는 운영 시간표가 통째로 들어 있어서, 질문과 맞는 부분이 일부뿐이에요."])
    # ---------- ④ ----------
    new = [{**c, "body": c["body"].replace("14일", "21일")} for c in chunks if c["file"] == "guide.md"]
    nv = ns["embed_chunks"](new)
    ns["insert"](new, nv)
    mixed = ns["search"](Q)
    S.claim({d for x in mixed[:2] for d in ("14일", "21일") if d in x[2]} == {"14일", "21일"}, "④ 그냥 넣으면 둘 다 위에 나온다")
    outs["b4"] = table("새 조각을 그냥 넣기만 하면", mixed, ["14일과 21일이 나란히 나와요. LLM은 어느 쪽이 지금 규정인지 알 수 없어요."])
    conn.close()
    bad = [[0.1, 0.2, 0.3], *nv[1:]]                       # 다른 모델로 만든 것처럼 칸 수가 다른 벡터
    left = {}
    for label, patch in (("따로따로", [("with conn.transaction():", "if True:")]), ("한 묶음", None)):
        m = run(4, patch)                                  # 여기까지는 정상. 이제 21일짜리를 다시 바꾸다가 실패
        import numpy as np
        try:
            m["replace"]("guide.md", new, [np.array(b, dtype="float32") for b in bad])
        except psycopg.Error as e:
            err = notes_pg.scrub(str(e)).splitlines()[0]
        left[label] = (count(m["conn"]), m["search"](Q)[0])
        m["conn"].close()
    S.claim(left["따로따로"][0] == 0 and left["한 묶음"][0] == n_guide and "21일" in left["한 묶음"][1][2], "④ 묶지 않으면 문서가 사라지고, 묶으면 그대로")
    outs["b4b"] = S.table("지운 다음, 넣다가 오류가 나면", ["", "남은 guide.md 조각", "검색 1위"], [
        ["따로따로", f"<span class=\"bad\">{left['따로따로'][0]}개</span>", hl(line(left["따로따로"][1][2], "대출"))], ["한 묶음", f"{left['한 묶음'][0]}개", hl(line(left["한 묶음"][1][2], "대출 기간"))]],
        [f"일부러 칸 수가 다른 벡터를 넣어 오류를 냈어요: <code>{escape(err)}</code>", "따로따로 하면 지운 것만 남아요. 검색은 오류 없이 다른 문서를 내놓으니 문서가 사라진 줄도 몰라요."])
    m = run(4)
    with psycopg.connect(autocommit=True) as other:        # 바꾸는 도중에 다른 접속에서 보면
        with m["conn"].transaction():
            m["conn"].execute("DELETE FROM library_chunks WHERE file = 'guide.md'")
            during = count(other)
            m["insert"](m["new"], m["new_vectors"])
    S.claim(during == n_guide and "21일" in m["hits_new"][0][2] and not any("14일" in x[2] for x in m["hits_new"]), "④ 도중에도 옛 조각이 보이고, 끝나면 21일만")
    outs["s4"] = table("④ replace 뒤에 다시 검색하면", m["hits_new"], ["21일만 나와요. 14일은 사라졌어요.", f"바꾸는 도중에 다른 접속에서 세어 보면 guide.md 조각이 {during}개 그대로예요. 끝나는 순간 한꺼번에 바뀌어서, 검색하는 사람은 빈 상태를 보지 않아요."])
    m["conn"].close()
finally:
    notes_pg.drop()

outs["final"] = S.table("네 단계", ["단계", "하는 일", "없으면"], [["<b>① 벡터 만들기</b>", "조각을 숫자 384개로", "뜻으로 찾을 수 없어요"], ["<b>② DB에 넣기</b>", "본문, 출처, 벡터를 한 행에", "질문마다 다시 만들어야 해요"],
                         ["<b>③ 검색하기</b>", "질문과 가까운 순서로 3개", "넣은 의미가 없어요"], ["④ 통째로 바꾸기", "문서가 바뀌면 지우고 넣기를 한 묶음으로", "옛 내용과 새 내용이 섞여요"]],
                        ["①~③이 인덱싱과 검색의 전부예요. ④는 문서가 바뀌는 날에 필요해요."])
flow = [[1, "벡터", "12 × 384", "e5 모델"], [2, "넣기", "테이블 하나", "pgvector"], [3, "검색", "가까운 3개", "ORDER BY 거리"], [4, "바꾸기", "지우고 넣기", "한 묶음"]]
env = f"Python {sys.version.split()[0]}, PostgreSQL {pg}, pgvector {pgv}, psycopg {version('psycopg')}, sentence-transformers {version('sentence-transformers')}, intfloat/multilingual-e5-small"
S.save(K.ROOT / "topics" / "backend" / "indexing-data.js", {"code": code, "names": names, "range": [1, 4], "outs": outs, "flow": flow, "env": env})

c0 = chunks[0]
why = f"""<p><b>이 쪽의 질문은 하나예요. 나눠 둔 조각을 어디에 어떻게 넣어야, 질문과 뜻이 가까운 것을 바로 꺼낼 수 있을까?</b></p>
<p>글자가 똑같은 것만 찾으면 "며칠 빌릴 수 있어?"로 "대출 기간은 14일"을 못 찾아요. 그래서 글을 숫자 목록(<b>벡터</b>)으로 바꿔 거리를 재요. 뜻이 비슷하면 거리가 가까워요.</p>
<p>질문이 올 때마다 모든 조각의 벡터를 새로 만들면 느려요. 조각의 벡터는 미리 만들어 DB에 넣어 두고, 질문의 벡터만 그때 만들어요. 이렇게 <b>찾기 좋게 미리 넣어 두는 일</b>이 인덱싱이에요. 책 뒤의 찾아보기(index)를 만드는 것과 같아요.</p>
<p>입력은 가상의 「가람 도서관」 안내문을 나눠 둔 조각 {len(chunks)}개예요. 한 개는 이렇게 생겼어요. 나누는 방법은 <a href="chunking.html">Chunking</a>에서 다뤄요.</p>
""" + K.table(["이름", "담은 것", "첫 조각의 값"], [["<code>file</code>", "어느 파일에서 왔나", f"<code>{c0['file']}</code>"], ["<code>where</code>", "파일 안의 어디인가", escape(c0["where"])], ["<code>heading</code>", "섹션 제목", escape(c0["heading"] or "없음")], ["<code>body</code>", "본문", escape(c0["body"]).replace("\n", "<br>")]])
whole = f"""<p>상자를 누르면 그 단계로 가요.</p><div class="flow" id="flow"></div>{K.out("final")}"""
steps = [
    K.step(1, names[1], "Embedding 모델로 조각마다 숫자 384개짜리 벡터를 만들어요.",
           K.idea("지도 위의 점을 떠올려 봐요. 비슷한 내용은 가까운 동네에 모여 있어요. 질문을 지도에 찍고 근처를 보면 관련된 조각이 있어요.",
                  "글을 지도 위의 자리로 바꿔 주는 게 <b>Embedding</b> 모델이에요. 조각도 질문도 <b>같은 모델</b>로 바꿔야 해요. 모델이 다르면 다른 지도라서 거리를 재는 의미가 없어요.")
           + K.result("s1") + K.out("s1b")
           + K.code_table([("f\"{kind}: {t}\"", "이 모델은 조각 앞에 <code>passage: </code>, 질문 앞에 <code>query: </code>를 붙여 쓰도록 학습됐어요"), ("normalize_embeddings=True", "벡터의 길이를 1로 맞춰요. 방향만 비교하게요"),
                           ("c['heading'] or ''", "제목을 본문 앞에 붙여요. 본문에 없는 말이 제목에만 있을 때가 많아요")]), "s1"),
    K.step(2, names[2], "테이블을 만들고, 조각의 본문과 출처, 벡터를 한 행에 넣어요.",
           K.idea("벡터만 따로 저장하면, 가까운 벡터를 찾은 뒤에 그게 어느 글인지 또 찾아야 해요. 한 행에 같이 두면 한 번에 꺼내요.",
                  "PostgreSQL은 원래 벡터를 몰라요. <b>pgvector</b>라는 확장을 켜면 <code>vector</code>라는 열 종류와 거리를 재는 기호가 생겨요.")
           + K.result("s2")
           + K.code_table([("psycopg.connect(autocommit=True)", "접속 정보는 환경 변수에서 읽어요. 문장 하나를 실행할 때마다 바로 저장해요"), ("CREATE EXTENSION IF NOT EXISTS vector", "이 DB에서 pgvector 켜기"), ("register_vector(conn)", "파이썬의 배열을 그대로 넣을 수 있게"),
                           ("vector(384)", "숫자 384개를 담는 열. 모델이 바뀌면 이 수도 바뀌어요"), ("%s", "값이 들어갈 자리. SQL 글자에 값을 직접 이어 붙이지 않아요"), ("DROP TABLE IF EXISTS", "연습이라 매번 새로 만들어요. 실제 서비스에서는 쓰지 않아요")]), "s2"),
    K.step(3, names[3], "질문을 벡터로 바꾸고, 거리가 가까운 순서로 3개를 꺼내요.",
           K.idea("평소에 쓰던 <code>ORDER BY 가격</code>과 같아요. 가격 대신 \"질문과의 거리\"로 줄을 세우는 것뿐이에요.")
           + K.result("s3")
           + "<p>늘 잘 찾는 건 아니에요. 조각을 어떻게 나눴는지에 따라 답이 뒤로 밀리기도 해요.</p>" + K.out("miss")
           + "<p>표를 한 줄씩 나눠 두면 이런 질문에 더 잘 맞아요. 검색을 고치는 다른 방법은 <a href=\"rag-rerank.html\">RAG 검색 고치기</a>에 있어요.</p>"
           + K.code_table([("embedding <=> %s", "pgvector의 코사인 거리. ①에서 잰 것과 같은 값"), ("ORDER BY distance LIMIT %s", "가까운 순서로 k개만")]), "s3"),
    K.step(4, names[4], "도서관이 대출 기간을 14일에서 21일로 바꿨어요. 그 파일의 옛 조각을 지우고 새 조각을 넣는 일을 한 묶음으로 해요.",
           K.idea("안내판을 바꿀 때 옛 종이 위에 새 종이를 나란히 붙이면 둘 다 보여요. 옛 종이를 떼고 붙여야 해요. 그런데 떼기만 하고 자리를 비우면, 그사이에 온 사람은 아무것도 못 봐요.",
                  "그래서 떼고 붙이는 일을 <b>한순간에</b> 해야 해요. DB에서는 <b>트랜잭션</b>으로 묶어요.")
           + K.out("b4")
           + "<p>그러면 먼저 지우고 넣으면 될까요? 지운 다음에 오류가 나면 더 곤란해요.</p>" + K.out("b4b")
           + "<p><code>with conn.transaction():</code> 한 줄로 묶으면, 안의 작업은 모두 되거나 모두 취소돼요. 시간이 걸리는 벡터 만들기는 묶음 밖에서 미리 끝내요.</p>"
           + K.result("s4")
           + K.code_table([("with conn.transaction():", "블록이 끝나면 한꺼번에 저장, 오류가 나면 모두 취소"), ("DELETE … WHERE file = %s", "그 파일에서 나온 조각만 지워요. ②에서 <code>file</code>을 함께 넣어 둔 덕분이에요")]), "s4"),
]
practice = [
    ("다른 Embedding 모델로 바꾸기", "옛 벡터와 새 벡터는 섞어 쓸 수 없어서 전부 다시 만들어요. <code>vector(384)</code>의 수와 앞에 붙이는 말(<code>query: </code>)도 모델마다 달라요(<a href=\"embedding.html\">Embedding과 벡터 검색</a>)."),
    ("조각이 아주 많아지면", "지금은 모든 조각과 거리를 재요. 수십만 개가 되면 <code>CREATE INDEX ON library_chunks USING hnsw (embedding vector_cosine_ops)</code>로 근사 검색을 만들어요. 가끔 놓치는 대신 훨씬 빨라요."),
    ("바로 되돌리고 싶으면", "④는 옛 조각을 지워서 되돌리려면 다시 넣어야 해요. 조각에 <b>판 번호</b> 열을 두고 문서마다 \"지금 보여 줄 판\"을 따로 적으면, 새 판을 미리 넣어 확인한 뒤 번호만 바꿔 공개하고, 문제가 생기면 번호만 되돌려요. 대신 검색할 때마다 판을 걸러야 해서 코드가 늘어요."),
    ("바뀐 문서만 다시 넣기", "파일의 해시(SHA-256)를 적어 두고 지난번과 비교하면, 바뀐 파일만 다시 벡터로 만들 수 있어요."),
    ("문서가 없어졌을 때", "원본에서 사라진 파일의 조각도 지워야 해요. 남겨 두면 없어진 규정이 계속 검색돼요."),
    ("서비스가 쓰는 테이블", "실행할 때마다 <code>DROP TABLE</code>을 하면 안 돼요. 테이블은 한 번 만들어 두고, 문서마다 ④처럼 바꿔요."),
]
K.build(
    K.ROOT / "topics" / "backend" / "indexing.html", title="인덱싱: 조각을 DB에 넣고 검색하기", h1="인덱싱: 조각을 DB에 넣고 검색하기",
    track="백엔드", crumb="백엔드 &gt; 검색과 RAG",
    one_line="<b>인덱싱</b>은 조각을 벡터로 바꿔 본문과 함께 DB에 넣어 두는 일이에요. 그러면 질문과 <b>뜻이 가까운 순서로</b> 바로 꺼낼 수 있어요. 문서가 바뀌면 그 문서의 조각을 <b>한 번에</b> 바꿔요.",
    why=why, whole=whole, steps=steps, code_file=f"examples/ingest/{FILE}", practice=practice,
    libs=[
        ("①", "<code>SentenceTransformer</code>, <code>encode</code>", "글을 벡터로 (sentence-transformers)"), ("②", "<code>psycopg.connect</code>, <code>execute</code>", "DB에 접속하고 SQL 실행 (psycopg)"),
        ("②", "<code>register_vector</code>, <code>vector</code>", "벡터를 담는 열 (pgvector)"), ("③", "<code>&lt;=&gt;</code>", "코사인 거리 (pgvector)"), ("④", "<code>conn.transaction</code>", "한 묶음으로 실행 (psycopg)"),
    ],
    next_rows=[
        ("<a href=\"chunking.html\">Chunking</a>", "여기서 넣은 조각을 만드는 과정"), ("<a href=\"embedding.html\">Embedding과 벡터 검색</a>", "거리의 종류, HNSW"),
        ("<a href=\"rag-service.html\">RAG 서비스</a>", "찾은 조각으로 출처가 붙은 답 만들기"), ("<a href=\"postgres.html\">PostgreSQL 기초</a>", "테이블, 제약, 트랜잭션"),
    ],
    sources=[
        "다루는 범위: Day24 (2026-11-19) 중 저장과 검색. 판 번호를 두고 확인한 뒤 공개하는 방식은 🛠️ 실제로 할 때에 정리했어요. pgvector 기본은 Day23",
        f"예제: <code>examples/ingest/{FILE}</code>. 조각은 <code>examples/ingest/out/chunks.json</code> (이 노트용 가상 안내문)",
        f"결과 값: <code>tools/pages/indexing.py</code>가 노트 전용 DB를 만들어 실제 실행하고 지운 결과 ({env}). ④의 오류는 칸 수가 다른 벡터를 일부러 넣은 거예요",
        "공식 문서: <a href=\"https://github.com/pgvector/pgvector\">pgvector</a>, <a href=\"https://github.com/pgvector/pgvector-python\">pgvector-python</a>, <a href=\"https://www.psycopg.org/psycopg3/docs/basic/transactions.html\">psycopg 트랜잭션</a>, <a href=\"https://huggingface.co/intfloat/multilingual-e5-small\">multilingual-e5-small</a>",
    ],
)
