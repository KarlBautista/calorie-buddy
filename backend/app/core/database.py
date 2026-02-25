from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings

# Engine — the connection to your PostgreSQL database
engine = create_engine(settings.DATABASE_URL, echo=True)

# Session factory — creates a new DB session per request
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


# Base class — all your models inherit from this
class Base(DeclarativeBase):
    pass


# Dependency — provides a DB session to each route
def get_db():
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


# Creates all tables based on your models
def create_tables():
    Base.metadata.create_all(bind=engine)