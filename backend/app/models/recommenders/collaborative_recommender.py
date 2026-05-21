import pandas as pd
import numpy as np
import pickle
from pathlib import Path

# ----------------------------
# PATHS
# ----------------------------
BASE_DIR = Path(__file__).resolve().parent

saved_models_path = (
    BASE_DIR.parent
    / "saved_models"
)

anime_path = (
    BASE_DIR.parent
    / "processed"
    / "cleaned_animes.csv"
)

# ----------------------------
# LOAD MODELS
# ----------------------------
item_similarity = np.load(
    saved_models_path / "item_similarity.npy"
)

with open(saved_models_path / "cf_mappings.pkl", "rb") as f:
    mappings = pickle.load(f)

anime_to_index = mappings["anime_to_index"]
index_to_anime = mappings["index_to_anime"]

# ----------------------------
# LOAD ANIME METADATA
# ----------------------------
anime_df = pd.read_csv(anime_path)

# lowercase titles for search
anime_df["clean_title"] = (
    anime_df["title"]
    .str.lower()
    .str.strip()
)

# ----------------------------
# CREATE LOOKUP DICTS
# ----------------------------
title_to_id = dict(
    zip(
        anime_df["clean_title"],
        anime_df["uid"]
    )
)

id_to_title = dict(
    zip(
        anime_df["uid"],
        anime_df["title"]
    )
)

id_to_genres = dict(
    zip(
        anime_df["uid"],
        anime_df["genre"]
    )
)

id_to_score = dict(
    zip(
        anime_df["uid"],
        anime_df["score"]
    )
)

print("Models loaded successfully!")

# ----------------------------
# RECOMMENDER
# ----------------------------
def recommend_cf(anime_title, top_k=10):

    anime_title = anime_title.lower().strip()

    # ----------------------------
    # TITLE -> ANIME ID
    # ----------------------------
    anime_id = title_to_id.get(anime_title)

    if anime_id is None:
        return [{"title": "Anime not found"}]

    # ----------------------------
    # ANIME ID -> MATRIX INDEX
    # ----------------------------
    idx = anime_to_index.get(anime_id)

    if idx is None:
        return []

    # ----------------------------
    # SIMILARITY SCORES
    # ----------------------------
    similarity_scores = item_similarity[idx]

    similar_indices = np.argsort(
        similarity_scores
    )[::-1]

    recommendations = []

    for i in similar_indices:

        # skip same anime
        if i == idx:
            continue

        recommended_anime_id = index_to_anime[i]

        recommendations.append({
            "title": id_to_title.get(recommended_anime_id),
            "genres": id_to_genres.get(recommended_anime_id),
            "score": id_to_score.get(recommended_anime_id),
            "similarity": round(
                float(similarity_scores[i]),
                3
            )
        })

        if len(recommendations) >= top_k:
            break

    return recommendations

# ----------------------------
# TEST LOOP
# ----------------------------
if __name__ == "__main__":
    while True:
        anime_name = input("\nEnter anime name: ")
        results = recommend_cf(anime_name)
        print("\nRecommendations:\n")
        for anime in results:
            print(anime)