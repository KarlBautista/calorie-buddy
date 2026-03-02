from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings

# Engine — the connection to your PostgreSQL database
# echo=False: don't print every SQL statement to stdout (only enable for debugging)
engine = create_engine(
    settings.DATABASE_URL,
    echo=False,
    pool_pre_ping=True,   # drops stale connections before use
    pool_recycle=1800,    # recycle connections every 30 min to avoid DB timeouts
)

# Session factory — creates a new DB session per request
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


# Base class — all your models inherit from this
class Base(DeclarativeBase):
    pass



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