# 가람 도서관(가상의 도서관) 파일 7개를 읽어, 본문 글만 꺼내고 잡음을 정리하는 코드.
# 노트 '문서 읽기'의 단계 번호(①~⑦)가 이 파일의 번호 주석과 1:1로 맞아요.
# 실행: python read_docs.py  →  out/manifest.json(파일마다 상태), out/units.json(꺼낸 글) 저장
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                      #@1
import hashlib                                                #@1
import io                                                     #@5
import json                                                   #@7
import re                                                     #@6
import unicodedata                                            #@6
from bs4 import BeautifulSoup                                 #@3
from pypdf import PdfReader                                   #@4
from PIL import Image                                         #@5
import pytesseract                                            #@5

HERE = Path(__file__).resolve().parent                        #@1
RAW = HERE / "raw"                                            #@1

# ① 파일 목록과 원본 기록
manifest = []
for path in sorted(RAW.iterdir()):
    data = path.read_bytes()
    manifest.append({
        "file": path.name,
        "type": path.suffix.lower(),
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest()[:12],
    })

# ② 글자 파일 읽기
ENCODING = {"old_notice.txt": "cp949"}  # 열어 보고 확인한 예외만 적어요
units = []  # 읽어 낸 글: 어느 파일의 어디에서 나온 무슨 글인지

def read_text_file(m):
    data = (RAW / m["file"]).read_bytes()
    try:
        text = data.decode(ENCODING.get(m["file"], "utf-8"))
    except UnicodeDecodeError as e:
        m["status"], m["error"] = "decode_error", str(e)
        return
    units.append({"file": m["file"], "where": "전체", "raw": text})
    m["status"] = "parsed"

for m in manifest:
    if m["type"] in (".txt", ".md"):
        read_text_file(m)

# ③ 웹페이지 읽기
def read_html(m):
    soup = BeautifulSoup((RAW / m["file"]).read_text(encoding="utf-8"), "html.parser")
    main = soup.select_one("main")
    if main is None:
        m["status"] = "main_not_found"
        return
    for table in main.select("table"):
        rows = [[c.get_text(strip=True) for c in tr.select("th, td")] for tr in table.select("tr")]
        head = rows[0]
        lines = [", ".join(f"{h}: {v}" for h, v in zip(head, r)) for r in rows[1:]]
        table.replace_with("\n".join(lines))
    units.append({"file": m["file"], "where": "main", "raw": main.get_text("\n")})
    m["status"] = "parsed"

for m in manifest:
    if m["type"] == ".html":
        read_html(m)

# ④ PDF 읽기
def read_pdf(m):
    pages = [p.extract_text() or "" for p in PdfReader(RAW / m["file"]).pages]
    if not any(t.strip() for t in pages):
        m["status"] = "needs_ocr"  # 글자가 하나도 없음 → ⑤에서 OCR
        return
    for n, text in enumerate(pages, start=1):
        units.append({"file": m["file"], "where": f"{n}쪽", "raw": text})
    m["status"] = "parsed"

for m in manifest:
    if m["type"] == ".pdf":
        read_pdf(m)

# ⑤ 스캔 PDF는 OCR로
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"  # 이 PC의 설치 위치
OCR_CONFIG = "--tessdata-dir C:/Users/pc_28/tessdata_local --psm 6 -c preserve_interword_spaces=1"

def read_scan(m):
    for n, page in enumerate(PdfReader(RAW / m["file"]).pages, start=1):
        img = Image.open(io.BytesIO(page.images[0].data))
        text = pytesseract.image_to_string(img, lang="kor", config=OCR_CONFIG)
        units.append({"file": m["file"], "where": f"{n}쪽 (OCR)", "raw": text})
    m["status"] = "ocr"

for m in manifest:
    if m.get("status") == "needs_ocr":
        read_scan(m)

# ⑥ 잡음 정리 (Cleaning)
PAGE_NO = re.compile(r"^\s*\d+\s*/\s*\d+\s*$")  # 줄 전체가 "1 / 2" 꼴일 때만

def clean(text):
    text = unicodedata.normalize("NFC", text)
    lines = [ln for ln in text.splitlines() if not PAGE_NO.match(ln)]
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in lines]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()

for u in units:
    u["clean"] = clean(u["raw"])

# ⑦ 상태 정리하고 저장
for m in manifest:
    m.setdefault("status", "unsupported")  # 어느 단계도 읽지 못한 형식

OUT = HERE / "out"
OUT.mkdir(exist_ok=True)
(OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
(OUT / "units.json").write_text(json.dumps(units, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"파일 {len(manifest)}개 → 글 {len(units)}개 저장")
