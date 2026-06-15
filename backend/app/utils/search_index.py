from collections import defaultdict

# Import shared DataFrame
from app.models.recommenders.shared_data import anime_df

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

# clean_title -> uid
title_to_uid = {}

# uid -> title
uid_to_title = {}

# prefix -> list[uid]
prefix_index = defaultdict(list)

# -----------------------------------
# BUILD INDEXES
# -----------------------------------

for _, row in anime_df_unique.iterrows():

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