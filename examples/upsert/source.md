# examples/upsert 데이터 출처

- `data/today.csv`: USGS FDSN Event API 응답(퍼블릭 도메인, 2024-01-01~2024-01-08, 규모 4.5 이상, 178건)에서 다섯 열만 옮겼어요. 원본은 `examples/join/data/usgs_pages/`.
- `data/yesterday.csv`: **실제로 하루 전에 받은 파일이 아니에요.** `make_files.py`가 today.csv에서 1월 7일 지진을 빼고, 네 건의 값을 일부러 바꾸고, 없는 지진 `demo0001`을 한 건 더해 만들었어요.
