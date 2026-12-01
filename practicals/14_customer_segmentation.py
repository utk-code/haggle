import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.mixture import GaussianMixture
from sklearn.pipeline import make_pipeline
from sklearn.metrics import silhouette_score

data = pd.read_csv("Mall_Customers.csv")
X = data[["Annual Income (k$)", "Spending Score (1-100)"]]
X_train, X_test = train_test_split(
    X, test_size=0.2, random_state=42
)


def score(model, X):
    labels = model.predict(X)
    return silhouette_score(model[0].transform(X), labels)


models = [
    KMeans(n_clusters=5, random_state=42, n_init=10),
    GaussianMixture(n_components=5, random_state=42)
]
for algorithm in models:
    model = make_pipeline(StandardScaler(), algorithm)
    model.fit(X_train)
    print("\n", algorithm.__class__.__name__)
    print("Silhouette Score:", score(model, X))
    print("Test Score:", score(model, X_test))
    scores = cross_val_score(model, X_train, cv=5, scoring=score)
    print("Cross Validation:", scores.mean())
    data["Cluster"] = model.predict(X)
    print(data.groupby("Cluster")[X.columns.tolist()].mean())
