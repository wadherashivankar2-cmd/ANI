import pandas as pd
import re


data = pd.read_csv(
    r"raw/animes.csv"
)

# -----------------------------
# BASIC INFO
# -----------------------------
print(data.info())
print("\nMissing Values:\n")
print(data.isnull().sum())

# -----------------------------
# HANDLE MISSING VALUES
# -----------------------------
data["synopsis"] = data["synopsis"].fillna("")
data["genre"] = data["genre"].fillna("")

data = data.dropna(subset=["score"])

data["episodes"] = data["episodes"].fillna(0).astype(int)

# -----------------------------
# CLEAN TITLES
# -----------------------------
data["title"] = data["title"].str.strip()
data["display_title"] = data["title"]
data["title"] = data["title"].str.lower()

# -----------------------------
# REMOVE BAD ROWS
# -----------------------------
data = data[data["link"].str.startswith("https://", na=False)]
data = data[~data["genre"].str.contains("http", na=False)]
data = data[~data["synopsis"].str.contains("h for genre|h for synopsis", case=False, na=False)]

# -----------------------------
# REMOVE DUPLICATES
# -----------------------------
data = data.drop_duplicates(subset=["title", "synopsis", "genre"])

# -----------------------------
# TEXT CLEANING FUNCTION
# -----------------------------
def clean_text(text):
    text = re.sub(r"[^a-zA-Z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip().lower()

# -----------------------------
# CREATE SEPARATE TEXT FIELDS (IMPORTANT CHANGE)
# -----------------------------

def preprocess_genres(genre_str):
    try:
        import ast
        genres = ast.literal_eval(genre_str)
        normalized = [g.strip().lower().replace(" ", "_") for g in genres]
        return " ".join(normalized)
    except:
        return ""

# genre becomes its own signal (NOT merged)
data["genre_text"] = data["genre"].apply(preprocess_genres)

# synopsis stays separate semantic field
data["synopsis_text"] = data["synopsis"].apply(clean_text)

# optional: light combined field (ONLY if needed for fallback model)
data["combined_text"] = data["genre_text"] + " " + data["synopsis_text"]

# -----------------------------
# REMOVE VERY WEAK ROWS
# -----------------------------
data = data[
    (data["synopsis"].str.len() > 20) |
    (data["genre"].str.len() > 3)
]

# -----------------------------
# RESET INDEX
# -----------------------------
data = data.reset_index(drop=True)

# -----------------------------
# FINAL CHECKS
# -----------------------------
print("\nFinal Dataset Info:\n")
print(data.info())

print("\nRemaining Missing Values:\n")
print(data.isnull().sum())

print("\nFinal Shape:\n")
print(data.shape)

# -----------------------------
# SAVE
# -----------------------------
data.to_csv(
    r"processed/cleaned_animes.csv",
    index=False
)

print("\nCleaned dataset saved successfully!")

df=pd.read_csv("raw/rating.csv")
print(df.head())
print(df.info())

print(df.isnull().sum())
df = df[df["rating"] != -1]
anime_counts = df["anime_id"].value_counts()

popular_anime = anime_counts[
    anime_counts >= 12000
].index

df = df[
    df["anime_id"].isin(popular_anime)
]
print(df.info())
print("Users:", df["user_id"].nunique())

print("Anime:", df["anime_id"].nunique())
df.to_csv(
     "processed/cleaned_ratings.csv",
     index=False
)