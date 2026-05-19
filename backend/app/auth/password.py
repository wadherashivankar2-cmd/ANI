"""
──────────────────────────────────────────────
Password Hashing Utilities
──────────────────────────────────────────────
Uses passlib with bcrypt for secure password
hashing and verification.
"""

from passlib.context import CryptContext

# ─── Password Context ────────────────────────
# bcrypt is the recommended algorithm for password hashing.
# "deprecated=auto" means old schemes are still verifiable
# but new hashes always use bcrypt.
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    """
    Hash a plain-text password using bcrypt.

    Args:
        password: The plain-text password

    Returns:
        The bcrypt-hashed password string
    """
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a plain-text password against a stored hash.

    Args:
        plain_password:  The password the user typed in
        hashed_password: The hash stored in the database

    Returns:
        True if they match, False otherwise
    """
    return pwd_context.verify(plain_password, hashed_password)
