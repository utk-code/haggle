# Customer Segmentation using Clustering

import pandas as pd
from sklearn.model_selection import train_test_split, KFold
from sklearn.preprocessing import StandardScaler
from sklearn.mixture import GaussianMixture
from sklearn.cluster import Birch
from sklearn.metrics import silhouette_score

# Load dataset
df = pd.read_csv("Mall_Customers.csv")

# Select features
features = df[["Annual Income (k$)", "Spending Score (1-100)"]]

# Split dataset
X_train_raw, X_test_raw = train_test_split(
    features, test_size=0.2, random_state=42
)

# Data preprocessing
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train_raw)
X_test = scaler.transform(X_test_raw)
X_scaled = scaler.transform(features)

# Model 1: Gaussian Mixture
gmm = GaussianMixture(n_components=5, random_state=42)
gmm.fit(X_train)
gmm_pred = gmm.predict(X_test)

# Model 2: Birch Clustering
birch = Birch(n_clusters=5)
birch.fit(X_train)
birch_pred = birch.predict(X_test)

# Evaluate models
print("Gaussian Mixture Silhouette Score:",
      silhouette_score(X_test, gmm_pred))

print("Birch Silhouette Score:",
      silhouette_score(X_test, birch_pred))

# Identify customer segments (high income & high spending score = profitable)
df["GMM_Cluster"] = gmm.predict(X_scaled)
df["Birch_Cluster"] = birch.predict(X_scaled)

print("\nGMM Cluster Summary:")
print(df.groupby("GMM_Cluster")[["Annual Income (k$)", "Spending Score (1-100)"]].mean())

print("\nBirch Cluster Summary:")
print(df.groupby("Birch_Cluster")[["Annual Income (k$)", "Spending Score (1-100)"]].mean())

# Cross Validation
kf = KFold(n_splits=5, shuffle=True, random_state=42)

gmm_scores = []
birch_scores = []

for train_index, test_index in kf.split(X_train_raw):
    cv_scaler = StandardScaler()
    x1 = cv_scaler.fit_transform(X_train_raw.iloc[train_index])
    x2 = cv_scaler.transform(X_train_raw.iloc[test_index])

    model1 = GaussianMixture(n_components=5, random_state=42)
    model1.fit(x1)
    pred1 = model1.predict(x2)
    gmm_scores.append(silhouette_score(x2, pred1))

    model2 = Birch(n_clusters=5)
    model2.fit(x1)
    pred2 = model2.predict(x2)
    birch_scores.append(silhouette_score(x2, pred2))

print("\nCross Validation Results")
print("GMM Average Score:", sum(gmm_scores) / len(gmm_scores))
print("Birch Average Score:", sum(birch_scores) / len(birch_scores))
