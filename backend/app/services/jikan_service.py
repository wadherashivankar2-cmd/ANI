import requests

BASE_URL = "https://api.jikan.moe/v4"


def get_anime_details(mal_id):

    try:

        response = requests.get(
            f"{BASE_URL}/anime/{mal_id}/full",
            timeout=10
        )

        response.raise_for_status()

        json_data = response.json()

        if "data" not in json_data:
            return {
                "error": "Anime not found"
            }

        data = json_data["data"]

        return {

            "uid": data["mal_id"],

            "title": data["title"],

            "description": data.get("synopsis"),

            "year": (
                data.get("aired", {})
                    .get("from", "")[:4]
            ),

            "image_url":
                data["images"]["jpg"]["large_image_url"],

            "score": data.get("score"),

            "episodes": data.get("episodes"),
            "genres": [
                genre["name"]
                for genre in data.get("genres", [])
            ],
            "trailer_url": data.get("trailer", {}).get("url"),
            "youtube_id": data.get("trailer", {}).get("youtube_id"),
            "embed_url": data.get("trailer", {}).get("embed_url")
        }

    except requests.exceptions.HTTPError:

        return {
            "error": "Anime not found"
        }

    except Exception as e:

        return {
            "error": str(e)
        }