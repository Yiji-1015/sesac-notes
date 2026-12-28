# 콩 한 알의 측정값 16개로 일곱 품종을 맞히는 신경망을 만들고, 파일로 저장해 다시 쓰는 코드 (PyTorch).
# 노트 '표 데이터로 신경망 만들고 저장하기'의 단계 번호(①~⑥)가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: UCI Dry Bean Dataset(CC BY 4.0), examples/clean/data/dry_bean.csv
# 실행: python bean_net.py   (CPU로 1분 안쪽)
#
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path
import pandas as pd
import torch
from torch import nn                                             #@2
from sklearn.linear_model import LogisticRegression              #@4
from sklearn.metrics import confusion_matrix, f1_score           #@2
from sklearn.model_selection import train_test_split

HERE = Path(__file__).resolve().parent

# ① 읽고 나누기
df = pd.read_csv(HERE.parent / "clean" / "data" / "dry_bean.csv").drop_duplicates()
columns = [c for c in df.columns if c != "Class"]                # 입력으로 쓸 측정값 16개
classes = sorted(df["Class"].unique())                           # 품종 이름 7개. 순서가 곧 번호

rest, test = train_test_split(df, test_size=0.2, stratify=df["Class"], random_state=42)
train, valid = train_test_split(rest, test_size=0.25, stratify=rest["Class"], random_state=42)

def tensors(part):
    X = torch.tensor(part[columns].values, dtype=torch.float32)
    y = torch.tensor([classes.index(c) for c in part["Class"]])  # 품종 이름 → 0~6
    return X, y

X_train, y_train = tensors(train)
X_valid, y_valid = tensors(valid)

# ② 신경망 만들고 학습하기
def make_net(n_in, n_out):
    return nn.Sequential(nn.Linear(n_in, 32), nn.ReLU(),
                         nn.Linear(32, 16), nn.ReLU(),
                         nn.Linear(16, n_out))                   # 품종마다 점수 하나

def fit(X, y, seed=0, epochs=30):
    torch.manual_seed(seed)                                      # 시작 가중치와 섞는 순서를 고정
    net = make_net(len(columns), len(classes))
    opt = torch.optim.Adam(net.parameters(), lr=0.003)
    for epoch in range(epochs):
        for idx in torch.randperm(len(X)).split(128):            # 섞어서 128알씩
            loss = nn.functional.cross_entropy(net(X[idx]), y[idx])
            opt.zero_grad()
            loss.backward()
            opt.step()
    return net

def predict(net, X):
    with torch.no_grad():
        return net(X).argmax(dim=1)                              # 점수가 가장 큰 품종의 번호

def macro_f1(y, pred):
    return f1_score(y, pred, average="macro", zero_division=0)

raw_net = fit(X_train, y_train)
raw_f1 = macro_f1(y_valid, predict(raw_net, X_valid))

# ③ 열마다 크기 맞추기
mean, std = X_train.mean(dim=0), X_train.std(dim=0)              # train에서만 구해요

def scale(X):
    return (X - mean) / std

net = fit(scale(X_train), y_train)
net_f1 = macro_f1(y_valid, predict(net, scale(X_valid)))

# ④ 단순한 모델과 비교하기
simple = LogisticRegression(max_iter=2000).fit(scale(X_train), y_train)
simple_f1 = macro_f1(y_valid, simple.predict(scale(X_valid)))
seed_f1 = [macro_f1(y_valid, predict(fit(scale(X_train), y_train, seed), scale(X_valid))) for seed in range(3)]

# ⑤ 마지막 한 번: test로 품종별로 보기
X_test, y_test = tensors(test)
pred = predict(net, scale(X_test))
test_f1 = macro_f1(y_test, pred)
matrix = pd.DataFrame(confusion_matrix(y_test, pred), index=classes, columns=classes)   # 행이 실제, 열이 예측

# ⑥ 저장하고 다시 쓰기
OUT = HERE / "out"
OUT.mkdir(exist_ok=True)
torch.save({"weights": net.state_dict(), "columns": columns, "classes": classes,
            "mean": mean, "std": std}, OUT / "bean_net.pt")

def load(path):
    saved = torch.load(path, weights_only=True)                    # 숫자와 글자만 읽고 코드는 실행하지 않아요
    net = make_net(len(saved["columns"]), len(saved["classes"]))   # 같은 모양을 먼저 만들고
    net.load_state_dict(saved["weights"])                          # 배운 가중치를 끼워요
    return net.eval(), saved

def name_beans(path, beans):
    net, saved = load(path)
    X = torch.tensor(beans[saved["columns"]].values, dtype=torch.float32)
    best = predict(net, (X - saved["mean"]) / saved["std"])
    return [saved["classes"][i] for i in best]

new_beans = test.drop(columns="Class").head(5)
answers = name_beans(OUT / "bean_net.pt", new_beans)

print(f"valid Macro F1  그대로 {raw_f1:.3f}, 크기 맞춤 {net_f1:.3f}, 로지스틱 회귀 {simple_f1:.3f}")
print(f"test Macro F1   {test_f1:.3f}")
print("파일에서 읽어 맞힌 품종", answers)
