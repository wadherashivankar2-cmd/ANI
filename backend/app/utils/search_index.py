# search_index.py

from pathlib import Path
import pandas as pd
from collections import defaultdict

# -----------------------------------
# PATHS
# -----------------------------------

BASE_DIR = Path(__file__).resolve().parent

anime_path = (
    BASE_DIR.parent
    /"models"
    / "processed"
    / "cleaned_animes.csv"
)

# -----------------------------------
# LOAD DATASET
# -----------------------------------

anime_df = pd.read_csv(anime_path)

# -----------------------------------
# CLEAN TITLES
# -----------------------------------

anime_df["clean_title"] = (
    anime_df["title"]
    .str.lower()
    .str.strip()
)

# -----------------------------------
# DROP DUPLICATES
# -----------------------------------

anime_df = anime_df.drop_duplicates(
    subset=["uid"]
).reset_index(drop=True)

# -----------------------------------
# LOOKUP DICTIONARIES
# -----------------------------------

# uid -> full row
uid_to_anime = {}

# clean_title -> uid
title_to_uid = {}

# uid -> title
uid_to_title = {}

# prefix -> list[anime]
prefix_index = defaultdict(list)

# -----------------------------------
# BUILD INDEXES
# -----------------------------------

for _, row in anime_df.iterrows():

    anime_obj = {
        "uid": int(row["uid"]),
        "title": row["title"],
        "clean_title": row["clean_title"],
        "image_url": row.get("img_url", ""),
        "score": float(row.get("score", 0)),
        "members": int(row.get("members", 0))
    }

    uid = anime_obj["uid"]
    clean_title = anime_obj["clean_title"]

    # -----------------------------
    # MAIN LOOKUPS
    # -----------------------------

    uid_to_anime[uid] = anime_obj

    uid_to_title[uid] = anime_obj["title"]

    title_to_uid[clean_title] = uid

    # -----------------------------
    # PREFIX INDEX
    # -----------------------------

    words = clean_title.split()

    for word in words:

        # build progressive prefixes
        # ex: naruto -> n, na, nar, naru ...

        for i in range(1, len(word) + 1):

            prefix = word[:i]

            prefix_index[prefix].append(anime_obj)

# -----------------------------------
# REMOVE DUPLICATE PREFIX ENTRIES
# -----------------------------------

for prefix in prefix_index:

    seen = set()
    unique_items = []

    for anime in prefix_index[prefix]:

        uid = anime["uid"]

        if uid not in seen:
            unique_items.append(anime)
            seen.add(uid)

    prefix_index[prefix] = unique_items

# -----------------------------------
# DEBUG INFO
# -----------------------------------

print("Search index loaded successfully!")
print(f"Total anime: {len(uid_to_anime)}")
print(f"Total prefixes: {len(prefix_index)}")
# -----------------------------------
# TESTS
# -----------------------------------

if __name__ == "__main__":

    print("\n----- UID TO ANIME -----\n")
    print(uid_to_anime.get(5114))

    print("\n----- TITLE TO UID -----\n")
    print(title_to_uid.get("naruto"))

    print("\n----- UID TO TITLE -----\n")
    print(uid_to_title.get(20))

    print("\n----- PREFIX SEARCH -----\n")

    nar_results = prefix_index.get("nar", [])

    for anime in nar_results[:5]:
        print(anime["title"])