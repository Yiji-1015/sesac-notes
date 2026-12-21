# 받은 표(콩 13,611알의 측정값)를 살펴보고, 믿고 쓸 수 있게 고치는 코드 (pandas).
# 노트 '표 살펴보고 고치기'의 단계 번호(①~⑤)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: UCI Dry Bean Dataset(CC BY 4.0)을 save_dry_bean.py로 받은 data/dry_bean.csv에,
#   make_received.py가 흔한 흠(글자로 된 숫자, 빈 값, 표기가 다른 이름, 자릿수 오류)을 일부러 낸 사본 data/dry_bean_received.csv.
#   중복 68행과 큰 품종(BOMBAY)은 원본에 원래 있는 그대로예요.
# 실행: python clean_beans.py
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path
import math                                                      #@4
import pandas as pd

HERE = Path(__file__).resolve().parent

# ① 읽고 살펴보기
raw = pd.read_csv(HERE / "data" / "dry_bean_received.csv")
types = raw.dtypes.astype(str)                                   # 열마다 pandas가 짐작한 자료형
empty = raw.isna().sum()                                         # 열마다 빈 칸 수
summary = raw.describe()                                         # 숫자 열의 개수, 평균, 최솟값, 사분위수, 최댓값
names = raw["Class"].value_counts()

# ② 자료형과 표기 맞추기
df = raw.copy()
area_text = df["Area"]
df["Area"] = pd.to_numeric(area_text.str.replace(",", ""), errors="coerce")   # "28,395" → 28395, 숫자가 아니면 NaN
not_number = area_text[df["Area"].isna()].value_counts()         # 숫자로 못 바꾼 원래 글자
df["Class"] = df["Class"].str.strip().str.upper()                # " seker", "Seker" → "SEKER"

# ③ 중복 지우기
same_rows = df[df.duplicated(keep=False)]                        # 똑같은 행이 둘 이상인 것 (모두 표시)
n_extra = df.duplicated().sum()                                  # 첫 번째를 빼고 남는 사본 수
df = df.drop_duplicates()

# ④ 빈 값 채우기
gap = df["MajorAxisLength"].isna()
size_when = df.groupby(gap)["ConvexArea"].median()               # 빈 행과 찬 행의 크기(볼록 면적) 비교
class_median = df.groupby("Class")["MajorAxisLength"].transform("median")   # 행마다 그 품종의 중앙값
by_mean = df["MajorAxisLength"].fillna(df["MajorAxisLength"].mean())
by_class = df["MajorAxisLength"].fillna(class_median)
df["MajorAxisLength"] = by_class
from_diameter = math.pi * (df["EquivDiameter"] / 2) ** 2         # 같은 면적의 원 지름에서 면적을 되돌려요
df["Area"] = df["Area"].fillna(from_diameter.round())

# ⑤ 이상치 후보와 오류 가르기
q1, q3 = df["Area"].quantile([0.25, 0.75])
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
far = df[(df["Area"] < low) | (df["Area"] > high)]               # 전체 기준으로 멀리 떨어진 행
g = df.groupby("Class")["Area"]
cq1, cq3 = g.transform(lambda s: s.quantile(0.25)), g.transform(lambda s: s.quantile(0.75))
far_in_class = df[(df["Area"] < cq1 - 1.5 * (cq3 - cq1)) | (df["Area"] > cq3 + 1.5 * (cq3 - cq1))]   # 같은 품종 안에서 멀리
broken = df[df["Area"] > df["ConvexArea"]]                       # 면적이 볼록 면적보다 클 수는 없어요
clean = df.drop(broken.index)

print(len(raw), "→", len(clean), "행,", "이상치 후보", len(far), "→ 품종 안에서", len(far_in_class), ", 오류", len(broken))
