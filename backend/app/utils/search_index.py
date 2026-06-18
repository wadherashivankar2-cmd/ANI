from collections import defaultdict
from pathlib import Path
import pickle
import psutil
import os
import gc

def log_memory(stage):
    process = psutil.Process(os.getpid())
    mem_mb = process.memory_info().rss / 1024 / 1024
    print(f"  [search_index] {stage}: {mem_mb:.2f} MB")
    return mem_mb

log_memory("Before loading anime_df")

# Load anime_df directly to avoid loading it in shared_data
BASE_DIR = Path(__file__).resolve().parent.parent
saved_models_path = BASE_DIR / "models" / "saved_models"

with open(saved_models_path / "anime_data.pkl", "rb") as f:
    anime_df = pickle.load(f)

log_memory("After loading anime_df")

# -----------------------------------
# CLEAN TITLES
# -----------------------------------

if "clean_title" not in anime_df.columns:
    anime_df["clean_title"] = (
        anime_df["title"]
        .str.lower()
        .str.strip()
    )

# -----------------------------------
# DROP DUPLICATES
# -----------------------------------

anime_df_unique = anime_df.drop_duplicates(
    subset=["uid"]
).reset_index(drop=True)

# -----------------------------------
# LOOKUP DICTIONARIES
# -----------------------------------

# uid -> full row
uid_to_anime = {}

# prefix -> list[uid]
prefix_index = defaultdict(list)

# -----------------------------------
# BUILD INDEXES
# -----------------------------------

for _, row in anime_df_unique.iterrows():

    anime_obj = {
        "uid": int(row["uid"]),
        "title": row["title"],
        "display_title": row.get("display_title", row["title"]),
        "clean_title": row["clean_title"],
        "image_url": row.get("img_url", ""),
        "score": float(row.get("score", 0)),
        "members": int(row.get("members", 0)),
        "genre": row.get("genre", "")
    }

    uid = anime_obj["uid"]
    clean_title = anime_obj["clean_title"]

    # -----------------------------
    # MAIN LOOKUPS
    # -----------------------------

    uid_to_anime[uid] = anime_obj

    # -----------------------------
    # PREFIX INDEX
    # -----------------------------

    words = clean_title.split()

    for word in words:

        # build progressive prefixes
        # ex: naruto -> n, na, nar, naru ...

        for i in range(1, len(word) + 1):

            prefix = word[:i]

            prefix_index[prefix].append(uid)

# -----------------------------------
# REMOVE DUPLICATE PREFIX ENTRIES
# -----------------------------------

for prefix in prefix_index:

    seen = set()
    unique_items = []

    for uid in prefix_index[prefix]:

        if uid not in seen:
            unique_items.append(uid)
            seen.add(uid)

    prefix_index[prefix] = unique_items

log_memory("After building prefix_index")

# -----------------------------------
# MEMORY OPTIMIZATION: Delete anime_df after building index
# -----------------------------------
del anime_df
gc.collect()
log_memory("After deleting anime_df")

# -----------------------------------
# INDEX MAPPINGS (for matrix operations)
# -----------------------------------

sorted_uids = sorted(uid_to_anime.keys())
uid_to_index = {uid: idx for idx, uid in enumerate(sorted_uids)}
index_to_uid = {idx: uid for uid, idx in uid_to_index.items()}

# -----------------------------------
# MEMORY OPTIMIZATION: Helper functions for on-demand access
# -----------------------------------

def get_title(uid): return uid_to_anime.get(uid, {}).get("title", "")
def get_display_title(uid): return uid_to_anime.get(uid, {}).get("display_title", "")
def get_genres(uid): return uid_to_anime.get(uid, {}).get("genre", "")
def get_score(uid): return uid_to_anime.get(uid, {}).get("score", 0)
def get_members(uid): return uid_to_anime.get(uid, {}).get("members", 0)
def get_image(uid): return uid_to_anime.get(uid, {}).get("image_url", "")

# Create compatibility dictionaries (needed for recommenders)
id_to_title = {uid: get_title(uid) for uid in sorted_uids}
id_to_display_title = {uid: get_display_title(uid) for uid in sorted_uids}
id_to_genres = {uid: get_genres(uid) for uid in sorted_uids}
id_to_score = {uid: get_score(uid) for uid in sorted_uids}
id_to_members = {uid: get_members(uid) for uid in sorted_uids}
id_to_image = {uid: get_image(uid) for uid in sorted_uids}

# Create lists for content recommender (necessary for matrix operations)
data_titles = [get_title(uid) for uid in sorted_uids]
data_display_titles = [get_display_title(uid) for uid in sorted_uids]
data_genres = [get_genres(uid) for uid in sorted_uids]
data_scores = [get_score(uid) for uid in sorted_uids]
data_members = [get_members(uid) for uid in sorted_uids]
data_uids = sorted_uids

log_memory("After building all data structures")
print(f"Search index loaded successfully!")
print(f"Total anime: {len(uid_to_anime)}")
print(f"Total prefixes: {len(prefix_index)}")
# -----------------------------------
# TESTS
# -----------------------------------

if __name__ == "__main__":

    print("\n----- UID TO ANIME -----\n")
    print(uid_to_anime.get(5114))

    print("\n----- PREFIX SEARCH -----\n")

    nar_results = prefix_index.get("nar", [])

    for anime in nar_results[:5]:
        print(uid_to_anime[anime]['title'])
