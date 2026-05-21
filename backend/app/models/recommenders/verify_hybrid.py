import sys
from pathlib import Path

# Ensure the recommender package is on the path
recommender_dir = Path('c:/Users/9bdhr/OneDrive/Documents/ML_pro/backend/app/models/recommenders')
sys.path.append(str(recommender_dir))

from hybrid_recommender import recommend_hybrid


def run_test(anime_name, top_k=5):
    print(f"\n=== Testing: {anime_name} ===")
    try:
        results = recommend_hybrid(anime_name, top_k=top_k)
        for idx, anime in enumerate(results, start=1):
            print(f"{idx}. Title: {anime['title']}")
            print(f"   Genres: {anime['genres']}")
            print(f"   Content Score: {anime.get('content_score', 'N/A'):.3f}")
            print(f"   CF Score: {anime.get('cf_score', 'N/A'):.3f}")
            print(f"   Final Score: {anime['final_score']:.3f}\n")
    except Exception as e:
        print(f"Error for '{anime_name}': {e}")

if __name__ == '__main__':
    test_cases = [
        "naruto",          # popular, present in both models
        "death note",      # another popular
        "unknown anime xyz",  # likely not present
        "rare anime title"   # placeholder for cold-start case
    ]
    for case in test_cases:
        run_test(case)
