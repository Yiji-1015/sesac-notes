# 작업 인계 노트

마지막 정리: 2026-12-01 (Day31 FastAPI RAG 연동, Day32 Agent 도구 실행 제어 추가)

이 파일은 다음에 작업을 이어받는 사람(또는 AI)이 지금 상태를 바로 알 수 있게 적은 메모예요.
쓰는 규칙은 [`STYLE.md`](STYLE.md)가 기준이고, 여기에는 **무엇이 바뀌었고 무엇이 남았는지**만 적어요.

---

## 1. 이전 버전과 달라진 것

### 1-1. Day별 노트 → 주제별 페이지 (커밋 `965bcf3` ~ `37eac9e`)

- 예전에는 `notes/dayNN.html`로 강의 날짜마다 한 쪽이었어요.
- 지금은 `topics/` 아래에 **주제마다 한 쪽**이에요. 메인 화면(`index.html`)도 갈래(모델 / 백엔드)와 카테고리로 다시 묶었어요.
- 페이지마다 예제 코드 파일 하나(`examples/...`)를 단계별로 키워 가며 설명해요.
  - 코드 줄 끝의 `#@N`은 "N단계에서 추가된 줄"이라는 표시예요.
  - `# ① 이름` 주석이 페이지의 단계 번호와 1:1로 맞아요.
- 페이지에 나오는 숫자, 표, 그림은 모두 빌드할 때 예제를 실제로 돌려서 얻은 값이에요.
  - 풀이 문장 속 실행 결과 숫자도 f-string으로 실행 값을 넣어요. 설정 값(학습률 등), 데이터 크기, 수학 상수만 글로 써요.
  - "가장 높아요" 같은 말로 쓴 주장은 `S.claim(조건, "설명")`(`tools/stepcode.py`)으로 검사해요. 값이 바뀌어 주장이 틀리면 빌드가 멈춰요. 그러면 글을 고치면 돼요.
  - 손으로 쓴 HTML인 세 쪽(`document-reading`, `chunking`, `indexing`)은 아직 이 검사가 없어요.
- 본문에는 강의 이야기를 쓰지 않아요. 출처는 각 페이지 맨 아래 "원본 자료"에만 적어요.
- 옛 `notes/dayNN.html`은 아직 남아 있어요. `tools/build_llms.py`(→ `all-notes.md`, `llms.txt`)는 아직 옛 노트만 읽어요.

### 1-2. LLM_wiki 자료 합치기 (진행 중)

예전에 따로 만들던 LLM_wiki(지식 그래프 실험)를 이 사이트 하나로 합치는 중이에요.
지식 그래프 방식과 페이지끼리 링크로 잇는 방식은 쓰지 않기로 했어요.

| 커밋 | 합친 자료 | 바뀐 곳 |
|---|---|---|
| `0a2783f` | PRML 4~12강 | 머신러닝 기초 1~3쪽 보강, 4쪽 새로 만듦(SVM, 판별분석, 차원 축소) |
| `e5e9bd1` | UDL 3~18장 | 아래 표 |

`e5e9bd1`에서 바뀐 페이지:

| 페이지 | 바뀐 내용 |
|---|---|
| 딥러닝 기초 (`dl-tensor-training`, `dl-training-stability`) | ReLU 꺾임, 너비와 깊이, 초기화 크기, 옵티마이저(momentum 포함), 과적합, 가중치 분포 그림. 바꿔 보기 2개 |
| CNN (`cnn`) | ⑦단계 추가(잔차 연결, 배치 정규화, 깊이 16 vs 30). 학습된 필터와 층별 기울기 그림 |
| LLM 원리 (`llm-principles`) | 위치 벡터, attention mask 그림. 토큰 순서 섞기와 attention 표 크기 바꿔 보기 |
| 생성 모델 (`generative-models`) **새 페이지** | 같은 점 데이터로 정규분포, VAE, GAN, Flow, Diffusion을 만들고 정밀도와 재현율로 비교 |
| 그래프 신경망 (`gnn`) **새 페이지** | 가라테 클럽 34명 중 4명만 보고 소속 맞히기. MLP, 퍼뜨리기, GCN, 모으는 방법, 층 수, 과평활 |

- 메인 화면에 "생성 모델과 그래프" 카테고리를 새로 만들었어요.
- 새 용어는 `terms/day06~12.json`, `day20.json`에 넣었어요.

### 1-3. 화면(공통 CSS/JS) 변경

- 토글(`details.try`)을 열었을 때 표가 잘리던 문제를 고쳤어요. 표가 넓으면 가로로 스크롤돼요.
- 그림을 페이지 폭에 맞춰 크게 보여 주는 `chart` 표시를 `topics/steps.js`, `steps.css`에 추가했어요.

---

## 2. 남은 작업 (LLM_wiki 합치기)

위에서부터 차례로 할 계획이에요. 한 번에 한 묶음씩 하고, 묶음이 끝나면 확인한 뒤 커밋해요.

1. **NLP with Transformers 11장** (끝남). 나눈 방법과 결과:
   - 끝남: 1, 3, 11장 → "LLM 원리"를 **Transformer 구조**로 다시 씀 (`llm-principles.html`, 주소는 그대로)
   - 끝남: 2, 9장 → 새 쪽 **문장 분류와 미세조정** (`text-classification.html`, 예제 `examples/classify/`, 데이터는 `tools/make_issue_examples.py`로 만듦)
   - 끝남: 4, 7장 → 새 쪽 **토큰 분류와 질문 답변** (`token-classification.html`, 예제 `examples/tokens/`, 데이터는 `tools/make_token_examples.py`로 만듦)
   - 끝남: 5, 10, 6장 → 새 쪽 **작은 GPT와 디코딩** (`gpt-generation.html`, 예제 `examples/gpt/`, 말뭉치는 `tools/make_gpt_corpus.py`가 `all-notes.md`와 주제 페이지에서 만듦)
   - 끝남: 8장 → 새 쪽 **모델 가볍게** (`model-compression.html`, 예제 `examples/compress/`, 문장 분류 쪽 데이터를 그대로 씀)
     - 시간은 모델마다 기준 모델과 번갈아 재서 "기준의 몇 배"로 봐요. 모델을 따로따로 다른 때에 재면 PC 상태 때문에 계산이 똑같은 모델끼리도 40%까지 달라졌어요. 번갈아 재니 11% 안쪽
   - 모델은 받지 않고 이 PC에 있는 `multilingual-e5-small`로 해요. GPT는 작은 말뭉치로 직접 학습해요
2. **FML 이론 17장** (진행 중). 원본은 위키 요약(1.3KB)이 아니라 `source_file:`이 가리키는 OneDrive `자료/md/Foundations-ML/`의 장별 노트(11~23KB)를 읽어요.
   - 끝남: 커널(5, 6장) → 머신러닝 4쪽 `ml-svm-lda-pca.html`에 ⑧~⑩ 추가 (커널 행렬의 고윳값, Representer 정리와 leave-one-out, 랜덤 푸리에 특성). ①~⑦ 값은 그대로
   - 끝남: 부스팅(7장) → 머신러닝 4쪽 `ml-svm-lda-pca.html`에 ⑪~⑬ 추가 (AdaBoost 직접 짜기, 지수 손실과 train 오차의 상한, L1 마진). 2쪽 ⑩에는 4쪽으로 가는 링크만 넣었어요. 2쪽 뒤에 단계를 끼우면 3쪽 번호(⑬~⑰)가 밀려서 4쪽에 이었어요. ①~⑩ 값은 그대로
     - 이 작은 데이터에서는 트리를 늘려도 valid와 교차검증 점수가 좋아지지 않았어요(트리 50개가 가장 좋음). 페이지에도 그대로 적었어요
   - 끝남: 1~4장(PAC, Rademacher와 VC 차원, 모델 선택) → 새 쪽 **학습 이론: 몇 건이면 믿을 수 있나** (`ml-learning-theory.html`, 머신러닝 기초 5/5쪽, 예제 `examples/theory/learning_theory.py`). 정답 직사각형 + 잡음 10%인 가상 세상이라 진짜 오차를 정확히 계산해요. 1~4쪽 번호를 x/5쪽으로 바꿨어요
   - 계획에 없던 장: 8장(온라인 학습), 9장(다중 분류), 10장(랭킹), 11장(회귀), 12~13장(최대 엔트로피), 14장(알고리즘 안정성), 15장(차원 축소), 16장(오토마타 학습). 17장(강화학습)은 강화학습 1쪽에 합쳤어요
3. **Elastic ANN, Elasticsearch**: 백엔드의 embedding, indexing 페이지에 보강해요.
4. **llm-internals, vLLM, Solar Open 2, llm-judge** (진행 중)
   - 끝남: llm-internals, vLLM → 새 쪽 **요즘 LLM의 부품** (`llm-architectures.html`, 예제 `examples/llm_arch/`). 모델은 받지 않고 설정만으로 GPT-2, Llama, Mistral, Mixtral을 작게 만들어 비교 (CPU 10초쯤)
   - 끝남: llm-judge → 새 쪽 **LLM으로 답 채점하기** (`topics/backend/llm-judge.html`, 예제 `examples/llm/judge.py`). Anthropic SDK에 가짜 서버(MockTransport)를 붙여 실제 요청 모양을 관찰해요. 판정과 토큰 수는 가짜 서버의 고정 값이라 페이지에 그렇게 적었어요. 위키 원본은 짧아서, 겹치는 구조화 출력과 형식 복구는 Prompt와 출력 계약 쪽으로 넘기고 캐시 비용과 채점 신뢰도를 더했어요
   - 안 하기로 함: Solar Open 2
5. **"데이터 분석 기초" 카테고리** (끝남). 원본은 OneDrive `자료/md/통계/`, `Data-Science/`, `PRML/PRML02`, LLM_wiki `sources/ml-lifecycle.md`
   - `stats-describe.html` (예제 `examples/stats/describe_estimate.py`): 척도, 요약, 확률과 포아송 확인, 가상의 1년치 10만 건으로 표본 뽑기, 중심극한정리, 신뢰구간이 맞는 비율. 도입부에 데이터 분석 흐름(ML 생애주기 6단계) 표
   - `stats-tests.html` (예제 `examples/stats/tests_regression.py`): 검정력, t검정, 분산분석과 Tukey, 상관과 χ², 심슨의 역설, 회귀 표를 numpy로 계산(statsmodels 없음), 조절 효과와 평균 중심화, 다중 비교
   - 원래 실습 데이터(추천 정확도, 호텔 리뷰 CSV)는 찾지 못해서 업무 요청 100건(`examples/stats/data/requests.csv`, 머신러닝 예제에서 복사)으로 같은 분석을 다시 했어요
   - 안 넣음: 경희대 특강 "데이터 분석 기반 인공지능"(FCM, Hopfield, BAM, 퍼지 연상 메모리). 다른 쪽과 이어지지 않아서 남겨 뒀어요
6. **강화학습 카테고리** (끝남). 원본은 OneDrive `자료/md/MARL/`(11장), `UDL/19-Reinforcement-Learning.md`, `Foundations-ML/17-Reinforcement-Learning.md`
   - `rl-basics.html` (예제 `examples/rl/grid_world.py`): 4 × 8 격자 배달 로봇. 벨만 방정식, 가치 반복과 정책 반복, 밴딧, MC와 TD(0), SARSA와 Q-learning
   - `rl-deep.html` (예제 `examples/rl/deep_rl.py`, 빌드 6분): 막대 세우기를 물리식으로 직접 짬(gym 없음). DQN 장치 하나씩 빼기, REINFORCE와 베이스라인, A2C(λ 바꿔 보기), PPO
   - `rl-games.html` (예제 `examples/rl/matrix_games.py`): 행렬 게임의 내시, 미니맥스와 상관 균형 선형 계획, 가상 플레이, 후회 매칭, IGA와 WoLF, 반복 죄수의 딜레마
   - `rl-multiagent.html` (예제 `examples/rl/multi_agent.py`): 오르막 게임, 움직이는 과녁, 함께 드는 상자(중앙, 각자, VDN), 표 크기
   - 책과 다르게 나온 결과도 그대로 적었어요: TD(0)보다 MC가 빠름(1쪽 ⑤), 경험 재생만 쓴 DQN이 둘 다 쓴 DQN보다 나음(2쪽 ②), 둘뿐이면 VDN이 독립 학습보다 낫지 않음(4쪽 ③)
7. **밋업 자료 중 이론** (일부 끝남). 방침이 바뀌었어요: 읽기 노트 대신, 기존 쪽에 없는 이론만 골라 예제가 있는 주제 쪽으로 만들어요. 원본은 OneDrive `자료/md/Upstage10Talks/`
   - 새 카테고리 "추천과 평생 학습"
     - `recsys.html` (예제 `examples/recsys/recommend.py`): 가상 이용 기록 600 × 400. 인기순, 아이템과 사용자 이웃, BPR, EASE, LightGCN, 기록 수별 성능, 인기 편향. 경희대 추천 특강과 Lec01
     - `continual.html` (예제 `examples/continual/remember_forget.py`): 손글씨 숫자와 픽셀 섞은 숫자로 파국적 망각, 리플레이, EWC. 숫자 3 지우기를 다시 학습, 남은 것으로 더, 경사 상승, 작업 벡터 빼기로 비교. Lec03
   - `pretrain-data.html` ("LLM 학습 데이터와 평가", 예제 `examples/pretrain_data/mix_tokenizer.py`): 한국어 노트, 표준 라이브러리 설명문과 소스로 규칙 거르기, 중복 빼기, MinHash, BPE 압축률, 섞는 비율과 대리 토크나이저, 회귀로 비율 고르기. Lec04, Lec06. 영어와 코드 말뭉치가 파이썬 버전에 따라 조금 달라져요
   - `backend/multi-ref.html` ("LLM 활용", 예제 `examples/eval_refs/multi_ref.py`): `pages.jsonl` 문장을 해요/합니다/한다체 정답 셋으로 바꾸고 오류 둘을 넣어 BLEU, GLEU, 정답 합치기 네 가지, 짝마다 줄 세우기, 정답 늘리기. Lec05
   - 새 카테고리 "성능과 하드웨어": `backend/simd-speed.html` (예제 `examples/speed/simd_numpy.py`): 반복문과 NumPy, SIMD 다섯 단계, 자료형 폭, stride와 전치, 캐시 크기, 임시 배열, 마스크. 시간을 재는 쪽이라 다시 빌드하면 숫자가 조금씩 바뀌어요(주장은 `S.claim`으로 넉넉한 배수만 확인). LLM_wiki `everyone-should-know-simd`, PyCon 가속기 발표
   - 책이나 논문과 다르게 나온 결과도 그대로 적었어요: BPR이 단순한 이웃보다 낮음(추천 ④), 회귀가 고른 비율이 "서비스 비율 그대로"보다 조금 나쁨(데이터 ⑦)
   - `model/rl-reasoning.html` ("강화학습", 예제 `examples/reasoning_rl/verifiable_rl.py`): (a + b + c)의 일의 자리를 생각하고 답하기 vs 바로 답하기, 생각 SFT, pass@k, REINFORCE와 GRPO, 신호 없는 그룹, 단계별 보상, 미리 고른 문제. Lec04 3부, Lec09
     - 다르게 나온 결과: 미리 가끔 맞히는 문제만 고르면 오히려 낮아짐(⑥, 목록이 금방 낡음), SFT에서 출발하면 단계별 보상의 차이가 거의 없음(⑤)
   - `model/eval-select.html` ("LLM 학습 데이터와 평가", 예제 `examples/eval_select/pick_benchmarks.py`): 크기 8~48 모델 여섯 개의 에폭별 체크포인트로 평가 넷(작음, 큼, 쉬움, 픽셀 섞음) × 지표 둘(정답률, 손실)의 SNR, 문제 수, 초반 순서, 상관 군집. Lec04 1부
     - 다르게 볼 점: 픽셀 섞은 평가의 손실은 SNR이 높은데 순서가 거꾸로(⑤)
   - `model/codeswitch.html` ("언어 모델로 문제 풀기", 예제 `examples/codeswitch/mixed_language.py`): 노트 문장의 코드 스위칭 세기, 용어집 한국어/영어 이름으로 e5 설명 찾기, 교차 언어 일관성, 조금씩 섞기, 함께 적기. Lec10. 용어집(`terms/`)을 읽기 때문에 용어를 더하면 숫자가 바뀌어요. 용어를 더한 뒤 다시 빌드해요
   - 아직 안 넣은 Upstage 자료: Lec02(사람과 AI 협업), Lec09의 문화 VQA 부분, SP01(OpenClaw), SP03(영상 생성)
   - 아직 안 넣은 밋업 자료(LLM_wiki `wiki/sources/`): PyCon의 엣지 AI와 FastAPI 모듈러 모놀리스, OSSummit OpenSSF, 가짜연구소(에이전트 운영, 피지컬 AI), 컨텍스트 엔지니어링 밋업, 카카오 에이전트 자동화, open-code-review. 대부분 경험담이라 이론 쪽으로 만들 거리가 적어요
8. **업무, 도메인 자료**도 넣어요(본인만 보는 사이트라서 포함).
9. **정보처리기사 정리**를 넣어요.
10. **UDL 21장(윤리)**: 아직 안 넣었어요.

넣지 않기로 한 것:
- 트렌드 자료(daily-trends, 회사별 트렌드)는 업데이트가 멈춰서 빼요.
- 위키 자체를 관리하던 메타 파일은 옮기지 않아요.
- 위키의 개체(entity) 항목은 페이지가 아니라 용어집 항목으로 옮겨요.

그 밖에 해 둘 일:
- (끝남) `README.md`를 주제별 구성으로 고쳤어요. 카테고리가 늘면 README의 "무엇이 있나" 표도 같이 고쳐요.
- (끝남) `tools/build_llms.py`가 `index.html`의 순서대로 주제 페이지를 읽어, `-data.js`의 실행 결과(표, 줄 상자, 그림 설명)까지 `all-notes.md`에 넣어요. 옛 RAG 세 쪽(`document-reading`, `chunking`, `indexing`)은 결과 형식이 달라서 본문 글만 들어가요. 페이지를 고친 뒤 `python tools/build_llms.py`를 다시 돌려요.
- 부트캠프 강의는 계속 진행 중이에요. 새 강의는 맞는 주제 페이지에 보강하거나 새 주제 페이지로 넣어요.

---

## 3. 작업할 때 알아 둘 것

### 백엔드 외전: 만들 때 지킬 것 (2026-11-26, 11-27에 옮김)

- `topics/backend/principles.html` (생성기 `tools/pages/principles.py`, 예제 `examples/principles/principles.py`). 처음엔 트랙에 속하지 않는 "공통" 블록(`topics/common/`)이었는데, 2026-11-27 사용자 요청으로 백엔드의 "외전: 서비스를 완성하는 흐름" 카테고리로 옮기고 `track="백엔드"`로 바꿨어요. 공통 블록, 그 CSS, 필터 JS의 예외, pagekit의 "공통" 태그는 지웠어요
- 같은 날 말투도 고쳤어요: "어디서나 통하는", "습관", "기억하기 쉬워요", "외우기보다 … 오래 남아요" 같은 가르치는 말을 단정적인 문장으로(STYLE.md 7장)
- 실습 안내문에 되풀이된 주의 문구 11개 + 노트를 만들며 겪은 2개(판 적기, 멱등한 재시도) = 원칙 13개, 네 묶음. 위쪽 표는 원칙마다 다른 쪽의 "어겨 본 장면" 단계로 링크하고, `L(page, n)`이 그 쪽에 `id="sN"`이 정말 있는지 `S.claim`으로 확인해요. 다른 쪽의 단계 번호를 바꾸면 이 쪽을 다시 빌드해서 링크를 확인해요
- 장면이 없던 원칙만 ①~⑦ 작은 예제(서로 독립, 외부 연결 없음, 가상의 스터디룸 예약)로 어겨 봐요. 실습 코드와 데이터는 옮기지 않았어요
- ⑥은 이 저장소의 `topics/*/*-data.js`에 적힌 실행 환경을 읽어서, 쪽마다 판이 다른 라이브러리를 세요. 쪽을 새로 빌드하면 값이 바뀌어요(주장은 "다섯 개 넘게"만 확인)
- 빌드: `C:/practice_assignment/.venv/Scripts/python.exe tools/pages/principles.py` (몇 초, GPU와 DB 필요 없음). 필요한 패키지는 pydantic, httpx, python-dotenv
- 새 원칙을 넣을 때: 이미 어겨 본 장면이 있으면 링크만, 없으면 예제 단계 하나. 조건이 붙는 원칙(대체 경로는 드러나게, 남의 응답은 필요한 것만 엄격하게, 재시도는 멱등할 때만)은 조건까지 같이 적어요

### 메인을 수업과 수업 밖으로 나눔 (2026-11-30)

- 사용자 요청: 다 보려 했는데 다 못 볼 것 같으니 수업에 해당하는 것과 아닌 것을 나눠 달라
- 나눈 기준은 쪽마다 맨 아래 '원본 자료'예요. Day가 있으면 수업(27쪽), "수업에서 따로 다루지 않았어요"나 책, 발표만 있으면 수업 밖(24쪽). 외전 두 쪽은 수업 자료(Day25 튜터 안내서, 실습 안내문)에서 나와서 수업 쪽에 뒀어요
- `index.html`: 갈래(`section.track`) 안을 `div.part`(`data-part="class"` / `"extra"`) 둘로, 섞여 있던 카테고리는 떼어 냄(머신러닝 더 깊이, LLM 더 깊이, LLM 답 채점). 툴바 "📘 수업만"이 `.part.extra`를 숨기고 `localStorage.onlyClass`에 기억해요
- `tools/build_llms.py`가 `div.part-label`도 읽어서 llms.txt 목차가 "갈래 > 부분 > 카테고리"가 돼요
- 쪽 단위로만 나눴어요. 수업 쪽 안에 합친 책 내용(머신러닝 기초의 PRML, 딥러닝 기초와 CNN의 Understanding Deep Learning, Transformer 구조의 NLP with Transformers)은 아직 쪽 안에서 따로 표시하지 않았어요

### 머신러닝 기초 세 쪽을 쪽마다 혼자 서게 나눔 (2026-11-30)

- 문서 적재 세 쪽(아래 절)과 같은 이유(STYLE.md 5.1 "쪽 하나로 서요")로, 회귀와 분류, 트리와 앙상블, 교차검증, 평가지표, 특성 설계, 군집이 `examples/ml/requests_model.py` 하나(①~⑰)를 이어 키우던 것을 세 파일로 나눴어요. 같이 쓰는 건 `examples/ml/data/`의 `requests.csv`, `split_manifest.csv`뿐이에요
  - `regression_classification.py` ①~⑦: 옛 ①~⑦ 그대로
  - `trees_cv.py` ①~⑥: ① 준비(읽기, train과 valid 나누기, `build`)를 새로 두고 옛 ⑧~⑫ → ②~⑥. `evaluate`는 ④에서 정의해요. test는 꺼내지 않아요
  - `metrics_clustering.py` ①~⑥: ① 준비(읽기, 셋으로 나누기, `build`, 로지스틱 회귀)를 새로 두고 옛 ⑬~⑰ → ②~⑥. ④에서 `dev`, `cv`, `cv_f1`과 로지스틱 후보 둘의 교차검증을, ⑥에서 포레스트와 XGBoost 후보(트리 쪽과 같은 설정)를 더해 넷 중 하나를 골라요
  - 세 파일을 따로 돌린 값(기준선, 회귀와 분류 지표, 가중치, 트리 점수, 중요도, 교차검증 점수, 비용, AUC, 실루엣, 고른 모델 xgboost, test 점수)이 옛 파일의 값과 모두 같은 걸 확인했어요. 쪽의 실행 결과도 번호만 바뀌었어요. 평가지표 쪽 ⑥ 상자에 후보 넷의 교차검증 평균 한 줄을 더했어요(그 쪽에서 직접 재니까)
- 생성기 `tools/pages/ml_basics.py`는 `CODES[1..3]`, `runner(p)`로 쪽마다 그 파일만 돌려요. 바꿔 보기의 `run(k, patch)` 번호도 새 번호예요(트리 가지치기 `run(2)`, learning_rate `run(6)`)
- 다섯 쪽 머리의 "머신러닝 기초 N/5쪽"과 이전/다음 링크를 "모델 > 머신러닝 기초"로 바꿨어요(문서 적재와 같게). 읽는 순서는 각 쪽 "이어서 볼 주제"에 있어요
- `ml_more.py`는 두 쪽을 만들어요: `ml-svm.html`(`svm_margin.py` ①~⑩)과 `ml-lda-pca.html`(`lda_pca.py` ①~⑤). 12/23에 한 쪽이던 `ml-svm-lda-pca.html`(`more_models.py` ①~⑬)을 나눈 것이라, 이 문서의 앞쪽 기록에 나오는 단계 번호는 옛 번호예요. 다른 쪽 값을 인용할 때 `regression_classification.py`를 ⑤까지, `trees_cv.py`를 ⑥까지 돌려서 가져와요. "1쪽 ⑤", "2쪽 ⑫", "3쪽 ⑰" 같은 말은 학습 이론 쪽(`ml_theory.py`)까지 모두 쪽 이름과 링크(`#sN`)로 바꿨어요
- ⚠️ SVM 쪽과 학습 이론 쪽은 전에 다른 환경(Python 3.13.5, scikit-learn 1.9.0)에서 빌드됐었어요. 이번에 `C:/practice_assignment/.venv`(scikit-learn 1.8.0)로 다시 빌드하니 SVM 쪽 ⑫의 "깊이 3 AdaBoost의 500번 뒤 valid 오차"가 0.45 → 0.40으로 바뀌었어요(코드는 그대로, 판 차이). 그 문장의 조사는 값에 따라 붙게 고쳤어요. 다른 값은 모두 같아요
- 그림은 글자가 바뀐 두 장(`roc_curve.png`의 "①의 로지스틱", `tree_depth3.png`의 "②의 깊이 3 트리")만 새로 올렸어요. 다른 그림은 다시 그려도 화소가 같아서 그대로 뒀어요
- 빌드: `HF_HUB_OFFLINE=1 C:/practice_assignment/.venv/Scripts/python.exe tools/pages/ml_basics.py`, 같은 식으로 `ml_more.py`, `ml_theory.py` (GPU와 DB 필요 없음)

### 인덱싱과 문서 읽기를 핵심부터 다듬음 (2026-12-23)

- 인덱싱: ① 벡터, ② 넣기, ③ 검색, ④ 바뀐 문서를 한 묶음으로 바꾸기. 판 번호, 개수 확인, 공개는 빼고 "실제로 할 때"에 글로만. 손으로 쓴 HTML과 `tools/io_indexing.py`를 없애고 `tools/pages/indexing.py` 하나로 만들어요(`NOTES_PG_ENV` 필요, 노트 전용 DB를 만들었다 지워요)
- 문서 읽기: manifest와 SHA-256을 빼서 ①~⑦이 ①~⑥이 됐어요. `out/units.json`은 바이트까지 그대로라 Chunking 쪽은 바뀌지 않아요. HTML은 여전히 손으로 고치고, 값은 `tools/io_ingest.py`가 만들어요
- 아래 11/30 기록의 단계 번호와 `io_indexing.py`는 옛 것이에요

### 문서 읽기, Chunking, 인덱싱을 쪽마다 혼자 서게 나눔 (2026-11-30)

- 사용자 질문: 메인의 "문서 적재 (3쪽, 코드 하나로 이어짐)"이 꼭 있어야 하나, 안 이어지게 할 수 없나. RAG 네 쪽과 같은 이유(STYLE.md 5.1 "쪽 하나로 서요")로 나눴어요
- `examples/ingest/ingest.py`(①~⑱)를 지우고 세 파일로: `read_docs.py`(①~⑦, raw/ → out/units.json), `chunk_docs.py`(①~⑥, out/units.json → out/chunks.json), `index_docs.py`(①~⑤, out/chunks.json → PostgreSQL). 쪽 사이에 오가는 건 입력 파일뿐이에요
  - 세 파일을 따로 돌린 결과(units.json, chunks.json, dropped.json)가 옛 파일의 결과와 바이트까지 같은 걸 확인했어요. 쪽의 실행 결과 값도 번호만 바뀌고 모두 같아요
  - `out/units.json`도 무시 목록에 걸려 있어서 `git add -f`로 올렸어요(Chunking 쪽의 입력)
- 생성기(`tools/io_ingest.py`, `io_chunking.py`, `io_indexing.py`)는 임시 폴더에 입력 파일을 넣고(`stepcode.workdir(EX, setup=...)`) 그 쪽 파일만 돌려요. "14일 → 21일" 실험은 원문(raw/) 대신 units.json의 guide.md 글을 고쳐서 해요. 인덱싱의 판 2 조각은 고친 units.json으로 `chunk_docs.py`를 실제로 돌려 만들어요
- 쪽의 HTML(손으로 쓴 것)은 번호를 바꾸고(Chunking ⑧~⑬ → ①~⑥, 인덱싱 ⑭~⑱ → ①~⑤), "1쪽, 2쪽, 3쪽" 말을 쪽 이름으로, 앞 쪽 결과는 "입력"으로 바꿨어요. 머리의 "문서 적재 2/3쪽" 줄은 다른 쪽처럼 "백엔드 > 검색과 RAG"로
- 다른 곳: 만들 때 지킬 것의 장면 링크 `indexing#s17` → `#s4`, RAG 서비스와 검색 고치기, Embedding 쪽의 "문서 적재 1~3쪽", "문서 적재 3. 인덱싱" 글
- 빌드: `tools/io_ingest.py`(OCR 필요), `tools/io_chunking.py`, `NOTES_PG_ENV=<.env> tools/io_indexing.py`(노트 전용 DB를 만들었다 지워요). 모두 `HF_HUB_OFFLINE=1`
- 머신러닝 기초 세 쪽도 같은 날 떼어 냈어요(바로 위 절). 아직 코드 하나를 나눠 쓰는 쪽: 딥러닝 기초 두 쪽(`examples/dl/points_net.py` ①~⑤ → ⑥~⑪, `tools/pages/dl_basics.py`). "N쪽 ⑥" 식으로 다른 쪽 단계를 가리키는 말은 강화학습, 데이터 분석 기초 쪽에도 남아 있어요

### RAG 네 쪽을 혼자 서게 다시 씀 (2026-11-26)

- 사용자 피드백: "실습 코드와 무리하게 이으려니 더 어렵고 복잡하다. 실습 코드를 몰라도 이해되게." 그래서 RAG 서비스, 검색 고치기, RAG 평가, AI Agent가 `examples/rag/rag_service.py` 하나(①~㉜, 1,041줄)를 이어 키우던 것을 **쪽마다 따로 실행되는 예제**로 바꿨어요(STYLE.md 5.1 "쪽 하나로 서요")
- 네 쪽 모두 단계는 ①~⑦, `range [1, 7]`. 같이 쓰는 건 데이터뿐이에요: `examples/ingest/out/chunks.json`(12조각), `examples/rag/data/`의 `more_chunks.json`(14조각), `gold.json`, `answer_reviews.json`
- 뺀 것: 가짜 HTTP 서버(MockTransport, Responses API 모양), 응답 묶음(raw, parsed, parsing_error), state 키 규칙, 요청 모델과 켜고 끄는 값, 매 쪽의 FastAPI 단계, PostgreSQL 연결, create_agent. 필요한 설명은 각 쪽 '실제로 할 때'에 글로 남겼어요
- LLM 자리는 모두 '미리 정한 답을 돌려주는 함수'예요(RAG 서비스 `fake_llm`, 검색 고치기 `fake_llm`, AI Agent `fake_model`). RAG 평가는 답 문장을 검토표에서 그대로 써요
- 만들 때 지킬 것(`principles.py`)의 장면 링크를 새 번호로 바꿨어요. RAG 서비스 ⑥의 "langchain-openai 판에 따라 깨진 JSON이 예외로 온다" 장면은 사라져서, '판을 적어 두기' 원칙은 RAG 평가 ①(묶음의 판과 조각의 판)으로 잇게 바꿨어요
- 문서 적재 세 쪽도 2026-11-30에 떼어 냈어요(바로 위 절)

### Day32 (2026-12-01) LangChain Agent & Tool Control

- 백엔드 > Agent의 <code>topics/backend/agent-tool-control.html</code>. 원고는 <code>tools/pages/agent_control.py</code>, 독립 예제는 <code>examples/agent_control/agent.py</code>, 용어는 <code>terms/day32.json</code>이에요.
- 2026-12-23에 다시 씀: ①에서 <code>create_agent</code>로 끝까지 돌리고(찾기, 읽기, 지우기 도구), ②~⑤는 사고를 하나씩 막아요. ② 타입 힌트로 틀린 입력 돌려주기, ③ <code>wrap_tool_call</code>로 지우기 멈추기, ④ <code>ToolCallLimitMiddleware</code>, ⑤ 성공한 <code>ToolMessage</code>로 완료 판단. 모델 자리는 적어 둔 응답을 내는 가짜 모델이고 DB는 쓰지 않아요.
- 원본은 <code>강의자료-원본/Day32_20261201.html</code>이에요. 예제는 FastAPI 요청을 새로 정의하지 않고 도구 실행과 업무 완료 검증에 집중해요.
- 실습 venv에서 <code>python tools/pages/agent_control.py</code>로 생성해요. 외부 모델 키와 DB 서버 없이 실행돼요.

### Day31 (2026-11-30) FastAPI & LangChain Integration

- 백엔드 > 검색과 RAG의 <code>topics/backend/rag-api.html</code>. 원고는 <code>tools/pages/rag_api.py</code>, 독립 예제는 <code>examples/rag_api/service.py</code>, 용어는 <code>terms/day31.json</code>이에요.
- 2026-12-23에 다시 씀: RAG는 제목을 맞춰 보는 작은 클래스로 두고, 주제는 그 바깥이에요. ① <code>@app.post</code>, ② <code>Field</code>와 422, ③ <code>lifespan</code>, ④ <code>exception_handler</code>와 503. ④의 처리 함수는 ③의 앱 안에 <code>#@4</code> 줄로 끼워요(앱이 첫 요청을 받은 뒤에 등록하면 적용되지 않아서).
- 원본은 <code>강의자료-원본/Day31_20261130.html</code>이에요. 실습 venv에서 <code>python tools/pages/rag_api.py</code>로 생성해요. 외부 모델 키와 DB 서버 없이 실행돼요.

### Day29 (2026-11-26) AI Agent Fundamentals와 Tool Calling

- `topics/backend/agent-tools.html` "AI Agent와 도구" (생성기 `tools/pages/agent_tools.py`, 예제 `examples/agent_tools/agent.py`, 167줄). 백엔드 카테고리 "Agent", RAG 지도에 "Agent가 고를 때" 줄
- 도구 둘: `search_rules`(e5로 26조각에서 2개, `@tool`)와 `lookup_reservation`(SQLite 메모리 DB, `PRAGMA query_only`, `WHERE member_id`, member_id는 `InjectedToolArg`로 모델에게 숨김, `Field(ge=1, strict=True)`). DB 서버도 GPU도 필요 없어요
- 메시지는 role(user, assistant, tool)과 tool_calls를 가진 dict. 앱의 `execute`가 허용 목록, 입력 검사, 회원 주입을 맡고, `run_agent`가 `max_steps=4`로 반복
- 실제로 나온 동작: 잘못된 입력 invalid_args, 남의 예약은 없는 번호와 같은 not_found_or_forbidden, 없는 도구 unknown_tool, 반복은 tool_call_limit로 중단, DB 장애는 db_unavailable. 지어낸 출처 [99]는 `check_answer`에서 막힘. 회귀 시나리오 6개는 모두 통과하고, PLANS를 바꿔 예약 조회를 빼먹게 하면 '둘 다'만 실패
- 빌드: `HF_HUB_OFFLINE=1 C:/practice_assignment/.venv/Scripts/python.exe tools/pages/agent_tools.py` (몇십 초)
- 처음 판(같은 날 오전)은 PostgreSQL과 create_agent, ToolCallLimitMiddleware, FastAPI까지 돌렸어요. 그때 venv에 `langchain` 1.5.2(langgraph 1.2.24 같이)를 설치했어요(사용자 허락)
- 원본: `강의자료-원본/Day29_20261126_AI_Agent_Tool_Calling.html` (내용은 `globalThis.DAY29_DATA` JSON 안). 용어 `terms/day29.json`, 용어집의 Day29 링크는 이 쪽으로
- Day29 당시 예고와 실제 Day31, Day32 원본 제목이 달라요. 반영한 내용은 위의 각 Day 항목에 적었어요.

### Day28 (2026-11-25) RAG Evaluation과 Debugging

- `topics/backend/rag-eval.html` "RAG 평가" (생성기 `tools/pages/rag_eval.py`, 예제 `examples/rag_eval/evaluate.py`, 138줄). "검색과 RAG" 카테고리의 검색 고치기 다음, RAG 지도에 "잘 되는지 잴 때" 줄
- 정답 묶음 `examples/rag/data/gold.json`(15문항, 답 없는 질문 2, 등급 1과 2, chunk_id로 적음), 답 검토표 `answer_reviews.json`(사람이 주장마다 판정). Q04, Q12는 일부러 근거 없는 주장을 섞은 답
- 설정 셋(A e5만, B 재정렬, C 다시 쓴 질문 + 재정렬) × 15문항. 다시 쓴 질문은 파일 안에 고정(`REWRITTEN`). 재정렬은 GPU에서 실제로 돌려요
- 실제로 나온 결과: 후보 Recall은 셋 다 0.92(Q05 상호대차는 후보 밖), Context Recall@3 0.73 → 0.88, MRR 0.76 → 0.92, Q10은 재정렬로 nDCG가 조금 내려감, 숫자 규칙은 Q12는 잡고 Q04는 놓치고 Q05는 헛통과, 핵심 사실 글자 대조는 Q09에 0, 충실성 평균 0.92로 기준은 넘었지만 근거 없는 답 둘 때문에 품질 기준에서 막힘
- 단계 번호를 ⑳ 너머로 늘린 것(`tools/stepcode.py`, `tools/pagekit.py`, `topics/steps.js`가 ㉑~㉟를 받음)은 그대로 둬요
- 빌드: `HF_HUB_OFFLINE=1 C:/practice_assignment/.venv/Scripts/python.exe tools/pages/rag_eval.py` (1분 안쪽, GPU 필요). 시간 값은 실행마다 조금 달라요
- `examples/ingest/out/chunks.json`과 `units.json`은 무시 목록(`examples/*/out/`)에 걸려 있어서 `git add -f`로 올려 뒀어요
- 원본: `강의자료-원본/Day28_20261125_RAG_Evaluation_Debugging.html` (내용은 `globalThis.LECTURE_DATA` JSON 안). 용어 `terms/day28.json`, 용어집의 Day28 링크는 이 쪽으로

### Day27 (2026-11-24) LangChain RAG와 Reranking

- `topics/backend/rag-rerank.html` "RAG 검색 고치기" (생성기 `tools/pages/rag_rerank.py`, 예제 `examples/rag_rerank/search_fix.py`, 140줄). RAG 지도의 "벡터 검색 → 검색 고치기 → Prompt와 Context"
- 조각: 인덱싱 쪽 12개 + `examples/rag/data/more_chunks.json` 14개(`tools/make_rag_more.py`로 만든 가상 안내문). 2025년 공지만 `current: false`
- 질문 6개와 정답 조각은 ②의 `TESTS`. 다시 쓰기의 LLM 자리는 `fake_llm`(보내는 Prompt는 실제와 같음). 재정렬은 `BAAI/bge-reranker-v2-m3`를 **CUDA GPU에서 실제로** 돌리고, GPU가 없으면 ⑥에서 멈춰요. 모델은 2026-11-24 사용자 허락으로 받았어요(HF 캐시 약 2.2GB)
- 실제로 나온 결과: 다시 쓰기가 후속 질문 둘을, 재정렬이 '안 가면' 질문을, 용어 넓히기가 '상호대차'(e5 11위, 후보 밖)를 고쳐요. 상호대차는 재정렬 1위지만 점수 0.002. 두 해 공지는 점수가 거의 같아 판 조건으로 걸러요. 재정렬 시간은 batch_size 16 단위로 늘어요
- 빌드: `HF_HUB_OFFLINE=1 C:/practice_assignment/.venv/Scripts/python.exe tools/pages/rag_rerank.py` (1분 안쪽)
- 원본: `강의자료-원본/Day27_20261124_LangChain_RAG_Reranking.html`. 용어 `terms/day27.json`, 용어집의 Day27 링크는 이 쪽으로

### Day26 (2026-11-23) Basic RAG와 LangChain

- 2026-12-23에 RAG 서비스를 다시 씀: ①~⑤(찾기, 넣기, 답하기, 답이 없을 때, 출처 확인). 아래의 단계 설명은 예전 것이에요.
- `topics/backend/rag-service.html` "RAG 서비스" (생성기 `tools/pages/rag_service.py`, 예제 `examples/rag/rag_service.py`, 162줄). RAG 지도의 "질문에 답할 때" 줄 끝(검사와 출처)
- ① 찾기, ② Document와 Runnable, ③ 근거 고르기(후보 수, 넣을 수, 글자 예산, 넣은 조각만 출처로), ④ Prompt, ⑤ 모델 자리의 가짜 함수(`RunnableLambda(fake_llm)`, AIMessage), ⑥ 답 검사(Pydantic `Answer`, 출처 번호, status 조합, 여섯 가지 답), ⑦ 서비스(정보 부족과 RagError 구분)
- 검색 대상은 인덱싱 쪽의 가람 도서관 조각 12개, e5로 메모리에서 검색. 키도 비용도 없어요
- 빌드: `HF_HUB_OFFLINE=1 C:/practice_assignment/.venv/Scripts/python.exe tools/pages/rag_service.py`
- 이 PC의 venv에 `langchain-core` 1.8.4, `langchain-openai` 1.8.5를 설치했어요(사용자 허락). 지금 예제는 langchain-core만 써요
- 원본: `강의자료-원본/Day26_20261123_Basic_RAG_LangChain.html`. 용어 `terms/day26.json`, 용어집의 Day26 링크는 이 쪽으로

### 백엔드 외전 (2026-11-20)

- `topics/backend/service-flow.html`: 로직 밖에서 서비스를 완성하기. 2026-12-23에 다시 씀: ① 한 함수에 다 넣기, ② 트랜잭션, ③ 업무와 HTTP 나누기, ④ 설정 빼기. 원고 `tools/pages/service_flow.py`, 예제 `examples/service_flow/service.py` 한 파일(임시 SQLite). Postman 파일, README, `.env.example`, `--newman` 검증은 지웠고 git 기록(`9780dd1`)에 있어요.
- `terms/day25.json` 용어를 추가했어요. `glossary.html`의 Day25 링크는 외전으로 연결해요. 옛 `notes/day25.html`은 만들지 않았어요.
- 이 페이지의 검증은 실제 PostgreSQL, E5, LLM, 동시 부하 시험을 포함하지 않아요. 원본 자료는 계속 `강의자료-원본/`에만 둬요.

### 2부 Day05 (2026-12-24) Docker

- `topics/backend/docker.html`(원고 `tools/pages/docker_basic.py`, 예제 `examples/docker_basic/`)과 `topics/backend/docker-compose.html`(원고 `tools/pages/docker_compose.py`, 예제 `examples/docker_compose/`)
- 자라는 코드가 파이썬이 아니라 Dockerfile과 `compose.yaml`이에요. 단계 k까지만 쓴 파일로 실제 빌드하고 켜요. 공통 도구는 `tools/notes_docker.py`
- 빌드: Docker Desktop을 켜고 시스템 Python으로 실행해요. 쪽마다 1분쯤 걸리고 PyPI에서 패키지를 받아요. 둘 다 8000번 포트를 쓰니 하나씩 실행해요. 이미지 `memo`, `docker_compose-app`과 그 컨테이너, 볼륨만 만들고 지워요
- GPU 이미지, 클라우드, 다른 PC로 옮기기는 실행하지 않았어요. 용어 `terms/day37.json`

### 2부 Day06 (2026-12-28) 인공신경망

- 새 쪽 `topics/model/bean-net.html`(원고 `tools/pages/bean_net.py`, 예제 `examples/bean_net/bean_net.py`). 콩 표는 `examples/clean/data/dry_bean.csv`를 같이 써요. 빌드는 CPU로 1분 안쪽이고, ⑥은 새 Python을 따로 켜서 파일만으로 같은 답이 나오는지 확인해요
- `dl-tensor-training` ③에 XOR, ④에 제곱 오차의 기울기(`square` 상자, 0.5와 `* 2` 비교)와 숫자 하나씩으로 따라가는 역전파를 더했어요(`tools/pages/dl_basics.py`). 자라는 코드 `points_net.py`는 그대로예요
- 잔차 블록은 CNN ⑦에 있어서 링크만 했고, 해시 대조, 실험노트, 인계 파일은 넣지 않았어요. 용어 `terms/day38.json`

### 2부 Day07 (2026-12-29) CNN과 Vision

- 새 쪽 `topics/model/photo-classifier.html`(원고 `tools/pages/photos.py`, 예제 `examples/photos/photo_classifier.py`). 처음 실행할 때 ResNet18 가중치 45MB를 받고, 빌드는 CPU로 1~2분이에요
- 사진 481장은 Open Images의 CC BY 2.0이에요. 출처 `examples/photos/data/sources.csv`를 빼면 안 돼요. 사람 얼굴이 보이거나 정답이 틀린 사진은 골라냈고, 말과 코끼리는 사람이 많이 나와서 쓰지 않았어요
- `transfer-learning`: 고정한 Backbone을 `eval()`로 두게 고쳤어요. 그랬더니 valid를 다 맞혀서, ⑥⑦의 오류 분석과 무게 주기는 처음부터 배운 ② 모델로 바꿨어요
- `cnn` ③에 컬러 무늬 계산을 더했고, ⑦은 PyTorch 2.14에서 잔차 연결만으로는 실패하는 seed가 있어 글을 고쳤어요. 학습 결과는 스레드 수(`OMP_NUM_THREADS`)에 따라서도 조금 달라져요

### 2부 Day08 (2026-12-30) 시퀀스와 Agent

- 원본 HTML이 61MB인데 57MB는 안에 묶인 실습 ZIP이에요. 본문은 `const DATA=` JSON 안의 `scenes`에 있어요
- `topics/model/power-forecast.html`(원고 `tools/pages/power.py`, 예제 `examples/power`). 데이터는 jenfly/opsd(MIT)이고, 저작권 표시를 원본 자료 칸에 남겨 뒀어요
- `topics/backend/mcp-tools.html`(원고 `tools/pages/mcp_tools.py`, 예제 `examples/mcp`). `mcp` 2.x로 썼어요. 1.x와 이름이 달라요(`FastMCP` → `MCPServer`, `ClientSession` → `Client`)
- `sequence-models` ④에 문 계산과 기울기 표를 더했어요
- 만들지 않은 것: Transformer 다시 설명, 세 모델을 한 API로 묶기, 모델 교환과 보고서 (겹치거나 부수 로직)

### 2부 Day09 (2026-12-31) LangGraph

- `topics/backend/langgraph.html`(원고 `tools/pages/langgraph_flow.py`, 예제 `examples/refund`). 예제 폴더 이름을 `langgraph`로 하면 패키지 이름과 헷갈려서 `refund`로 했어요
- ⑤의 `interrupt`와 체크포인터는 원본에 말로만 나와서 공식 문서를 보고 더했어요. Thread와 Checkpoint는 01-05에 다시 나올 예정이에요
- 만들지 않은 것: 노드 7개짜리 통합 Agent(FastAPI, 설정, 검증기, mock/live 전환). 부수 로직이 많고 `rag-api`와 겹쳐요

### 페이지 만들기

- 페이지마다 `tools/pages/*.py` 빌드 스크립트가 있어요. 실행하면 예제를 단계별로 돌리고, 결과를 담아 `topics/.../*.html`과 `*-data.js`를 다시 만들어요.
  - 단계를 나누고 실행하는 도구: `tools/stepcode.py`
  - 페이지를 조립하는 도구: `tools/pagekit.py`
  - 그림 스타일: `tools/visuals/vstyle.py`
- 그림은 `topics/model/img/<주제>/`에 저장돼요.
- 용어를 추가하면 `terms/dayNN.json`에 넣고 `python build_glossary.py`를 실행해요.
- 처음 나오는 용어는 그 자리에서 설명해야 해요. 페이지를 고친 뒤에는 "아래에서 처음 설명하는 용어를 위에서 먼저 쓰고 있지 않은지" 검사해요.
- 가운뎃점 "·"은 쓰지 않아요.

### 실행 환경

- 시스템 Python 3.13에 scikit-learn, torch(CPU), torchvision을 설치해서 빌드했어요. 수업용 가상환경은 지금 PC에 없어요.
- `llm_principles.py`(Transformer 구조 쪽)는 e5-small 모델로 층 안의 계산을 직접 해 보는 쪽이라, 모델이 없는 PC에서는 아무 파일도 바꾸지 않고 끝나요. 이 쪽을 고치려면 e5-small이 있는 PC에서 빌드해요.
- `gen_models.py`는 모델 다섯 개를 학습해서 CPU로 2~4분 걸려요.
- 다른 PC(`C:\practice_assignment\.venv`, Python 3.13.16, PyTorch 2.14 cu130, scikit-learn 1.8)에서 다시 빌드한 적이 있어요. 그때 생성 모델 쪽과 CNN ⑦의 값이 PyTorch 버전 차이로 조금 바뀌었고, 말로 쓴 주장은 모두 그대로 맞았어요.
- 로컬에서 보기: 저장소 폴더에서 `python -m http.server 5174`를 실행하고 http://localhost:5174 를 열어요.

### Git

- 이 폴더는 따로 된 저장소예요: https://github.com/Yiji-1015/sesac-notes (`main` 브랜치, GitHub Pages로 배포).
- 상위 `personal` 저장소와는 별개예요. 이 폴더의 작업을 상위 저장소로 커밋하거나 push하지 않아요.
- 줄바꿈 문자(CRLF/LF)만 다른 파일 60여 개가 늘 "수정됨"으로 보여요. 내용은 같으니 커밋에 넣지 않아요.
  - 실제로 바뀐 파일만 찾으려면 `git diff --ignore-cr-at-eol --name-only`와 `git ls-files --others --exclude-standard`를 써요.
- 커밋 메시지는 파일에 써서 `git commit -F 파일`로 넣어요. PowerShell에서 표준 입력으로 넘기면 깨져요.
