"""노트 실행용 Docker 도우미. 명령을 실제로 실행하고 출력을 돌려준다.

노트가 만든 것(이미지 memo, 컨테이너 memo, Compose 프로젝트 docker_compose)만 만들고 지운다.
이미 같은 이름이 있으면 남의 것일 수 있으니 시작하지 않고 멈춘다.
"""
import json
import shutil
import subprocess
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

URL = "http://localhost:8000"


def sh(*args, cwd=None, ok=True):
    """명령 하나를 실행하고 (표준 출력 + 오류 출력)을 돌려준다. ok=True 면 실패할 때 멈춘다."""
    r = subprocess.run([str(a) for a in args], cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=300)
    text = r.stdout.decode("utf-8", "replace").replace("\r", "").strip()
    if ok and r.returncode:
        raise RuntimeError(f"{' '.join(map(str, args))}\n{text}")
    return text


def must_be_free(kind, *names):
    """이미 있는 것은 건드리지 않는다."""
    cmd = {"container": ["docker", "ps", "-a", "--format", "{{.Names}}"], "image": ["docker", "image", "ls", "--format", "{{.Repository}}"],
           "volume": ["docker", "volume", "ls", "-q"]}[kind]
    hit = set(sh(*cmd).split()) & set(names)
    if hit:
        raise SystemExit(f"{kind} {hit} 가 이미 있어요. 내가 만든 게 아닐 수 있으니 확인한 뒤 다시 실행하세요.")
    try:
        urllib.request.urlopen(URL, timeout=1)
        used = True
    except urllib.error.HTTPError:
        used = True
    except OSError:
        used = False
    if used:
        raise SystemExit("8000번 포트를 다른 프로그램이 쓰고 있어요.")


def folder(src):
    """예제 폴더를 임시 폴더 안에 같은 이름으로 복사한다 (Compose 는 폴더 이름을 프로젝트 이름으로 쓴다)."""
    d = Path(tempfile.mkdtemp(prefix="notes_docker_")) / Path(src).name
    shutil.copytree(src, d, ignore=shutil.ignore_patterns("__pycache__"))
    return d


def ask(path="/", post=None, wait=15):
    """앱에 요청한다. 켜지는 동안은 다시 시도하고, 끝내 안 되면 None."""
    url = URL + path + (("?" + urllib.parse.urlencode(post)) if post else "")
    end = time.time() + wait
    while True:
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request(url, method="POST" if post else "GET"), timeout=2).read())
        except (OSError, ValueError):
            if time.time() > end:
                return None
            time.sleep(0.2)
