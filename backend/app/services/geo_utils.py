"""Utilitaires géographiques."""

from __future__ import annotations

import math


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlng / 2) ** 2
    return round(2 * r * math.asin(math.sqrt(a)), 2)


def estimate_duration_min(distance_km: float, avg_speed_kmh: float = 22.0) -> float:
    if distance_km <= 0:
        return 5.0
    return round(max(5.0, (distance_km / avg_speed_kmh) * 60), 1)
