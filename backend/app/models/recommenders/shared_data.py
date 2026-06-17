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

print("Shared datasets and models loaded successfully!")
