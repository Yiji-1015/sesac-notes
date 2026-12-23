# 매일 다시 받는 파일에서 바뀐 것만 PostgreSQL에 반영하는 코드 (psycopg 3).
# 노트 '바뀐 데이터만 DB에 반영하기'의 단계 번호(①~⑤)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: data/yesterday.csv, data/today.csv (지진 목록). 출처와 만든 방법은 source.md에 있어요.
# 실행: 빈 연습용 DB에서 python sync_quakes.py (PostgreSQL 15 이상)
# DB 접속 정보는 환경 변수 PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE 에서 읽어요.
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path
import psycopg

DATA = Path(__file__).resolve().parent / "data"

# ① 첫날: 파일을 통째로 넣기
conn = psycopg.connect()  # 접속 정보는 환경 변수에서
conn.execute("""
    CREATE TABLE quakes (
        id        text PRIMARY KEY,
        time      timestamptz NOT NULL,
        mag       numeric NOT NULL,
        place     text NOT NULL,
        depth_km  numeric NOT NULL,
        loaded_at timestamptz NOT NULL DEFAULT now()  -- 이 행을 마지막으로 쓴 시각
    )""")

def copy_csv(table, path):
    with conn.cursor() as cur:
        with cur.copy(f"COPY {table} (id, time, mag, place, depth_km) FROM STDIN (FORMAT csv, HEADER match)") as copy:
            copy.write(path.read_bytes())
        return cur.rowcount

first = copy_csv("quakes", DATA / "yesterday.csv")
conn.commit()

# ② 다음 날: 임시 표에 먼저 받기
conn.execute("CREATE TEMP TABLE staging (LIKE quakes INCLUDING ALL)")  # 같은 열, 같은 규칙의 빈 표
staged = copy_csv("staging", DATA / "today.csv")

# ③ 신규, 변경, 그대로 나누기
plan = dict(conn.execute("""
    SELECT CASE WHEN q.id IS NULL THEN '신규'
                WHEN (s.time, s.mag, s.place, s.depth_km)
                     IS DISTINCT FROM (q.time, q.mag, q.place, q.depth_km) THEN '변경'
                ELSE '그대로' END AS kind, count(*)
    FROM staging s LEFT JOIN quakes q ON q.id = s.id
    GROUP BY kind""").fetchall())

# ④ Upsert: 없으면 넣고, 달라졌으면 고치기
UPSERT = """
    INSERT INTO quakes AS q (id, time, mag, place, depth_km)
    SELECT id, time, mag, place, depth_km FROM staging
    ON CONFLICT (id) DO UPDATE
    SET time = EXCLUDED.time, mag = EXCLUDED.mag, place = EXCLUDED.place,
        depth_km = EXCLUDED.depth_km, loaded_at = now()
    WHERE (q.time, q.mag, q.place, q.depth_km)
          IS DISTINCT FROM (EXCLUDED.time, EXCLUDED.mag, EXCLUDED.place, EXCLUDED.depth_km)"""
written = conn.execute(UPSERT).rowcount
again = conn.execute(UPSERT).rowcount  # 같은 파일을 한 번 더

# ⑤ 값까지 대조하고 확정하기
gone = conn.execute("""
    DELETE FROM quakes q
    WHERE NOT EXISTS (SELECT 1 FROM staging s WHERE s.id = q.id)
    RETURNING id, mag, place""").fetchall()  # 오늘 파일에서 사라진 행
COLS = "id, time, mag, place, depth_km"
diff = conn.execute(f"""
    (SELECT {COLS} FROM staging EXCEPT SELECT {COLS} FROM quakes)
    UNION ALL
    (SELECT {COLS} FROM quakes EXCEPT SELECT {COLS} FROM staging)""").fetchall()
if diff:
    raise RuntimeError(f"파일과 DB가 다른 행 {len(diff)}개")  # commit 전이라 ②부터 모두 취소
conn.commit()

print(first, staged, plan, written, again, gone, len(diff))
