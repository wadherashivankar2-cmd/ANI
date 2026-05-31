from pathlib import Path
import pickle
import numpy as np
import ast
import re
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import minmax_scale

# -----------------------------
# LOAD SAVED FILES
# -----------------------------

BASE_DIR = Path(__file__).resolve().parent

saved_models_path = (
    BASE_DIR.parent
    / "saved_models"
)

with open(saved_models_path / "genre_vectorizer.pkl", "rb") as f:
    genre_vectorizer = pickle.load(f)

with open(saved_models_path / "synopsis_tfidf.pkl", "rb") as f:
    synopsis_tfidf = pickle.load(f)

with open(saved_models_path / "anime_data.pkl", "rb") as f:
    data = pickle.load(f)
    
print("Models loaded successfully!")

# -----------------------------
# PREPARE MATRICES & CACHES
# -----------------------------

genre_matrix = genre_vectorizer.transform(data["genre_text"])
synopsis_matrix = synopsis_tfidf.transform(data["synopsis_text"])
uid_to_index = dict(
    zip(
        data["uid"],
        data.index
    )
)

id_to_image = dict(
    zip(
        data["uid"],
        data.get(
            "img_url",
            [""] * len(data)
        )
    )
)

# Precompute lists to avoid slow pandas .iloc/index lookups in loops
data_titles = data["title"].tolist()
data_display_titles = data["display_title"].tolist()
data_genres = data["genre"].tolist()
data_scores = data["score"].astype(float).tolist()
data_members = data["members"].astype(float).tolist()
data_uids = data["uid"].tolist()

# Precompute cleaned titles for fast duplicate checking using base franchise name delimiters
cleaned_titles = {}
for idx in range(len(data)):
    t = data_titles[idx].lower().strip()
    for delim in [':', ' - ', ' movie', ' film', ' ova', ' special', ' season', ' 2nd', ' 3rd', ' recap']:
        if delim in t:
            t = t.split(delim)[0].strip()
    cleaned_titles[idx] = re.sub(r'[^a-z0-9]', '', t)

# -----------------------------
# RECOMMEND FUNCTION
# -----------------------------

def recommend_content(uid, top_n=10):

    anime_index = uid_to_index.get(uid)

    if anime_index is None:
        return [{"title": "Anime not found"}]

    # -------------------------
    # GET QUERY VECTORS
    # -------------------------

    genre_vec = genre_matrix[anime_index]
    synopsis_vec = synopsis_matrix[anime_index]

    # -------------------------
    # SIMILARITY COMPUTATION
    # -------------------------

    genre_sim = cosine_similarity(genre_vec, genre_matrix)[0]
    synopsis_sim = cosine_similarity(synopsis_vec, synopsis_matrix)[0]

    # Exclude query itself by setting its similarity to 0 before scaling
    genre_sim_for_scaling = genre_sim.copy()
    synopsis_sim_for_scaling = synopsis_sim.copy()
    genre_sim_for_scaling[anime_index] = 0
    synopsis_sim_for_scaling[anime_index] = 0

    # normalize
    genre_sim_scaled_raw = minmax_scale(genre_sim_for_scaling)
    synopsis_sim_scaled_raw = minmax_scale(synopsis_sim_for_scaling)

    genre_sim_scaled = genre_sim_scaled_raw.copy()

    # genre boost for action/shounen anime
    if "action" in data_genres[anime_index].lower():
        genre_sim_scaled *= 1.3

    # weighted fusion (includes genre boost)
    final_sim = 0.7 * genre_sim_scaled + 0.3 * synopsis_sim_scaled_raw

    # apply genre overlap boost BEFORE sorting
    query_genres = set(ast.literal_eval(data_genres[anime_index]))
    boosted_sim = final_sim.copy()
    for idx in range(len(boosted_sim)):
        try:
            candidate_genres = set(ast.literal_eval(data_genres[idx]))
            genre_overlap = len(query_genres & candidate_genres)
            if genre_overlap >= 4:  # share 4+ genres
                boosted_sim[idx] *= 1.5
        except:
            pass

    # unboosted display similarity (guaranteed to be in [0, 1] naturally)
    display_sim = 0.7 * genre_sim_scaled_raw + 0.3 * synopsis_sim_scaled_raw

    # Compute final scores combining similarity (50%), user rating (30%), and popularity (20%)
    query_clean = cleaned_titles[anime_index]
    results = []
    for idx in range(len(data)):
        if idx == anime_index:
            continue
            
        cand_clean = cleaned_titles[idx]
        # Skip query franchise duplicates
        if len(query_clean) >= 4 and len(cand_clean) >= 4:
            if query_clean in cand_clean or cand_clean in query_clean:
                continue
                
        score = boosted_sim[idx]
        anime_score = data_scores[idx]
        members = data_members[idx]
        
        # Popularity score using log scale (max members ~2.5M -> log10 ~6.4)
        pop_score = min(1.0, np.log10(members + 1) / 6.5)
        
        final_score = score * 0.5 + (anime_score / 10) * 0.3 + pop_score * 0.2
        
        results.append({
            "index": idx,
            "title": data_titles[idx],
            "display_title": data_display_titles[idx],
            "genre": data_genres[idx],
            "score": anime_score,
            "members": members,
            "similarity": display_sim[idx], # store unboosted display similarity
            "final_score": final_score,
            "clean_title": cand_clean
        })

    # Sort all candidates by final score descending
    results_sorted = sorted(results, key=lambda x: x["final_score"], reverse=True)

    # Group the top 150 candidates into franchise groups
    top_k = results_sorted[:150]
    franchise_groups = []

    for candidate in top_k:
        cand_clean = candidate["clean_title"]
        
        # Check if this candidate belongs to any existing franchise group
        matched_group = None
        for group in franchise_groups:
            rep_clean = group["rep"]["clean_title"]
            if len(cand_clean) >= 4 and len(rep_clean) >= 4:
                if cand_clean in rep_clean or rep_clean in cand_clean:
                    matched_group = group
                    break
                    
        if matched_group is not None:
            matched_group["members"].append(candidate)
            # Update representative if this candidate has higher members count
            if candidate["members"] > matched_group["rep"]["members"]:
                matched_group["rep"] = candidate
        else:
            franchise_groups.append({
                "rep": candidate,
                "members": [candidate]
            })

    # Extract the representatives and sort them by final_score descending
    representatives = [group["rep"] for group in franchise_groups]
    representatives_sorted = sorted(representatives, key=lambda x: x["final_score"], reverse=True)

    accepted_list = []
    for candidate in representatives_sorted[:top_n]:
        candidate_uid = int(data_uids[candidate["index"]])
        accepted_list.append({
            "uid": candidate_uid,
            "title": candidate["display_title"],
            "genres": candidate["genre"],
            "score": candidate["score"],
            "image_url": id_to_image.get(candidate_uid, ""),
            "similarity": round(float(candidate["similarity"]), 3),
            "final_score": round(float(candidate["final_score"]), 3),
            "clean_title": candidate["clean_title"]
        })

    return accepted_list


# -----------------------------
# GET RAW CONTENT SIMILARITY FOR HYBRID FUSION
# -----------------------------
def get_content_similarity_vector(uid):

    anime_index = uid_to_index.get(uid)

    if anime_index is None:
        return None, None

    # -------------------------
    # QUERY VECTORS
    # -------------------------

    genre_vec = genre_matrix[anime_index]
    synopsis_vec = synopsis_matrix[anime_index]

    # -------------------------
    # SIMILARITIES
    # -------------------------

    genre_sim = cosine_similarity(
        genre_vec,
        genre_matrix
    )[0]

    synopsis_sim = cosine_similarity(
        synopsis_vec,
        synopsis_matrix
    )[0]

    # remove self before scaling
    genre_sim_for_scaling = genre_sim.copy()
    synopsis_sim_for_scaling = synopsis_sim.copy()

    genre_sim_for_scaling[anime_index] = 0
    synopsis_sim_for_scaling[anime_index] = 0

    # normalize
    genre_sim_scaled_raw = minmax_scale(
        genre_sim_for_scaling
    )

    synopsis_sim_scaled_raw = minmax_scale(
        synopsis_sim_for_scaling
    )

    display_sim = (
        0.7 * genre_sim_scaled_raw
        + 0.3 * synopsis_sim_scaled_raw
    )

    return anime_index, display_sim


# -----------------------------
# TEST
# -----------------------------

if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding='utf-8')
    anime_name = int(input("Enter anime name: "))
    recommendations = recommend_content(anime_name)

    print("\nRecommendations:\n")

    for anime in recommendations:
        print(anime)