# data/dry_bean.csv(UCI 원본 스냅샷)에 일부러 흠을 낸 사본 data/dry_bean_received.csv를 만들어요.
# 원본에는 빈 값도, 글자로 된 숫자도 없어서, 실제로 자주 만나는 흠을 재현하려고 만든 사본이에요.
# 실행: python make_received.py   (seed가 고정이라 다시 실행해도 같은 파일이 나와요)
from pathlib import Path
import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
rng = np.random.default_rng(7)
df = pd.read_csv(HERE / "data" / "dry_bean.csv")
dup = df.duplicated(keep=False)                                 # 원본에 있는 중복 136행은 건드리지 않아요

# 1) 자릿수 오류: 작은 콩(DERMASON) 3개의 Area를 100배로 (값을 옮겨 적다 0을 두 개 더 붙인 것처럼)
bad = rng.choice(df.index[(df["Class"] == "DERMASON") & ~dup], 3, replace=False)
df.loc[bad, "Area"] = df.loc[bad, "Area"] * 100

# 2) 빈 값: MajorAxisLength(긴 축 길이)를 큰 콩일수록 더 자주 비워요 (사진 틀에 다 안 들어온 큰 콩처럼)
big = df["ConvexArea"] >= df["ConvexArea"].quantile(0.8)
p = np.where(big, 0.25, 0.02)
gone = (rng.random(len(df)) < p) & ~dup
df.loc[gone, "MajorAxisLength"] = np.nan

# 3) 숫자를 글자로: 엑셀에서 천 단위 쉼표가 붙은 채로 내보낸 것처럼 "28,395", 그중 5칸은 "-"(값 없음 표시)
area = df["Area"].map(lambda v: f"{int(v):,}").astype(object)
area[rng.choice(df.index[~dup & ~df.index.isin(bad)], 5, replace=False)] = "-"
df["Area"] = area

# 4) 이름 표기: 품종 이름 1%를 소문자나 앞뒤 공백이 붙은 이름으로 (사람이 손으로 고친 칸처럼)
odd = rng.random(len(df)) < 0.01
df.loc[odd, "Class"] = [rng.choice([c.lower(), c.title(), " " + c, c + " "]) for c in df.loc[odd, "Class"]]

df.to_csv(HERE / "data" / "dry_bean_received.csv", index=False)
print("자릿수 오류", list(bad), "빈 MajorAxisLength", int(gone.sum()), "이름 표기", int(odd.sum()))
