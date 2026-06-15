from pathlib import Path
import pandas as pd
import pickle

from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer

# -----------------------------
# LOAD DATASET
# -----------------------------

BASE_DIR = Path(__file__).resolve().parent

file_path = (
    BASE_DIR.parent
    / "processed"
    / "cleaned_animes.csv"
)

data = pd.read_csv(file_path)

print("Dataset Loaded Successfully!")
print(data.shape)

# -----------------------------
# HANDLE MISSING VALUES
# -----------------------------

data["genre_text"] = data["genre_text"].fillna("")
data["synopsis_text"] = data["synopsis_text"].fillna("")

# -----------------------------
# VECTORIZATION (SEPARATE)
# -----------------------------

print("\nCreating vectorizers...")

genre_vectorizer = CountVectorizer(binary=True)

synopsis_tfidf = TfidfVectorizer(
    stop_words="english",
    max_features=20000,
    ngram_range=(1, 3),
    min_df=1,
    max_df=0.95
)

# -----------------------------
# FIT VECTORIZERS
# -----------------------------

genre_vectorizer.fit(data["genre_text"])
synopsis_tfidf.fit(data["synopsis_text"])

print("Vectorizers trained successfully!")

# -----------------------------
# CREATE SAVE DIRECTORY
# -----------------------------

saved_models_path = (
    BASE_DIR.parent
    / "saved_models"
)

saved_models_path.mkdir(exist_ok=True)

# -----------------------------
# SAVE ONLY NECESSARY FILES
# -----------------------------

print("\nSaving models...")

with open(saved_models_path / "genre_vectorizer.pkl", "wb") as f:
    pickle.dump(genre_vectorizer, f)

with open(saved_models_path / "synopsis_tfidf.pkl", "wb") as f:
    pickle.dump(synopsis_tfidf, f)

with open(saved_models_path / "anime_data.pkl", "wb") as f:
    pickle.dump(data, f)

print("\nPrecomputing sparse matrices...")
genre_matrix = genre_vectorizer.transform(data["genre_text"])
synopsis_matrix = synopsis_tfidf.transform(data["synopsis_text"])

print("Saving precomputed matrices...")
with open(saved_models_path / "genre_matrix.pkl", "wb") as f:
    pickle.dump(genre_matrix, f)

with open(saved_models_path / "synopsis_matrix.pkl", "wb") as f:
    pickle.dump(synopsis_matrix, f)

print("\nTraining completed successfully!")
print("Saved: genre_vectorizer.pkl, synopsis_tfidf.pkl, anime_data.pkl, genre_matrix.pkl, synopsis_matrix.pkl")