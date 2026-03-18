# ── Neighborhood Alert + Weather Advisor + Recovery Timeline routes ──
# Add these imports and routes to main.py

import math
import json

# ─────────────────────────────────────────────────
# PYDANTIC MODELS
# ─────────────────────────────────────────────────

class NeighborAlertRequest(BaseModel):
    lat: float
    lon: float
    disease_name: str
    radius_km: float = 10.0   # default 10 km search radius

class NeighborAlertResponse(BaseModel):
    affected_users_count: int
    device_tokens: list[str]
    alert_message_en: str
    alert_message_ta: str

class WeatherAdvisorResponse(BaseModel):
    should_reschedule: bool
    reason_en: str
    reason_ta: str
    max_rain_mm: float
    forecast_hours: int
    next_safe_window: str


# ─────────────────────────────────────────────────
# HELPER: Haversine Distance (km between 2 lat/lon)
# ─────────────────────────────────────────────────

def haversine_km(lat1, lon1, lat2, lon2) -> float:
    """
    Returns great-circle distance in kilometres between two GPS points.
    Uses the Haversine formula — accurate for short distances.
    """
    R = 6371.0  # Earth radius in km
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi  = math.radians(lat2 - lat1)
    dlam  = math.radians(lon2 - lon1)
    a = math.sin(dphi/2)**2 + math.cos(phi1)*math.cos(phi2)*math.sin(dlam/2)**2
    return R * 2 * math.asin(math.sqrt(a))


# ─────────────────────────────────────────────────
# MOCK Mandi Prices (replace with real API later)
# ─────────────────────────────────────────────────

MANDI_PRICES = {
    "rice":        2200,   # ₹/quintal
    "wheat":       2100,
    "maize":       1850,
    "tomato":      1200,
    "potato":       900,
    "onion":       1100,
    "sugarcane":    350,
    "cotton":      6500,
    "soybean":     4200,
    "groundnut":   5800,
    "chickpea":    5400,
    "mungbean":    7200,
    "blackgram":   6800,
    "lentil":      5900,
    "pomegranate": 8000,
    "mango":       3500,
    "banana":      2000,
    "grapes":      4500,
    "orange":      3000,
    "papaya":      1500,
    "watermelon":  1000,
    "jute":        3500,
    "coffee":     18000,
    "default":     1500,
}


# ─────────────────────────────────────────────────
# RECOVERY TIMELINE LOADER
# ─────────────────────────────────────────────────

def load_recovery_timeline():
    try:
        with open("recovery_timeline.json", "r", encoding="utf-8") as f:
            return json.load(f)
    except:
        return {}

recovery_data = load_recovery_timeline()
