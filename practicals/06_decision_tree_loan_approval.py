import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import *

data = pd.read_csv("train.csv")
X = data.drop(columns=["Loan_ID", "Loan_Status"])
X = pd.get_dummies(X).fillna(0)
y = data["Loan_Status"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

model = DecisionTreeClassifier(random_state=42)
model.fit(X_train, y_train)
pred = model.predict(X_test)

print("Confusion Matrix:\n", confusion_matrix(y_test, pred))
print("Accuracy:", accuracy_score(y_test, pred))
print("Precision:", precision_score(y_test, pred, pos_label="Y"))
print("Recall:", recall_score(y_test, pred, pos_label="Y"))
print("F1 Score:", f1_score(y_test, pred, pos_label="Y"))
