# 따로 받은 표를 잇고, 다른 표를 붙이고, 묶어서 요약하는 코드 (pandas).
# 노트 '표 잇고 요약하기'의 단계 번호(①~⑤)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: USGS 지진 API 응답 네 쪽(2024년 1월 첫 주, 규모 4.5 이상, data/usgs_pages/)과
#   USGS 문서의 규모 종류 표를 옮긴 data/mag_types.csv. 출처는 source.md에 있어요.
# 실행: python join_quakes.py
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path
import json
import pandas as pd

HERE = Path(__file__).resolve().parent

# ① 쪽마다 받은 응답 잇기
pages = []
for f in sorted((HERE / "data" / "usgs_pages").glob("*.json")):
    features = json.loads(f.read_text(encoding="utf-8"))["features"]
    pages.append(pd.json_normalize(features))                    # 쪽 하나 → 표 하나
stacked = pd.concat(pages)                                       # 위아래로 이어 붙이기 (행 번호는 쪽마다 0부터)
flat = pd.concat(pages, ignore_index=True)                       # 행 번호를 0부터 새로 매기기
quakes = pd.DataFrame({"id": flat["id"],
                       "time": pd.to_datetime(flat["properties.time"], unit="ms", utc=True),
                       "mag": flat["properties.mag"],
                       "magType": flat["properties.magType"],
                       "region": flat["properties.place"].str.split(", ").str[-1].str.replace(r" (Earthquake|region)$", "", regex=True)})

# ② 코드 표 붙이기
types = pd.read_csv(HERE / "data" / "mag_types.csv")
named = quakes.merge(types, on="magType", how="left", validate="many_to_one")   # 지진마다 규모 종류의 이름과 설명

# ③ 결합 방식 비교
sizes = {how: len(quakes.merge(types, on="magType", how=how)) for how in ["inner", "left", "right", "outer"]}
both = quakes.merge(types, on="magType", how="outer", indicator=True)   # _merge 열: 어느 쪽에서 왔나
where = both["_merge"].value_counts()
unused = both.loc[both["_merge"] == "right_only", "magType"].tolist()

# ④ 행이 늘어나는 경우
fix = pd.DataFrame([{"magType": "mww", "name": "모멘트 규모 (Mw)", "mag_range": "약 5.0 이상", "measures": "설명을 고쳐 쓴 줄"}])
edited = pd.concat([types, fix], ignore_index=True)              # 고친 줄을 덧붙인 코드 표 (mww가 두 줄)
grown = quakes.merge(edited, on="magType", how="left")
try:
    quakes.merge(edited, on="magType", how="left", validate="many_to_one")
    error = None
except pd.errors.MergeError as e:
    error = str(e)
dedup = edited.drop_duplicates(subset="magType", keep="last")    # 같은 코드는 마지막(고친) 줄만

# ⑤ 묶어서 요약
by_type = (named.groupby("magType").agg(quakes=("id", "count"), min_mag=("mag", "min"), max_mag=("mag", "max"), name=("name", "first"))
           .sort_values("quakes", ascending=False))
japan = named[named["region"] == "Japan"].copy()
japan["day_utc"] = japan["time"].dt.date
japan["day_local"] = japan["time"].dt.tz_convert("Asia/Tokyo").dt.date   # 일본 시각 (UTC+9)으로 바꾼 날짜
per_day = pd.DataFrame({"UTC 날짜": japan.groupby("day_utc").size(), "일본 날짜": japan.groupby("day_local").size()}).fillna(0).astype(int)

print(sizes, len(grown), error is not None, by_type[["quakes"]].to_dict())
