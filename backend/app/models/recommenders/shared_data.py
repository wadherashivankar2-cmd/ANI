from pathlib import Path
import pickle
import psutil
import os
import gc

def log_memory(stage):
    process = psutil.Process(os.getpid())
    mem_mb = process.memory_info().rss / 1024 / 1024
    print(f"  [shared_data] {stage}: {mem_mb:.2f} MB")
    return mem_mb

BASE_DIR = Path(__file__).resolve().parent
saved_models_path = BASE_DIR.parent / "saved_models"

print("Loading shared datasets and precomputed matrices...")
log_memory("Before loading matrices")

# MEMORY OPTIMIZATION: Don't load anime_df here - use search_index instead
# Load only the precomputed sparse matrices
with open(saved_models_path / "genre_matrix.pkl", "rb") as f:
    genre_matrix = pickle.load(f)

log_memory("After loading genre_matrix")

with open(saved_models_path / "synopsis_matrix.pkl", "rb") as f:
    synopsis_matrix = pickle.load(f)

log_memory("After loading synopsis_matrix")

# For compatibility, set data to None (content recommender uses lists from search_index now)
data = None

log_memory("After setting data=None")
print("Shared datasets and models loaded successfully!")
