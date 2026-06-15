from pathlib import Path
import pickle

BASE_DIR = Path(__file__).resolve().parent
saved_models_path = BASE_DIR.parent / "saved_models"

print("Loading shared datasets and precomputed matrices...")

# 1. Load the shared dataset
with open(saved_models_path / "anime_data.pkl", "rb") as f:
    anime_df = pickle.load(f)

# Keep a reference named 'data' for content recommender compatibility
data = anime_df

# 2. Load the precomputed sparse matrices
with open(saved_models_path / "genre_matrix.pkl", "rb") as f:
    genre_matrix = pickle.load(f)

with open(saved_models_path / "synopsis_matrix.pkl", "rb") as f:
    synopsis_matrix = pickle.load(f)

# 3. Precompute lists to avoid slow pandas .iloc/index lookups in loops
data_titles = anime_df["title"].tolist()
data_display_titles = anime_df["display_title"].tolist()
data_genres = anime_df["genre"].tolist()
data_scores = anime_df["score"].astype(float).tolist()
data_members = anime_df["members"].astype(float).tolist()
data_uids = anime_df["uid"].tolist()

# 4. Lookup dictionaries for fast retrieval
uid_to_index = dict(zip(anime_df["uid"], anime_df.index))
id_to_image = dict(zip(anime_df["uid"], anime_df.get("img_url", [""] * len(anime_df))))

id_to_title = dict(zip(anime_df["uid"], anime_df["title"]))
id_to_display_title = dict(
    zip(
        anime_df["uid"],
        anime_df.get("display_title", anime_df["title"])
    )
)
id_to_genres = dict(zip(anime_df["uid"], anime_df["genre"]))
id_to_score = dict(zip(anime_df["uid"], anime_df["score"]))
id_to_members = dict(zip(anime_df["uid"], anime_df["members"]))

print("Shared datasets and models loaded successfully!")
