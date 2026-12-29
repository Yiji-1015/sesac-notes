# 동물 사진 분류 전체 코드. 노트의 단계 번호가 이 파일의 번호 주석과 1:1로 맞아요.
# 데이터: data/train, valid, test 아래 bear/, cat/, dog/, frog/, lion/, tiger/ (224×224 컬러 사진)
#         사진마다 찍은 사람과 원본 주소는 data/sources.csv (모두 CC BY 2.0)
# 처음 실행할 때 ResNet18 가중치(약 45MB)를 내려받아요.
# 줄 끝의 "#@N" 표시는 노트가 "이 줄은 N단계에서 추가됨"을 알기 위한 표시예요(실행과 무관).

from pathlib import Path                                         #@1
import copy                                                      #@4
import torch                                                     #@1
from PIL import Image                                            #@6
from torch import nn                                             #@2
from torchvision import datasets                                 #@1
from torchvision.models import resnet18, ResNet18_Weights        #@1

DATA = Path(__file__).resolve().parent / "data"                  #@1

# ① 사진을 모델이 배운 모양으로 읽기
weights = ResNet18_Weights.DEFAULT
prep = weights.transforms()                                      # 크기, 0~1 값, 정규화까지 한 번에

def load(split):
    ds = datasets.ImageFolder(DATA / split, transform=prep)
    return torch.stack([x for x, _ in ds]), torch.tensor(ds.targets), ds.classes

X_train, y_train, classes = load("train")
X_valid, y_valid, _ = load("valid")

# ② 처음부터 배우는 작은 CNN
def fit(model, params, X, epochs):
    opt = torch.optim.Adam(params)
    order = torch.Generator().manual_seed(0)
    for _ in range(epochs):
        for i in torch.randperm(len(X), generator=order).split(16):
            loss = nn.functional.cross_entropy(model(X[i]), y_train[i])
            opt.zero_grad()
            loss.backward()
            opt.step()

def scores(model, X):
    with torch.no_grad():
        return torch.cat([model(x) for x in X.split(32)])        # 사진마다 점수 6개

def accuracy(model, X, y):
    return (scores(model, X).argmax(1) == y).float().mean().item()

torch.manual_seed(0)
small = nn.Sequential(nn.Conv2d(3, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                      nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                      nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(64, 6))
fit(small, small.parameters(), X_train, epochs=10)
small_acc = accuracy(small, X_valid, y_valid)

# ③ ResNet18을 빌려 마지막 층만 배우기
net = resnet18(weights=weights).eval()                           # 채점 모드로 두고 특징 뽑기에만 써요
net.fc = nn.Identity()                                           # 1,000종류를 고르던 마지막 층을 떼면 특징 512개가 나와요
F_train, F_valid = scores(net, X_train), scores(net, X_valid)

torch.manual_seed(0)
head = nn.Linear(512, 6)
fit(head, head.parameters(), F_train, epochs=20)
head_acc = accuracy(head, F_valid, y_valid)

# ④ 뒤쪽 층까지 조금 고치기
def finetune(lr_old, lr_new=0.001, epochs=3):
    model = copy.deepcopy(net)
    model.fc = copy.deepcopy(head)
    model.requires_grad_(False)                                  # 전부 잠그고
    model.layer4.requires_grad_(True)                            # 마지막 묶음과
    model.fc.requires_grad_(True)                                # 새 층만 열어요
    fit(model, [{"params": model.layer4.parameters(), "lr": lr_old},
                {"params": model.fc.parameters(), "lr": lr_new}], X_train, epochs)
    return model

tuned = finetune(lr_old=0.0001)
tuned_acc = accuracy(tuned, X_valid, y_valid)
broken = finetune(lr_old=0.001)                                  # 이미 배운 층도 새 층과 같은 폭으로
broken_acc = accuracy(broken, X_valid, y_valid)

# ⑤ 고른 모델로 test 한 번, 틀린 사진 보기
X_test, y_test, _ = load("test")
prob = scores(head, scores(net, X_test)).softmax(1)              # ③의 모델: 사진 → 특징 512개 → 점수 6개
sure, pred = prob.max(1)                                         # 가장 큰 확률과 그 번호
test_acc = (pred == y_test).float().mean().item()
wrong = (pred != y_test).nonzero().flatten().tolist()

# ⑥ 내 사진 한 장 넣기
def name_photo(path):
    photo = Image.open(path).convert("RGB")                      # 흑백이나 투명 사진도 세 채널로
    p = scores(head, scores(net, prep(photo).unsqueeze(0))).softmax(1)[0]   # unsqueeze: 한 장짜리 묶음
    return classes[p.argmax()], p.max().item()

answer = name_photo(DATA / "horse.jpg")                          # 여섯 종류에 없는 말 사진
