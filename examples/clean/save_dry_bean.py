# UCI Dry Bean Dataset을 받아 data/dry_bean.csv 스냅샷으로 저장해요 (노트 빌드는 이 스냅샷만 읽어요).
# 출처: https://archive.ics.uci.edu/dataset/602/dry+bean+dataset  (CC BY 4.0, Koklu & Ozkan 2020)
# 압축 파일 안의 ARFF 원본에서 값을 글자 그대로 옮겨요. 숫자를 다시 계산하거나 반올림하지 않아요.
# 실행: python save_dry_bean.py            (UCI에서 받기)
#       python save_dry_bean.py 받은.zip   (이미 받은 압축 파일 쓰기)
from datetime import date
from pathlib import Path
import io
import json
import sys
import urllib.request
import zipfile

URL = "https://archive.ics.uci.edu/static/public/602/dry+bean+dataset.zip"
HERE = Path(__file__).resolve().parent
raw = Path(sys.argv[1]).read_bytes() if len(sys.argv) > 1 else urllib.request.urlopen(URL, timeout=60).read()
arff = zipfile.ZipFile(io.BytesIO(raw)).read("DryBeanDataset/Dry_Bean_Dataset.arff").decode("utf-8")

cols, rows, in_data = [], [], False
for line in arff.splitlines():
    s = line.strip()
    if not s or s.startswith("%"):
        continue
    if in_data:
        rows.append(s)
    elif s.upper().startswith("@ATTRIBUTE"):
        cols.append(s.split()[1])
    elif s.upper().startswith("@DATA"):
        in_data = True

out = HERE / "data" / "dry_bean.csv"
out.parent.mkdir(exist_ok=True)
out.write_text(",".join(cols) + "\n" + "\n".join(rows) + "\n", encoding="utf-8", newline="\n")
(HERE / "data" / "source.json").write_text(json.dumps({
    "dataset": "Dry Bean Dataset", "url": URL, "license": "CC BY 4.0",
    "citation": "Koklu, M. and Ozkan, I.A. (2020). Multiclass Classification of Dry Beans Using Computer Vision and Machine Learning Techniques. Computers and Electronics in Agriculture, 174, 105507.",
    "file": "Dry_Bean_Dataset.arff", "rows": len(rows), "saved": date.today().isoformat()}, ensure_ascii=False, indent=1), encoding="utf-8")
print(out, len(rows), "rows,", len(cols), "cols")
