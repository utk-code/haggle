
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.ensemble import *
from sklearn.metrics import accuracy_score
from xgboost import XGBClassifier

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

models = [
    ("AdaBoost", AdaBoostClassifier(random_state=42)),
    ("GBM", GradientBoostingClassifier(random_state=42)),
    ("XGBoost", XGBClassifier(random_state=42))
]

for name, model in models + [
    ("Hard Voting", VotingClassifier(estimators=models.copy(), voting="hard")),
    ("Soft Voting", VotingClassifier(estimators=models.copy(), voting="soft"))
]:
    model.fit(X_train, y_train)
    print(name, "Accuracy:", accuracy_score(y_test, model.predict(X_test)))
