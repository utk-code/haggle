import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

data = pd.read_csv("Iris.csv")
X = data.drop(columns=["Id", "Species"], errors="ignore")
model = KMeans(n_clusters=3, random_state=42, n_init=10)
data["Cluster"] = model.fit_predict(X)

print(data.head())
print("Cluster Centers:\n", model.cluster_centers_)
print("Silhouette Score:", silhouette_score(X, data["Cluster"]))
print(data["Cluster"].value_counts())
