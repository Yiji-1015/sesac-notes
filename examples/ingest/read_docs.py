# 가람 도서관(가상의 도서관) 파일 7개를 읽어, 본문 글만 꺼내고 잡음을 정리하는 코드.
# 노트 '문서 읽기'의 단계 번호(①~⑥)가 이 파일의 번호 주석과 1:1로 맞아요.
# 실행: python read_docs.py  →  out/units.json(꺼낸 글) 저장
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                      #@1
import io                                                     #@4
import json                                                   #@6
import re                                                     #@5
import unicodedata                                            #@5
from bs4 import BeautifulSoup                                 #@2
from pypdf import PdfReader                                   #@3
from PIL import Image                                         #@4
import pytesseract                                            #@4

# ① 글자 파일 읽기
RAW = Path(__file__).resolve().parent / "raw"
ENCODING = {"old_notice.txt": "cp949"}  # 열어 보고 확인한 예외만 적어요
units = []  # 읽어 낸 글: 어느 파일의 어디에서 나온 무슨 글인지

for path in sorted([*RAW.glob("*.md"), *RAW.glob("*.txt")]):
    text = path.read_text(encoding=ENCODING.get(path.name, "utf-8"))
    units.append({"file": path.name, "where": "전체", "raw": text})

# ② 웹페이지 읽기
for path in sorted(RAW.glob("*.html")):
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
    main = soup.select_one("main")
    for table in main.select("table"):
        rows = [[c.get_text(strip=True) for c in tr.select("th, td")] for tr in table.select("tr")]
        head = rows[0]
        lines = [", ".join(f"{h}: {v}" for h, v in zip(head, r)) for r in rows[1:]]
        table.replace_with("\n".join(lines))
    units.append({"file": path.name, "where": "main", "raw": main.get_text("\n")})

# ③ PDF 읽기
scanned = []  # 글자가 하나도 없는 쪽 → ④에서 OCR
for path in sorted(RAW.glob("*.pdf")):
    for n, page in enumerate(PdfReader(path).pages, start=1):
        text = page.extract_text()
        if text.strip():
            units.append({"file": path.name, "where": f"{n}쪽", "raw": text})
        else:
            scanned.append((path.name, n, page))

# ④ 스캔한 쪽은 OCR로
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"  # 설치한 위치
TESSDATA = (Path.home() / "tessdata_local").as_posix()  # 한국어 데이터 kor.traineddata가 있는 폴더

for name, n, page in scanned:
    img = Image.open(io.BytesIO(page.images[0].data))
    text = pytesseract.image_to_string(img, lang="kor", config=f"--tessdata-dir {TESSDATA} --psm 6 -c preserve_interword_spaces=1")
    units.append({"file": name, "where": f"{n}쪽 (OCR)", "raw": text})

# ⑤ 잡음 정리 (Cleaning)
PAGE_NO = re.compile(r"^\s*\d+\s*/\s*\d+\s*$")  # 줄 전체가 "1 / 2" 꼴일 때만

def clean(text):
    text = unicodedata.normalize("NFC", text)
    lines = [ln for ln in text.splitlines() if not PAGE_NO.match(ln)]
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in lines]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()

for u in units:
    u["clean"] = clean(u["raw"])

# ⑥ 못 읽은 파일을 찾고 저장하기
missed = sorted({p.name for p in RAW.iterdir()} - {u["file"] for u in units})

OUT = RAW.parent / "out"
OUT.mkdir(exist_ok=True)
(OUT / "units.json").write_text(json.dumps(units, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"글 {len(units)}개 저장, 못 읽은 파일: {missed}")
