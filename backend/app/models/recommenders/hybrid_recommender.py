from pathlib import Path

# ----------------------------
# IMPORT RECOMMENDERS & MODELS
# ----------------------------
from content_recommender import (
    recommend_content,
    get_content_similarity_vector,
    data as content_data
)

from collaborative_recommender import (
    recommend_cf,
    item_similarity,
    anime_to_index,
    title_to_id
)

# ----------------------------
# HYBRID RECOMMENDER
# ----------------------------
def recommend_hybrid(
    anime_name,
    content_weight=0.55,
    cf_weight=0.45,
    top_k=15
):

    # ----------------------------
    # GET RECOMMENDATIONS
    # ----------------------------
    # Use the correct parameter name for the content recommender (top_n)
    content_results = recommend_content(
        anime_name,
        top_n=20
    )

    cf_results = recommend_cf(
        anime_name,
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

            title = anime.get(
                "title",
                ""
            ).strip()

            if not title:
                continue

            if title.lower() == "anime not found":
                continue

            fallback_results.append({
                "title": title,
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
    # GET CONTENT SIMILARITY VECTOR
    # ----------------------------
    query_idx, display_sim = (
        get_content_similarity_vector(
            anime_name
        )
    )

    # ----------------------------
    # CF QUERY VECTOR
    # ----------------------------
    query_anime_id = title_to_id.get(
        anime_name.lower().strip()
    )

    query_cf_idx = anime_to_index.get(
        query_anime_id
    )

    cf_similarity_row = (
        item_similarity[query_cf_idx]
        if query_cf_idx is not None
        else None
    )

    # ----------------------------
    # BUILD CANDIDATE SET
    # ----------------------------
    candidate_titles = set()

    metadata_map = {}

    # ----------------------------
    # CONTENT RESULTS
    # ----------------------------
    for anime in content_results:

        title = anime.get(
            "title",
            ""
        ).strip()

        if not title:
            continue

        if title.lower() == "anime not found":
            continue

        candidate_titles.add(title)

        clean_title = (
            title.lower().strip()
        )

        metadata_map[clean_title] = {
            "title": title,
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
    # VALID CF RESULTS
    # ----------------------------
    valid_cf_results = []

    for anime in cf_results:

        title = anime.get(
            "title",
            ""
        ).strip()

        if not title:
            continue

        if title.lower() in [
            "anime not found",
            "anime not present in cf model"
        ]:
            continue

        valid_cf_results.append(anime)

        candidate_titles.add(title)

        clean_title = (
            title.lower().strip()
        )

        if clean_title not in metadata_map:

            metadata_map[clean_title] = {
                "title": title,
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

    for title in candidate_titles:

        clean_title = (
            title.lower().strip()
        )

        meta = metadata_map[
            clean_title
        ]

        # ----------------------------
        # CONTENT SCORE
        # ----------------------------
        content_score = 0.0

        if display_sim is not None:

            content_matches = (
                content_data[
                    content_data["title"]
                    .str.lower()
                    .str.strip()
                    == clean_title
                ]
            )

            if not content_matches.empty:

                idx = (
                    content_matches
                    .index[0]
                )

                content_score = float(
                    display_sim[idx]
                )

        # ----------------------------
        # CF SCORE
        # ----------------------------
        cf_score = 0.0

        if cf_similarity_row is not None:

            target_uid = title_to_id.get(
                clean_title
            )

            if target_uid is not None:

                target_cf_idx = (
                    anime_to_index.get(
                        target_uid
                    )
                )

                if target_cf_idx is not None:

                    cf_score = float(
                        cf_similarity_row[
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
            # fallback to pure content
            final_score = content_score

        hybrid_scores[
            clean_title
        ] = {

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
# CLI TEST
# ----------------------------
if __name__ == "__main__":

    while True:

        anime_name = input(
            "\nEnter anime name: "
        )

        results = recommend_hybrid(
            anime_name
        )

        print(
            "\nHybrid Recommendations:\n"
        )

        for anime in results:

            print({
                "title": anime["title"],
                "genres": anime["genres"],
                "score": anime["score"],
                "content_score": anime["content_score"],
                "cf_score": anime["cf_score"],
                "final_score": anime["final_score"]
            })