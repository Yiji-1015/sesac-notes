# Prompt와 출력 계약 전체 코드. 노트의 단계 번호가 이 파일의 번호 주석과 1:1로 맞아요.
# 모델은 부르지 않아요. 모델이 보낼 수 있는 응답은 samples.json 에 미리 만들어 뒀어요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

import json                                                        #@1
from pathlib import Path                                           #@1
from string import Template                                        #@2
from typing import Annotated, Literal                              #@3
from pydantic import BaseModel, ConfigDict, Field                  #@3
from pydantic import ValidationError                               #@4

HERE = Path(__file__).resolve().parent                             #@1

# ① 근거 자료 고르기
KNOWLEDGE = [
    {"id": 101, "title": "실습 파일 보관", "content": "실습 파일은 개인 폴더에 보관합니다."},
    {"id": 102, "title": "서버 실행", "content": "프로젝트 폴더에서 서버를 실행합니다."},
    {"id": 103, "title": "질문 작성", "content": "오류 메시지와 시도한 작업을 함께 적습니다."},
]

def build_context(rows, selected_ids):
    by_id = {r["id"]: r for r in rows}
    ids = list(dict.fromkeys(selected_ids))  # 순서는 지키고 중복만 빼기
    if any(i not in by_id for i in ids):
        raise ValueError("선택한 ID가 없습니다")
    return json.dumps([{"id": i, "content": by_id[i]["content"]} for i in ids], ensure_ascii=False)

question = "파일은 어디에 보관하나요?"
provided_ids = [101]
context = build_context(KNOWLEDGE, provided_ids)

# ② Prompt 틀 채우기
TEMPLATE = Template("""[역할] 너는 실습 안내 도우미야.
[작업] 아래 자료만 근거로 질문에 답해.
[질문] $question
[자료] $context
[규칙] 자료에 없으면 추측하지 말고 status를 "insufficient_context"로 해.
[출력] JSON 하나만: {"status", "answer", "source_ids", "missing_information"}""")
prompt = TEMPLATE.substitute(question=question, context=context)

# ③ 출력 계약 정하기
SourceID = Annotated[int, Field(strict=True, gt=0)]

class KnowledgeAnswer(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    status: Literal["answered", "insufficient_context"]
    answer: str = Field(min_length=1, max_length=500)
    source_ids: list[SourceID] = Field(max_length=3)
    missing_information: str = Field(max_length=200)

# ④ 받은 답 확인하기: 모양, 그다음 내용
def parse_answer(raw):
    try:
        data = json.loads(raw)
    except ValueError:
        return None, "json_error"
    try:
        return KnowledgeAnswer.model_validate(data), None
    except ValidationError:
        return None, "schema_error"

def check_rules(obj, provided_ids):
    ids = obj.source_ids
    if len(ids) != len(set(ids)):
        return "duplicate_source"
    if not set(ids) <= set(provided_ids):
        return "unknown_source"  # 주지 않은 자료를 근거로 댔다
    if obj.status == "answered" and (not ids or obj.missing_information):
        return "status_rule"
    if obj.status == "insufficient_context" and (ids or not obj.missing_information.strip()):
        return "status_rule"
    return None

def validate(raw):
    obj, error = parse_answer(raw)
    return (obj, error) if error else (obj, check_rules(obj, provided_ids))

SAMPLES = json.loads((HERE / "samples.json").read_text(encoding="utf-8"))   # 모델이 보낼 수 있는 응답들
results = {key: validate(s["raw"])[1] for key, s in SAMPLES.items()}       # 응답마다 오류 이름 (None이면 통과)
