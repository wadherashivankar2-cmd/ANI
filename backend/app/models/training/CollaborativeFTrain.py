import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.metrics.pairwise import cosine_similarity
import pickle
import os

# ----------------------------
# PATHS
# ----------------------------
BASE_DIR = Path(__file__).resolve().parent

ratings_path = (
    BASE_DIR.parent
    / "processed"
    / "cleaned_ratings.csv"
)

save_dir = (
    BASE_DIR.parent
    / "saved_models"
)

os.makedirs(save_dir, exist_ok=True)

# ----------------------------
# LOAD RATINGS
# ----------------------------
df = pd.read_csv(ratings_path)

print("Ratings loaded:", df.shape)

print("Users:", df["user_id"].nunique())
print("Anime:", df["anime_id"].nunique())

# ----------------------------
# USER-ITEM MATRIX
# ----------------------------
print("\nCreating user-item matrix...")

user_item_matrix = df.pivot_table(
    index="user_id",
    columns="anime_id",
    values="rating"
).fillna(0)

print("Matrix shape:", user_item_matrix.shape)

# ----------------------------
# ITEM-ITEM SIMILARITY
# ----------------------------
print("\nComputing cosine similarity...")

item_user_matrix = user_item_matrix.T

item_similarity = cosine_similarity(item_user_matrix)

print("Similarity matrix shape:", item_similarity.shape)

# ----------------------------
# CREATE MAPPINGS
# ----------------------------
anime_ids = list(item_user_matrix.index)

anime_to_index = {
    anime_id: idx
    for idx, anime_id in enumerate(anime_ids)
}

index_to_anime = {
    idx: anime_id
    for idx, anime_id in enumerate(anime_ids)
}

# ----------------------------
# SAVE FILES
# ----------------------------
np.save(
    save_dir / "item_similarity.npy",
    item_similarity
)

with open(save_dir / "cf_mappings.pkl", "wb") as f:
    pickle.dump({
        "anime_to_index": anime_to_index,
        "index_to_anime": index_to_anime
    }, f)

print("\nCollaborative filtering model trained successfully!")
print("Files saved.")