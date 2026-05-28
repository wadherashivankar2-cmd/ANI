import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

# 1. Load the secrets from your .env file
load_dotenv()

# 2. Grab the Supabase URL
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")

# Add this print line just so we can see it working in the terminal!
print(f"[DB] CONNECTING TO CLOUD: {SQLALCHEMY_DATABASE_URL}")

# 3. Create the cloud engine
engine = create_engine(SQLALCHEMY_DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Keep the Base class so your models still work
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()