# examples/join 데이터 출처

- `data/usgs_pages/page_05.json` ~ `page_08.json`: USGS FDSN Event API 응답(퍼블릭 도메인). 2024-01-01~2024-01-08, 규모 4.5 이상, 50건씩 네 쪽.
  `examples/api_collect/data/usgs/05_query.json` ~ `08_query.json`(2026-12-20 저장)을 그대로 복사했어요.
- `data/mag_types.csv`: USGS "Magnitude Types" 쪽(https://www.usgs.gov/programs/earthquake-hazards/magnitude-types)의 표에서
  여덟 종류의 이름, 규모 범위, 설명을 옮겨 한국어로 줄였어요(2026-12-21). API 응답의 `magType`처럼 소문자로 적었어요.
