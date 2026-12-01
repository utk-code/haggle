from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.ensemble import *
from sklearn.metrics import accuracy_score
from xgboost import XGBClassifier

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

models = [
    ("AdaBoost", AdaBoostClassifier(random_state=42)),
    ("GBM", GradientBoostingClassifier(random_state=42)),
    ("XGBoost", XGBClassifier(random_state=42))
]
hard = VotingClassifier(estimators=models, voting="hard")
soft = VotingClassifier(estimators=models, voting="soft")
for name, model in models + [("Hard Voting", hard), ("Soft Voting", soft)]:
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    print(name, "Accuracy:", accuracy_score(y_test, pred))
