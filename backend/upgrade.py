from app.database.connection import engine
from sqlalchemy import text

def upgrade_cloud_db():
    print("Initiating cloud database upgrade...")
    with engine.connect() as conn:
        # Safely tells the cloud to add the new visual columns
        conn.execute(text("ALTER TABLE watchlists ADD COLUMN IF NOT EXISTS title TEXT;"))
        conn.execute(text("ALTER TABLE watchlists ADD COLUMN IF NOT EXISTS image_url TEXT;"))
        conn.commit()
    print("🚀 Cloud Database Upgraded successfully!")

if __name__ == "__main__":
    upgrade_cloud_db()