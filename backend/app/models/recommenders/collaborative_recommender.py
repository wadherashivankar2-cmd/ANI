from pathlib import Path
import pickle
import numpy as np

# ----------------------------
# PATHS
# ----------------------------

BASE_DIR = Path(__file__).resolve().parent

saved_models_path = (
    BASE_DIR.parent
    / "saved_models"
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
# LOAD SHARED DATASET
# ----------------------------

with open(saved_models_path / "anime_data.pkl", "rb") as f:
    anime_df = pickle.load(f)

print("Models loaded successfully!")

# ----------------------------
# LOOKUP DICTS
# ----------------------------

id_to_title = dict(
    zip(
        anime_df["uid"],
        anime_df["title"]
    )
)

id_to_display_title = dict(
    zip(
        anime_df["uid"],
        anime_df.get(
            "display_title",
            anime_df["title"]
        )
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

id_to_members = dict(
    zip(
        anime_df["uid"],
        anime_df["members"]
    )
)
id_to_image = dict(
    zip(
        anime_df["uid"],
        anime_df.get(
            "img_url",
            [""] * len(anime_df)
        )
    )
)

# ----------------------------
# RECOMMENDER
# ----------------------------

def recommend_cf(uid, top_k=10):

    # ----------------------------
    # UID -> MATRIX INDEX
    # ----------------------------

    idx = anime_to_index.get(uid)

    if idx is None:
        return [{"title": "Anime not found"}]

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

        recommended_uid = index_to_anime[i]

        similarity = round(
            float(similarity_scores[i]),
            3
        )
        recommendations.append({
            "uid": int(recommended_uid),
            "title": id_to_display_title.get(
                recommended_uid
            ),
            "genres": id_to_genres.get(
                recommended_uid
            ),
            "score": float(
                id_to_score.get(
                    recommended_uid,
                    0
                )
            ),
            "image_url": id_to_image.get(
                recommended_uid,
                ""
            ),
            "final_score": similarity
        })

        if len(recommendations) >= top_k:
            break

    return recommendations

# ----------------------------
# GET RAW CF VECTOR
# ----------------------------

def get_cf_similarity_vector(uid):

    idx = anime_to_index.get(uid)

    if idx is None:
        return None, None

    similarity_vector = item_similarity[idx]

    return idx, similarity_vector

# ----------------------------
# TEST
# ----------------------------

if __name__ == "__main__":

    import sys

    sys.stdout.reconfigure(
        encoding="utf-8"
    )

    while True:

        uid = int(
            input("\nEnter anime uid: ")
        )

        results = recommend_cf(uid)

        print("\nRecommendations:\n")

        for anime in results:
            print(anime)
