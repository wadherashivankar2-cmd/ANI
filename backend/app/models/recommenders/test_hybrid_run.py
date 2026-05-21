'''python
"""
Comprehensive test suite for the hybrid recommender.

- Verifies fallback to content‑only for anime missing from the CF model ("Bleach").
- Checks that for anime present in both models ("Naruto" and "One Piece"), the collaborative score is non‑zero and the final score respects the 0.65/0.35 weighting.
- Ensures the result dictionaries contain only the expected public keys.
"""

import sys
from pathlib import Path
import pytest

# Ensure the recommender package is importable
sys.path.append(
    str(
        Path(__file__).resolve().parent
        / ".."
        / ".."
        / ".."
        / "backend"
        / "app"
        / "models"
        / "recommenders"
    )
)

from hybrid_recommender import recommend_hybrid

EXPECTED_KEYS = {
    "title",
    "genres",
    "score",
    "content_score",
    "cf_score",
    "final_score",
}


def _validate_result(rec, expect_cf_nonzero: bool):
    # Check required keys
    assert set(rec.keys()) == EXPECTED_KEYS, f"Unexpected keys: {rec.keys()}"
    # Content score must be positive
    assert rec["content_score"] > 0, "Content score should be positive"
    if expect_cf_nonzero:
        # For anime present in CF, cf_score should be > 0
        assert rec["cf_score"] > 0, "CF score should be positive for CF‑available anime"
        # Final score should be a weighted mix (allow small rounding differences)
        weighted = 0.65 * rec["content_score"] + 0.35 * rec["cf_score"]
        assert abs(rec["final_score"] - round(weighted, 3)) < 1e-3, "Final score mismatch"
    else:
        # In fallback mode, cf_score should be zero and final equals content score
        assert rec["cf_score"] == 0.0, "CF score must be zero in fallback mode"
        assert rec["final_score"] == round(rec["content_score"], 3), "Final score should equal content score in fallback"


def test_fallback_bleach():
    results = recommend_hybrid("bleach", top_k=5)
    assert results, "Expected at least one recommendation"
    for rec in results:
        _validate_result(rec, expect_cf_nonzero=False)


def test_naruto_has_cf():
    results = recommend_hybrid("naruto", top_k=5)
    assert results, "Expected at least one recommendation"
    for rec in results:
        _validate_result(rec, expect_cf_nonzero=True)


def test_one_piece_has_cf():
    results = recommend_hybrid("one piece", top_k=5)
    assert results, "Expected at least one recommendation"
    for rec in results:
        _validate_result(rec, expect_cf_nonzero=True)
'''
