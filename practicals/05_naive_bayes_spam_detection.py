import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import *

data = pd.read_csv("spam.csv", encoding="latin-1")
X = data["v2"]
y = data["v1"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

cv = CountVectorizer()
X_train = cv.fit_transform(X_train)
X_test = cv.transform(X_test)
model = MultinomialNB()
model.fit(X_train, y_train)
pred = model.predict(X_test)

print("Confusion Matrix:\n", confusion_matrix(y_test, pred))
print("Accuracy:", accuracy_score(y_test, pred))
print("Precision:", precision_score(y_test, pred, pos_label="spam"))
print("Recall:", recall_score(y_test, pred, pos_label="spam"))
print("F1 Score:", f1_score(y_test, pred, pos_label="spam"))
