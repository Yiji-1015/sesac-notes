# 정리된 글을 검색할 조각으로 나누는 코드.
# 노트 'Chunking'의 단계 번호(①~⑥)가 이 파일의 번호 주석과 1:1로 맞아요.
# 입력 out/units.json: 가람 도서관(가상의 도서관) 안내문 7개에서 꺼내 정리한 글.
#   글마다 file(파일 이름), where(파일 안 위치), clean(정리된 본문)이 있어요. 이 파일만 있으면 혼자 돌아요.
# 실행: python chunk_docs.py  →  out/chunks.json(조각), out/dropped.json(뺀 조각과 이유) 저장
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                      #@1
import hashlib                                                #@4
import json                                                   #@1
import re                                                     #@1
from transformers import AutoTokenizer                        #@2

HERE = Path(__file__).resolve().parent                        #@1
OUT = HERE / "out"                                            #@1
units = json.loads((OUT / "units.json").read_text(encoding="utf-8"))   #@1

# ① 제목으로 나누기
HEADING = re.compile(r"^(#{1,6} .+|제\d+조 .+)$", re.M)  # Markdown 제목, 규정의 "제N조"

def split_sections(text):
    heads = list(HEADING.finditer(text))
    if not heads:
        return [{"heading": None, "start": 0, "end": len(text)}]  # 제목이 없으면 글 전체가 한 섹션
    secs = []
    if heads[0].start() > 0:
        secs.append({"heading": None, "start": 0, "end": heads[0].start()})  # 첫 제목 앞의 글
    for i, h in enumerate(heads):
        end = heads[i + 1].start() if i + 1 < len(heads) else len(text)
        secs.append({"heading": h.group(1).lstrip("# "), "start": min(h.end() + 1, end), "end": end})
    for s in secs:
        s["end"] = s["start"] + len(text[s["start"]:s["end"]].rstrip())  # 끝의 빈 줄 빼기
    return [s for s in secs if s["end"] > s["start"]]  # 제목만 있고 본문이 없는 섹션 빼기

sections = []
for i, u in enumerate(units):
    for s in split_sections(u["clean"]):
        sections.append({"u": i, **s})  # u: 몇 번째 글에서 나왔는지

# ② 토큰 세기
MODEL = "intfloat/multilingual-e5-small"  # 나중에 벡터를 만들 Embedding 모델과 같은 것
tok = AutoTokenizer.from_pretrained(MODEL)
MAX_TOKENS = 64  # 예시 설정

def count(t):
    return len(tok(t, add_special_tokens=False)["input_ids"])

for s in sections:
    s["tokens"] = count(units[s["u"]]["clean"][s["start"]:s["end"]])

# ③ 긴 섹션만 줄 단위로 다시 묶기
def split_long(s):
    if s["tokens"] <= MAX_TOKENS:
        return [s]
    text = units[s["u"]]["clean"]
    pieces, cur = [], None
    for m in re.finditer(r"[^\n]+", text[s["start"]:s["end"]]):
        a, b = s["start"] + m.start(), s["start"] + m.end()
        if cur and count(text[cur["start"]:b]) <= MAX_TOKENS:
            cur["end"] = b  # 지금 조각에 이어 붙이기
        else:
            cur = {**s, "start": a, "end": b}
            pieces.append(cur)  # 새 조각 시작
    return pieces

# ④ 조각 기록 만들기
chunks = []
for s in sections:
    u = units[s["u"]]
    for p in split_long(s):
        body = u["clean"][p["start"]:p["end"]]
        key = json.dumps({"file": u["file"], "where": u["where"], "start": p["start"],
                          "end": p["end"], "body": body}, ensure_ascii=False, sort_keys=True)
        chunks.append({
            "chunk_id": hashlib.sha256(key.encode("utf-8")).hexdigest()[:12],
            "file": u["file"],
            "where": u["where"],
            "heading": p["heading"],
            "char_start": p["start"],
            "char_end": p["end"],
            "tokens": count(body),
            "body": body,
        })

# ⑤ 검사하기
MIN_CHARS = 20  # 예시 설정: 이보다 짧으면 답이 될 내용이 없다고 봐요
clean_of = {(u["file"], u["where"]): u["clean"] for u in units}
kept, dropped = [], []
for c in chunks:
    assert clean_of[(c["file"], c["where"])][c["char_start"]:c["char_end"]] == c["body"]  # 위치로 원문을 되찾을 수 있나
    assert c["tokens"] <= MAX_TOKENS  # 모델 한도 안인가
    if len(c["body"]) < MIN_CHARS:
        dropped.append({**c, "reason": "too_short"})  # 버리되, 무엇을 왜 버렸는지 남겨요
    else:
        kept.append(c)
chunks = kept

# ⑥ 조각 저장
(OUT / "chunks.json").write_text(json.dumps(chunks, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "dropped.json").write_text(json.dumps(dropped, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"글 {len(units)}개 → 조각 {len(chunks)}개 저장 (뺀 조각 {len(dropped)}개)")
