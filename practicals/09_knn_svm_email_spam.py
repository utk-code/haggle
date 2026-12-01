import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.metrics import *

data = pd.read_csv("emails.csv")
X = data.drop(columns=["Email No.", "Prediction"])
y = data["Prediction"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

models = [KNeighborsClassifier(n_neighbors=5), SVC()]
for model in models:
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    print("\n", model.__class__.__name__)
    print("Confusion Matrix:\n", confusion_matrix(y_test, pred))
    print("Accuracy:", accuracy_score(y_test, pred))
    print("Precision:", precision_score(y_test, pred))
    print("Recall:", recall_score(y_test, pred))
    print("F1 Score:", f1_score(y_test, pred))
