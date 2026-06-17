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

# -----------------------------------
# INDEX MAPPINGS (for matrix operations)
# -----------------------------------

uid_to_index = {uid: idx for idx, uid in enumerate(sorted(uid_to_anime.keys()))}
index_to_uid = {idx: uid for uid, idx in uid_to_index.items()}

# -----------------------------------
# ADDITIONAL LOOKUP DICTIONARIES (for compatibility with recommenders)
# -----------------------------------

id_to_title = {uid: anime_obj["title"] for uid, anime_obj in uid_to_anime.items()}
id_to_display_title = {}
id_to_genres = {}
id_to_score = {uid: anime_obj["score"] for uid, anime_obj in uid_to_anime.items()}
id_to_members = {uid: anime_obj["members"] for uid, anime_obj in uid_to_anime.items()}
id_to_image = {uid: anime_obj["image_url"] for uid, anime_obj in uid_to_anime.items()}

# Get genres and display_title from original dataframe
for uid in uid_to_anime.keys():
    row = anime_df[anime_df["uid"] == uid]
    if not row.empty:
        id_to_genres[uid] = row.iloc[0]["genre"]
        id_to_display_title[uid] = row.iloc[0].get("display_title", row.iloc[0]["title"])

# -----------------------------------
# LISTS (for compatibility with content recommender)
# -----------------------------------

sorted_uids = sorted(uid_to_anime.keys())
data_titles = [uid_to_anime[uid]["title"] for uid in sorted_uids]
data_display_titles = [id_to_display_title[uid] for uid in sorted_uids]
data_genres = [id_to_genres[uid] for uid in sorted_uids]
data_scores = [uid_to_anime[uid]["score"] for uid in sorted_uids]
data_members = [uid_to_anime[uid]["members"] for uid in sorted_uids]
data_uids = sorted_uids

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

    print("\n----- PREFIX SEARCH -----\n")

    nar_results = prefix_index.get("nar", [])

    for anime in nar_results[:5]:
        print(uid_to_anime[anime]['title'])
