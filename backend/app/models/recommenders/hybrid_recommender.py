from app.models.recommenders.content_recommender import (
    recommend_content,
    get_content_similarity_vector,
    data as content_data
)

from app.models.recommenders.collaborative_recommender import (
    recommend_cf,
    get_cf_similarity_vector,
    anime_to_index
)

# ----------------------------
# HYBRID RECOMMENDER
# ----------------------------

def recommend_hybrid(
    uid,
    content_weight=0.55,
    cf_weight=0.45,
    top_k=15
):

    # ----------------------------
    # GET RECOMMENDATIONS
    # ----------------------------

    content_results = recommend_content(
        uid,
        top_n=20
    )

    cf_results = recommend_cf(
        uid,
        top_k=20
    )

    # ----------------------------
    # CF FALLBACK CHECK
    # ----------------------------

    cf_unavailable = (
        len(cf_results) == 0
        or (
            len(cf_results) > 0
            and cf_results[0]
            .get("title", "")
            .lower()
            in [
                "anime not found",
                "anime not present in cf model"
            ]
        )
    )

    # ----------------------------
    # CONTENT ONLY FALLBACK
    # ----------------------------

    if cf_unavailable:

        print(
            "\n[Hybrid] CF unavailable -> Using Content-Based Only\n"
        )

        fallback_results = []

        for anime in content_results:

            anime_uid = anime.get("uid")

            if anime_uid is None:
                continue

            fallback_results.append({

                "uid": anime_uid,

                "title": anime.get(
                    "title",
                    ""
                ),

                "genres": anime.get(
                    "genres",
                    ""
                ),

                "score": anime.get(
                    "score",
                    0
                ),

                "content_score": round(
                    anime.get(
                        "similarity",
                        0
                    ),
                    3
                ),

                "cf_score": 0.0,

                "final_score": round(
                    anime.get(
                        "similarity",
                        0
                    ),
                    3
                )
            })

        return fallback_results[:top_k]

    # ----------------------------
    # GET RAW SIMILARITY VECTORS
    # ----------------------------

    query_content_idx, content_vector = (
        get_content_similarity_vector(uid)
    )

    query_cf_idx, cf_vector = (
        get_cf_similarity_vector(uid)
    )

    # ----------------------------
    # BUILD CANDIDATE SET
    # ----------------------------

    candidate_uids = set()

    metadata_map = {}

    # ----------------------------
    # CONTENT RESULTS
    # ----------------------------

    for anime in content_results:

        anime_uid = anime.get("uid")

        if anime_uid is None:
            continue

        candidate_uids.add(anime_uid)

        metadata_map[anime_uid] = {

            "uid": anime_uid,

            "title": anime.get(
                "title",
                ""
            ),

            "genres": anime.get(
                "genres",
                ""
            ),

            "score": anime.get(
                "score",
                0
            )
        }

    # ----------------------------
    # CF RESULTS
    # ----------------------------

    for anime in cf_results:

        anime_uid = anime.get("uid")

        if anime_uid is None:
            continue

        candidate_uids.add(anime_uid)

        if anime_uid not in metadata_map:

            metadata_map[anime_uid] = {

                "uid": anime_uid,

                "title": anime.get(
                    "title",
                    ""
                ),

                "genres": anime.get(
                    "genres",
                    ""
                ),

                "score": anime.get(
                    "score",
                    0
                )
            }

    # ----------------------------
    # COMPUTE HYBRID SCORES
    # ----------------------------

    hybrid_scores = {}

    for anime_uid in candidate_uids:

        meta = metadata_map[
            anime_uid
        ]

        # ----------------------------
        # CONTENT SCORE
        # ----------------------------

        content_score = 0.0

        if content_vector is not None:

            matches = content_data[
                content_data["uid"]
                == anime_uid
            ]

            if not matches.empty:

                idx = matches.index[0]

                content_score = float(
                    content_vector[idx]
                )

        # ----------------------------
        # CF SCORE
        # ----------------------------

        cf_score = 0.0

        if cf_vector is not None:

            target_cf_idx = (
                anime_to_index.get(
                    anime_uid
                )
            )

            if target_cf_idx is not None:

                cf_score = float(
                    cf_vector[
                        target_cf_idx
                    ]
                )

        # ----------------------------
        # FINAL SCORE
        # ----------------------------

        if cf_score > 0:

            final_score = (

                content_weight
                * content_score

                +

                cf_weight
                * cf_score
            )

        else:

            final_score = content_score

        hybrid_scores[
            anime_uid
        ] = {

            "uid": anime_uid,

            "title": meta["title"],

            "genres": meta["genres"],

            "score": meta["score"],

            "content_score": round(
                content_score,
                3
            ),

            "cf_score": round(
                cf_score,
                3
            ),

            "final_score": round(
                final_score,
                3
            )
        }

    # ----------------------------
    # SORT RESULTS
    # ----------------------------

    final_results = sorted(
        hybrid_scores.values(),
        key=lambda x: x["final_score"],
        reverse=True
    )

    return final_results[:top_k]

# ----------------------------
# TEST
# ----------------------------

if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(
        encoding="utf-8"
    )
    while True:
        uid = int(
            input(
                "\nEnter anime uid: "
            )
        )
        results = recommend_hybrid(uid)
        print(
            "\nHybrid Recommendations:\n"
        )
        for anime in results:

            print({
                "uid": anime["uid"],
                "title": anime["title"],
                "genres": anime["genres"],
                "score": anime["score"],
                "content_score": anime["content_score"],
                "cf_score": anime["cf_score"],
                "final_score": anime["final_score"]
            })