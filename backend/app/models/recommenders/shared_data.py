from pathlib import Path
import pickle

BASE_DIR = Path(__file__).resolve().parent
saved_models_path = BASE_DIR.parent / "saved_models"

print("Loading shared datasets and precomputed matrices...")

# MEMORY OPTIMIZATION: Don't load anime_df here - use search_index instead
# Load only the precomputed sparse matrices
with open(saved_models_path / "genre_matrix.pkl", "rb") as f:
    genre_matrix = pickle.load(f)

with open(saved_models_path / "synopsis_matrix.pkl", "rb") as f:
    synopsis_matrix = pickle.load(f)

# For compatibility, set data to None (content recommender uses lists from search_index now)
data = None

print("Shared datasets and models loaded successfully!")
