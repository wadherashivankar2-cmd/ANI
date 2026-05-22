# search_utils.py

import re


# -----------------------------------
# CLEAN TEXT
# -----------------------------------

def clean_text(text: str) -> str:
    """
    Lowercase + strip spaces
    """
    if not isinstance(text, str):
        return ""

    return text.lower().strip()


# -----------------------------------
# NORMALIZE TITLE
# -----------------------------------

def normalize_title(text: str) -> str:
    """
    Removes special characters
    for easier matching
    """

    text = clean_text(text)
    # remove non-alphanumeric chars
    text = re.sub(r"[^a-z0-9\s]", "", text)
    # remove extra spaces
    text = re.sub(r"\s+", " ", text)

    return text.strip()


# -----------------------------------
# TITLE STARTS WITH QUERY
# -----------------------------------

def starts_with_query(title: str, query: str) -> bool:
    """
    Used for autocomplete
    """
    title = clean_text(title)
    query = clean_text(query)

    return title.startswith(query)


# -----------------------------------
# QUERY IN TITLE
# -----------------------------------

def contains_query(title: str, query: str) -> bool:
    """
    Used for broader search
    """

    title = clean_text(title)
    query = clean_text(query)

    return query in title


# -----------------------------------
# REMOVE DUPLICATES
# -----------------------------------

def remove_duplicates(results: list) -> list:
    """
    Removes duplicate anime using uid
    """
    seen = set()

    unique_results = []

    for anime in results:

        uid = anime["uid"]

        if uid not in seen:
            unique_results.append(anime)
            seen.add(uid)

    return unique_results


# -----------------------------------
# SORT BY POPULARITY
# -----------------------------------

def sort_by_popularity(results: list) -> list:
    """
    Sort using members count
    """

    return sorted(
        results,
        key=lambda x: (
            x.get("members", 0),
            x.get("score", 0)
        ),
        reverse=True
    )

# -----------------------------------
# LIMIT RESULTS
# -----------------------------------

def limit_results(results: list, limit=10) -> list:
    """
    Limit final results
    """

    return results[:limit]

# -----------------------------------
# TESTS
# -----------------------------------

if __name__ == "__main__":

    print("\n----- CLEAN TEXT -----\n")
    print(clean_text("   Naruto   "))

    print("\n----- NORMALIZE TITLE -----\n")
    print(normalize_title("Fullmetal Alchemist: Brotherhood!!!"))

    print("\n----- STARTS WITH QUERY -----\n")
    print(
        starts_with_query(
            "Naruto Shippuden",
            "nar"
        )
    )

    print("\n----- CONTAINS QUERY -----\n")
    print(
        contains_query(
            "Yagate Kimi ni Nar",
            "naru"
        )
    )

    print("\n----- REMOVE DUPLICATES -----\n")

    sample = [
        {"uid": 1, "title": "Naruto"},
        {"uid": 1, "title": "Naruto"},
        {"uid": 2, "title": "Bleach"}
    ]

    print(remove_duplicates(sample))

    print("\n----- SORT BY POPULARITY -----\n")

    anime_list = [
        {
            "title": "Anime A",
            "members": 1000,
            "score": 8.0
        },
        {
            "title": "Anime B",
            "members": 5000,
            "score": 7.5
        }
    ]

    print(sort_by_popularity(anime_list))