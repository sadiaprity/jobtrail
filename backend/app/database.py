import os
import psycopg2
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Defaults to local Postgres via docker-compose. Override with env var for prod.
DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql+psycopg2://jobtrail:jobtrail@localhost:5432/jobtrail"
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
