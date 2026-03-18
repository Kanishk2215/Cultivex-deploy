"""
models.py – SQLAlchemy ORM Models for Smart Crop Advisory System
Database: SQLite (smartcrop.db) — upgradeable to PostgreSQL via DATABASE_URL env var
"""

import os
from datetime import datetime
from sqlalchemy import (
    create_engine, Column, Integer, String, Float, DateTime,
    Text, ForeignKey, Boolean
)
from sqlalchemy.orm import declarative_base, relationship, sessionmaker

# ──────────────────────────────────────────────
# DATABASE URL
# ──────────────────────────────────────────────
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./smartcrop.db")

# For Render.com PostgreSQL: set DATABASE_URL env var as:
# postgresql://user:password@host:5432/dbname

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {},
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# ──────────────────────────────────────────────
# TABLE 1: USERS (Farmer Profiles)
# ──────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id            = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name          = Column(String(120), nullable=False)                 # Full name
    mobile        = Column(String(15),  unique=True, index=True)        # +91XXXXXXXXXX
    location_name = Column(String(200))                                 # City/Village
    lat           = Column(Float, nullable=True)                        # GPS Latitude
    lon           = Column(Float, nullable=True)                        # GPS Longitude
    language      = Column(String(5), default="en")                     # "en" or "ta"
    device_token  = Column(String(255), nullable=True)                  # FCM/Push token
    created_at    = Column(DateTime, default=datetime.utcnow)
    is_active     = Column(Boolean, default=True)

    # Relationships
    crops     = relationship("Crop",      back_populates="owner",    cascade="all, delete")
    diagnoses = relationship("Diagnosis", back_populates="farmer",   cascade="all, delete")

    def __repr__(self):
        return f"<User id={self.id} name={self.name!r} location={self.location_name!r}>"


# ──────────────────────────────────────────────
# TABLE 2: CROPS (What the farmer grows)
# ──────────────────────────────────────────────
class Crop(Base):
    __tablename__ = "crops"

    id         = Column(Integer, primary_key=True, autoincrement=True)
    user_id    = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    crop_name  = Column(String(120), nullable=False)              # e.g. "Tomato", "Rice"
    area_acres = Column(Float, nullable=True)                     # Farm size
    soil_type  = Column(String(50), nullable=True)                # loamy / sandy / clayey
    nitrogen   = Column(Float, nullable=True)                     # N kg/ha
    phosphorus = Column(Float, nullable=True)                     # P kg/ha
    potassium  = Column(Float, nullable=True)                     # K kg/ha
    soil_ph    = Column(Float, nullable=True)                     # 0–14
    season     = Column(String(50), nullable=True)                # Kharif / Rabi / Zaid
    sowing_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    owner = relationship("User", back_populates="crops")

    def __repr__(self):
        return f"<Crop id={self.id} crop={self.crop_name!r} user_id={self.user_id}>"


# ──────────────────────────────────────────────
# TABLE 3: DIAGNOSIS HISTORY (AI scan results)
# ──────────────────────────────────────────────
class Diagnosis(Base):
    __tablename__ = "diagnosis_history"

    id               = Column(Integer, primary_key=True, autoincrement=True)
    user_id          = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    # What the farmer scanned / asked
    input_type       = Column(String(30), default="image")          # "image" | "symptom"
    input_summary    = Column(Text, nullable=True)                   # symptom list or "leaf_image"
    # AI Result
    disease_key      = Column(String(200), nullable=False)
    disease_name     = Column(String(200), nullable=False)
    confidence_pct   = Column(Float, nullable=True)
    severity         = Column(String(30), nullable=True)             # None/Moderate/High/Severe
    organic_treatment  = Column(Text, nullable=True)
    chemical_treatment = Column(Text, nullable=True)
    # Weather at time of scan
    weather_temp     = Column(Float, nullable=True)
    weather_humidity = Column(Float, nullable=True)
    humidity_warning = Column(Boolean, default=False)               # True if humidity > 85%
    location_name    = Column(String(200), nullable=True)
    lat              = Column(Float, nullable=True)
    lon              = Column(Float, nullable=True)
    # Meta
    created_at       = Column(DateTime, default=datetime.utcnow)
    recovery_started = Column(Boolean, default=False)               # Did user view recovery plan?
    alert_sent       = Column(Boolean, default=False)               # Did user send neighbor alert?

    # Relationship
    farmer = relationship("User", back_populates="diagnoses")

    def __repr__(self):
        return f"<Diagnosis id={self.id} disease={self.disease_name!r} user_id={self.user_id}>"


# ──────────────────────────────────────────────
# TABLE 4: SYMPTOM CHECKS (Y/N Diagnostic Tool)
# ──────────────────────────────────────────────
class SymptomCheck(Base):
    __tablename__ = "symptom_checks"

    id               = Column(Integer, primary_key=True, autoincrement=True)
    user_id          = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    symptoms_selected = Column(Text, nullable=False)                 # JSON array of symptom keys
    suggested_disease = Column(String(200), nullable=True)
    suggested_treatment = Column(Text, nullable=True)
    created_at       = Column(DateTime, default=datetime.utcnow)

# ──────────────────────────────────────────────
# TABLE 5: VOICE ASSISTANT LOG (Gemini LLM Queries)
# ──────────────────────────────────────────────
class VoiceQueryLog(Base):
    __tablename__ = "voice_query_logs"

    id               = Column(Integer, primary_key=True, autoincrement=True)
    user_input       = Column(Text, nullable=False)
    ai_response      = Column(Text, nullable=False)
    created_at       = Column(DateTime, default=datetime.utcnow)



# ──────────────────────────────────────────────
# INIT — Create all tables
# ──────────────────────────────────────────────
def init_db():
    """Call once at startup to create all tables if they don't exist."""
    Base.metadata.create_all(bind=engine)
    print("[SUCCESS] Database tables created / verified.")


def get_db():
    """FastAPI dependency: yields a DB session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
