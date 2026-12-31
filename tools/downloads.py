"""주제 페이지마다 '직접 실행해 보기' 상자와 실습 파일 압축을 만든다.

    python tools/downloads.py

- 데이터나 다른 파일이 필요한 페이지: downloads/<페이지>.zip (코드 + 필요한 파일 + README.txt)
- 파이썬 파일 하나로 끝나는 페이지: 그 파일을 바로 받는 버튼
압축 안의 폴더 구조는 저장소와 같아요 (예제가 옆 폴더의 파일을 읽어서요).
예제 코드나 데이터를 고친 뒤에는 이 도구를 다시 실행하세요. 새 페이지는 아래 PAGES 에 한 줄 더해요.
"""
import ast
import re
import sys
import zipfile
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = "https://yiji-1015.github.io/sesac-notes/"

# 파일 말고 따로 있어야 하는 것
E5 = "처음 실행할 때 Embedding 모델 <code>multilingual-e5-small</code>(약 470MB)을 자동으로 내려받아요."
E5_TOK = "처음 실행할 때 <code>multilingual-e5-small</code>의 토크나이저(약 20MB)를 자동으로 내려받아요."
RERANK = "처음 실행할 때 리랭커 모델 <code>bge-reranker-v2-m3</code>(약 2.2GB)도 내려받아요. 코드가 GPU를 쓰도록 되어 있어서 <b>NVIDIA GPU(CUDA)와 CUDA용 PyTorch</b>가 있어야 끝까지 실행돼요."
PG = "<b>PostgreSQL</b>과 빈 연습용 DB가 있어야 해요. 접속 정보는 환경 변수 <code>PGHOST</code>, <code>PGPORT</code>, <code>PGUSER</code>, <code>PGPASSWORD</code>, <code>PGDATABASE</code>로 넣어요."
PGV = PG.replace("<b>PostgreSQL</b>과", "<b>PostgreSQL + pgvector</b>와")
PG_URL = "<b>PostgreSQL</b>과 빈 연습용 DB가 있어야 해요. 접속 주소는 환경 변수 <code>DATABASE_URL</code>에 <code>postgresql+psycopg://사용자:비밀번호@localhost:5432/DB이름</code> 모양으로 넣어요."
TESS = "<b>Tesseract</b> 프로그램을 따로 설치해야 해요. 다른 위치에 설치했다면 코드의 <code>tesseract_cmd</code> 경로를 고쳐요."
LONG = "CPU로 2~5분쯤 걸려요. 그동안 화면에 아무것도 나오지 않아도 멈춘 게 아니에요."
MUPDF = "<b>PyMuPDF 2.0 이상</b>이 필요해요. 1.26.7에서는 ⑤의 자동 표 찾기가 표를 하나도 못 찾아서 오류로 멈춰요."
DOCKER = "<b>Docker Desktop</b>을 설치하고 켜 두어야 해요. Python은 PC에 없어도 돼요. 처음 실행할 때 공식 이미지 {}를 내려받아요."
NET = "실제 USGS 서버에 요청하니 인터넷이 필요해요. 키는 필요 없어요."


def key(prefix, extra=""):
    return f"<b>API 키</b>가 있어야 하고, 실제로 호출하면 비용이 들어요. 환경 변수 <code>{prefix}_API_KEY</code>{extra}에 넣어요."


ING, RAG = "examples/ingest/out/chunks.json", "examples/rag/data/"
QUAKES = ["data/usgs_pages/*", "source.md"]

# 페이지: (코드 파일, 함께 필요한 파일, 따로 있어야 하는 것)
# 필요한 파일은 코드 폴더 기준. examples/ 나 terms/ 로 시작하면 저장소 기준.
PAGES = {
    "backend/agent-tool-control": ("agent_control/agent.py", [], []),
    "backend/langgraph": ("refund/refund.py", [], []),
    "backend/mcp-tools": ("mcp/use_tools.py", ["*.py"], ["<code>mcp</code> 2.x가 필요해요. 1.x에는 <code>MCPServer</code>와 <code>Client</code>가 없어요."]),
    "backend/agent-tools": ("agent_tools/agent.py", [ING, RAG + "more_chunks.json"], [E5]),
    "backend/api-collection": ("api_collect/collect_api.py", ["fake_server.py"], [NET]),
    "backend/chunking": ("ingest/chunk_docs.py", ["out/units.json"], [E5_TOK]),
    "backend/clean-beans": ("clean/clean_beans.py", ["data/dry_bean_received.csv", "data/source.json"], []),
    "backend/collection-pipeline": ("pipeline/collect_pipeline.py", ["sources/*"], []),
    "backend/data-formats": ("formats/read_formats.py", ["data/*"], []),
    "backend/docker": ("docker_basic/Dockerfile", ["main.py", "requirements.txt"], [DOCKER.format("<code>python:3.13-slim</code>(약 45MB)")]),
    "backend/docker-compose": ("docker_compose/compose.yaml", ["Dockerfile", "main.py", "requirements.txt"], [DOCKER.format("<code>python:3.13-slim</code>(약 45MB)과 <code>postgres:18-alpine</code>(약 125MB)")]),
    "backend/document-reading": ("ingest/read_docs.py", ["raw/*"], [TESS + " 한국어 데이터 <code>kor.traineddata</code>를 둔 폴더는 <code>TESSDATA</code>에 적어요."]),
    "backend/embedding": ("search/embed_search.py", [], [E5, PGV]),
    "backend/excel-report": ("excel_report/read_report.py", ["data/*"], []),
    "backend/fastapi": ("api/main.py", ["data/knowledge.json"], []),
    "backend/fastapi-postgres": ("db_api/app.py", [], [PG_URL]),
    "backend/indexing": ("ingest/index_docs.py", ["out/chunks.json"], [E5, PGV]),
    "backend/join-tables": ("join/join_quakes.py", QUAKES + ["data/mag_types.csv"], []),
    "backend/llm-client": ("llm/client.py", [], [key("OPENAI", "와 <code>OPENAI_MODEL</code>")]),
    "backend/llm-judge": ("llm/judge.py", [], [key("ANTHROPIC")]),
    "backend/model-input": ("features/quake_features.py", QUAKES, []),
    "backend/multi-ref": ("eval_refs/multi_ref.py", ["examples/gpt/data/pages.jsonl"], []),
    "backend/pdf-layout": ("pdf_layout/read_layout.py", ["data/*"], [MUPDF]),
    "backend/postgres": ("db/basics.py", [], [PG]),
    "backend/principles": ("principles/principles.py", ["topics/*/*-data.js"], []),
    "backend/prompt-contract": ("llm/answer_check.py", ["samples.json"], []),
    "backend/rag-api": ("rag_api/service.py", [], []),
    "backend/rag-eval": ("rag_eval/evaluate.py", [ING, RAG + "*"], [E5, RERANK]),
    "backend/rag-rerank": ("rag_rerank/search_fix.py", [ING, RAG + "more_chunks.json"], [E5, RERANK]),
    "backend/rag-service": ("rag/rag_service.py", [ING], [E5]),
    "backend/service-flow": ("service_flow/service.py", [], []),
    "backend/simd-speed": ("speed/simd_numpy.py", [], []),
    "backend/upsert": ("upsert/sync_quakes.py", ["data/*", "source.md"], [PG]),
    "backend/web-collection": ("web_collect/scrape.py", ["fake_site.py"], []),
    "model/bean-net": ("bean_net/bean_net.py", ["examples/clean/data/dry_bean.csv"], []),
    "model/cnn": ("cnn/lines_cnn.py", ["data/**/*"], []),
    "model/codeswitch": ("codeswitch/mixed_language.py", ["examples/gpt/data/pages.jsonl", "terms/day*.json"], [E5]),
    "model/continual": ("continual/remember_forget.py", [], []),
    "model/dl-tensor-training": ("dl/points_net.py", ["data/points.csv"], []),
    "model/dl-training-stability": ("dl/points_net.py", ["data/points.csv"], []),
    "model/eval-select": ("eval_select/pick_benchmarks.py", [], []),
    "model/generative-models": ("gen/gen_points.py", ["data/points.csv"], []),
    "model/gnn": ("gnn/karate_gcn.py", [], []),
    "model/gpt-generation": ("gpt/tiny_gpt.py", ["data/*"], [E5, LONG]),
    "model/image-label": ("image_label/fit_image.py", ["data/*"], []),
    "model/llm-architectures": ("llm_arch/modern_llm.py", [], []),
    "model/llm-principles": ("llm_theory/llm_parts.py", [], [E5]),
    "model/ml-lda-pca": ("ml/lda_pca.py", ["data/*"], []),
    "model/ml-learning-theory": ("theory/learning_theory.py", [], []),
    "model/ml-metrics-clustering": ("ml/metrics_clustering.py", ["data/*"], []),
    "model/ml-regression-classification": ("ml/regression_classification.py", ["data/*"], []),
    "model/ml-svm": ("ml/svm_margin.py", ["data/*"], []),
    "model/ml-trees-cv": ("ml/trees_cv.py", ["data/*"], []),
    "model/model-compression": ("compress/compress_classifier.py", ["examples/classify/data/issues.csv"], [E5, LONG]),
    "model/object-detection": ("detection/boxes.py", ["data/**/*"], []),
    "model/ocr-documents": ("ocr/invoice_ocr.py", ["data/*"], [TESS]),
    "model/opencv-preprocessing": ("opencv/preprocess.py", ["data/**/*"], []),
    "model/photo-classifier": ("photos/photo_classifier.py", ["data/**/*"], ["처음 실행할 때 ResNet18 가중치(약 45MB)를 내려받아요. 인터넷이 필요하고, 한 번 받으면 다시 받지 않아요. 전체 실행은 CPU로 1~2분 걸려요."]),
    "model/power-forecast": ("power/power_forecast.py", ["data/*"], []),
    "model/pretrain-data": ("pretrain_data/mix_tokenizer.py", ["examples/gpt/data/notes_corpus.jsonl"], []),
    "model/recsys": ("recsys/recommend.py", [], []),
    "model/rl-basics": ("rl/grid_world.py", [], []),
    "model/rl-deep": ("rl/deep_rl.py", [], [LONG]),
    "model/rl-games": ("rl/matrix_games.py", [], []),
    "model/rl-multiagent": ("rl/multi_agent.py", [], []),
    "model/rl-reasoning": ("reasoning_rl/verifiable_rl.py", [], []),
    "model/sequence-models": ("seq/seq_models.py", ["data/*"], []),
    "model/stats-describe": ("stats/describe_estimate.py", ["data/*"], []),
    "model/stats-tests": ("stats/tests_regression.py", ["data/*"], []),
    "model/text-classification": ("classify/issue_classifier.py", ["data/*"], [E5]),
    "model/token-classification": ("tokens/token_tasks.py", ["data/*"], [E5, LONG]),
    "model/transfer-learning": ("transfer/shapes_transfer.py", ["data/**/*"], []),
}

# import 이름 → pip 이름 (이름이 다른 것만)
PIP = {"sklearn": "scikit-learn", "cv2": "opencv-python", "PIL": "pillow", "bs4": "beautifulsoup4",
       "dotenv": "python-dotenv", "psycopg": '"psycopg[binary]"', "sentence_transformers": "sentence-transformers",
       "langchain_core": "langchain-core",
       "pymupdf": '"pymupdf>=2.0"', "mcp": '"mcp>=2"', "dateutil": "python-dateutil"}
# import 에 안 보이지만 실행할 때 필요한 것
PIP_MORE = {"fastapi": ["uvicorn"], "fastapi.testclient": ["httpx"], "sqlalchemy+postgres": ['"psycopg[binary]"']}
SERVERS = {"api/main.py": "uvicorn main:app --reload", "db_api/app.py": "uvicorn app:app --reload"}

# 파이썬이 아니라 Docker 로 켜는 페이지: (명령, 안내)
OPEN = "브라우저에서 <code>http://localhost:8000/docs</code>를 열어요. "
DOCKERS = {"docker_basic/Dockerfile": (["docker build -t memo .", "docker run -d --name memo -p 8000:8000 memo"], OPEN + "다 봤으면 <code>docker rm -f memo</code>로 지워요."),
           "docker_compose/compose.yaml": (["docker compose up -d"], OPEN + "다 봤으면 <code>docker compose down</code>으로 꺼요. 저장한 메모까지 지우려면 <code>docker compose down -v</code>예요.")}


def packages(main):
    """코드(와 함께 import 하는 옆 파일)의 import 에서 pip 로 설치할 이름을 뽑는다."""
    src = main.read_text(encoding="utf-8")
    mods = set()
    for n in ast.walk(ast.parse(src)):
        if isinstance(n, ast.Import):
            mods |= {a.name for a in n.names}
        elif isinstance(n, ast.ImportFrom) and n.level == 0:
            mods.add(n.module)
    out = set()
    for m in mods:
        top = m.split(".")[0]
        if top in sys.stdlib_module_names or (main.parent / f"{top}.py").exists():
            continue
        out.add(PIP.get(top, top))
        out |= set(PIP_MORE.get(top, [])) | set(PIP_MORE.get(m, []))
    if "sqlalchemy" in out and "DATABASE_URL" in src:
        out |= set(PIP_MORE["sqlalchemy+postgres"])
    return sorted(out, key=lambda s: s.strip('"'))


def files(page):
    main, extra, _ = PAGES[page]
    main = ROOT / "examples" / main
    got = [main]
    for pat in extra:
        base = ROOT if pat.startswith(("examples/", "terms/", "topics/")) else main.parent
        hit = sorted(p for p in base.glob(pat) if p.is_file())
        assert hit, f"{page}: 필요한 파일이 없어요: {pat}"
        got += [p for p in hit if p not in got]
    return got


def content(p):
    """압축에 넣을 내용. 다른 페이지의 실행 결과 파일은 principles.py 가 읽는 env 줄만 남긴다."""
    if p.name.endswith("-data.js"):
        m = re.search(r'"env":\s*"[^"]*"', p.read_text(encoding="utf-8"))
        return ("window.PAGE = {" + (m.group(0) if m else "") + "};\n").encode()
    return p.read_bytes()


def commands(page):
    if PAGES[page][0] in DOCKERS:
        return DOCKERS[PAGES[page][0]]
    main = ROOT / "examples" / PAGES[page][0]
    run = SERVERS.get(PAGES[page][0])
    pk = packages(main)
    cmds = [f"pip install {' '.join(pk)}"] if pk else []
    if run:
        return cmds + [run], "서버가 켜지면 브라우저에서 <code>http://127.0.0.1:8000/docs</code>를 열어요."
    if re.search(r"^ *print\(", main.read_text(encoding="utf-8"), re.M):
        return cmds + [f"python {main.name}"], ""
    return cmds + [f"python -i {main.name}"], ("이 코드는 화면에 출력하지 않고 값을 변수에 담아 둬요. <code>-i</code>를 붙이면 끝난 뒤 <code>&gt;&gt;&gt;</code>가 떠요. "
                                              "코드에 있는 변수 이름을 쳐서 값을 보고, <code>exit()</code>로 나와요.")


def strip(h):
    return re.sub(r"<[^>]+>", "", h).replace("&gt;", ">").replace("&lt;", "<")


def build_zip(page):
    main, _, needs = PAGES[page]
    cmds, note = commands(page)
    dst = ROOT / "downloads" / f"{page.split('/')[1]}.zip"
    folder = Path("examples") / Path(main).parent
    readme = [f"페이지: {SITE_URL}topics/{page}.html", "", f"압축을 풀고 터미널에서 {folder.as_posix()} 폴더로 이동한 뒤 실행해요.", ""]
    readme += [f"    {c}" for c in cmds] + [""] + [strip(x) for x in ([note] if note else []) + needs]
    if page == "backend/principles":
        readme += ["topics/ 의 파일은 이 코드가 읽는 실행 환경 줄만 남긴 것이에요."]
    dst.parent.mkdir(exist_ok=True)
    items = [("README.txt", ("\n".join(readme).rstrip() + "\n").encode("utf-8"))]
    items += [(p.relative_to(ROOT).as_posix(), content(p)) for p in files(page)]
    with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in items:                                 # 날짜를 고정해서, 내용이 같으면 압축 파일도 같게
            z.writestr(zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0)), data, zipfile.ZIP_DEFLATED)
    return dst


def size(p):
    kb = p.stat().st_size / 1024
    return f"{kb / 1024:.1f}MB" if kb >= 1024 else f"{max(1, round(kb))}KB"


def box(page):
    """페이지에 넣을 상자 HTML. 압축이 필요한 페이지면 압축도 만든다."""
    main, extra, needs = PAGES[page]
    name = Path(main).name
    cmds, note = commands(page)
    if extra:
        z = build_zip(page)
        n = len(files(page)) - 1
        btn = f'<a class="dl-btn" href="../../downloads/{z.name}" download>⬇ 실습 파일 받기 (zip, {size(z)})</a>'
        what = f"코드 <code>{name}</code>와 실행에 필요한 파일 {n}개가 들어 있어요."
        where = f"압축을 풀고 <code>examples/{Path(main).parent.as_posix()}</code> 폴더에서 실행해요."
    else:
        btn = f'<a class="dl-btn" href="../../examples/{main}" download>⬇ 파이썬 파일 받기 ({name})</a>'
        what = "데이터 파일 없이 이 파일 하나로 실행돼요."
        where = "받은 파일이 있는 폴더에서 실행해요."
    li = "".join(f"<li>{x}</li>" for x in needs)
    return (f'<!-- run --><div class="run-box" id="run"><p class="kicker">💻 직접 실행해 보기</p><p>{btn} {what}</p>'
            + (f"<ul>{li}</ul>" if li else "")
            + f"<details><summary>실행 방법</summary><p>{where}</p><pre><code>{escape(chr(10).join(cmds), quote=False)}</code></pre>"
            + (f"<p>{note}</p>" if note else "") + "</details></div><!-- /run -->")


def main():
    pages = {p.relative_to(ROOT / "topics").with_suffix("").as_posix() for p in (ROOT / "topics").glob("*/*.html")}
    assert pages == set(PAGES), f"PAGES 와 실제 페이지가 달라요: {pages ^ set(PAGES)}"
    for page in PAGES:
        f = ROOT / "topics" / f"{page}.html"
        old = f.read_bytes().decode("utf-8")
        assert f">examples/{PAGES[page][0]}</span>" in old, f"{page}: 코드 파일이 PAGES 와 달라요"
        new = re.sub(r"\s*<!-- run -->.*?<!-- /run -->", "", old, flags=re.S)
        new, n = re.subn(r'(<h2 id="steps">.*?</h2>)', lambda m: m.group(1) + "\n      " + box(page), new, count=1)
        assert n == 1, page
        if new != old:
            f.write_bytes(new.encode("utf-8"))
    want = {f"{p.split('/')[1]}.zip" for p, v in PAGES.items() if v[1]}
    have = {z.name for z in (ROOT / "downloads").glob("*.zip")}
    assert have == want, f"남는 압축: {have - want}"
    print(f"페이지 {len(PAGES)}쪽, 압축 {len(want)}개, 합계 {sum(z.stat().st_size for z in (ROOT / 'downloads').glob('*.zip')) / 2**20:.1f}MB")


if __name__ == "__main__":
    main()
