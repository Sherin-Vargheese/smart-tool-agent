from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

load_dotenv()
DB_URL = os.getenv("DATABASE_URL")
engine = create_engine(DB_URL)

def setup_db():
    print("Setting up sample data in Postgres...")
    with engine.connect() as conn:
        # Create users table
        conn.execute(text("DROP TABLE IF EXISTS users CASCADE;"))
        conn.execute(text("""
            CREATE TABLE users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100),
                email VARCHAR(100),
                role VARCHAR(50)
            );
        """))
        
        # Insert sample users
        conn.execute(text("INSERT INTO users (name, email, role) VALUES ('Sherin', 'sherin@example.com', 'Admin');"))
        conn.execute(text("INSERT INTO users (name, email, role) VALUES ('Alice', 'alice@example.com', 'Developer');"))
        conn.execute(text("INSERT INTO users (name, email, role) VALUES ('Bob', 'bob@example.com', 'Designer');"))
        
        conn.commit()
    print("Sample data created successfully!")

if __name__ == "__main__":
    setup_db()
