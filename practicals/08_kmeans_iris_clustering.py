# Assignment 8: K-Means Clustering

# Import required libraries
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

# Load dataset
data = pd.read_csv("Iris.csv")

# Display dataset
print("Dataset:")
print(data.head())

# Remove unnecessary columns
X = data.drop(columns=['Id', 'Species'], errors='ignore')

# Normalize the data
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Apply K-Means Clustering
kmeans = KMeans(n_clusters=3, random_state=42, n_init=10)
kmeans.fit(X_scaled)

# Add cluster labels
data['Cluster'] = kmeans.labels_

# Display clustered data
print("\nClustered Data:")
print(data.head(10))

# Display number of flowers in each cluster
print("\nCluster Counts:")
print(data['Cluster'].value_counts())

# Visualize clusters
plt.figure(figsize=(8, 6))
plt.scatter(X_scaled[:, 0], X_scaled[:, 1], c=kmeans.labels_, cmap='viridis')
plt.xlabel('Sepal Length')
plt.ylabel('Sepal Width')
plt.title('K-Means Clustering on Iris Dataset')
plt.tight_layout()
plt.show(block=True)
