# ① 바탕 이미지 고르기
FROM python:3.13-slim
WORKDIR /app

# ② 라이브러리 설치하기
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ③ 앱 코드 넣기
COPY main.py .

# ④ 시작 명령 정하기
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
