import json
import random
import string

import redis.asyncio as redis

from app.config import settings

_redis: redis.Redis | None = None


async def get_redis() -> redis.Redis:
    global _redis
    if _redis is None:
        _redis = redis.from_url(settings.redis_url, decode_responses=True)
    return _redis


def _otp_key(phone: str) -> str:
    return f"otp:{phone}"


async def send_otp(phone: str) -> str:
    """Génère OTP 6 chiffres. En local : log + stock Redis."""
    code = "".join(random.choices(string.digits, k=6))
    r = await get_redis()
    await r.setex(_otp_key(phone), settings.otp_expire_seconds, code)
    if settings.sms_provider == "mock":
        print(f"[OTP MOCK] {phone} -> {code}")
    return code


async def verify_otp(phone: str, code: str) -> bool:
    r = await get_redis()
    stored = await r.get(_otp_key(phone))
    if not stored or stored != code:
        return False
    await r.delete(_otp_key(phone))
    return True


async def geo_add_driver(driver_id: str, lng: float, lat: float) -> None:
    r = await get_redis()
    await r.geoadd("drivers:online", (lng, lat, driver_id))


async def geo_remove_driver(driver_id: str) -> None:
    r = await get_redis()
    await r.zrem("drivers:online", driver_id)


async def geo_nearby(lng: float, lat: float, radius_km: float = 5) -> list[dict]:
    r = await get_redis()
    raw = await r.georadius("drivers:online", lng, lat, radius_km, unit="km", withdist=True, count=50)
    return [{"driver_id": item[0], "distance_km": float(item[1])} for item in raw]


async def publish_event(channel: str, payload: dict) -> None:
    r = await get_redis()
    await r.publish(channel, json.dumps(payload, ensure_ascii=False))


async def cache_get_json(key: str) -> dict | None:
    r = await get_redis()
    raw = await r.get(key)
    if not raw:
        return None
    return json.loads(raw)


async def cache_set_json(key: str, data: dict, ttl_seconds: int = 120) -> None:
    r = await get_redis()
    await r.setex(key, ttl_seconds, json.dumps(data, ensure_ascii=False))


async def try_lock_ride(ride_id: str, driver_id: str, ttl_seconds: int = 900) -> bool:
    r = await get_redis()
    return bool(await r.set(f"ride:lock:{ride_id}", driver_id, nx=True, ex=ttl_seconds))


async def add_driver_offer(
    driver_id: str,
    ride_id: str,
    payload: dict,
    ttl_seconds: int = 20,
) -> None:
    r = await get_redis()
    key = f"driver:offers:{driver_id}"
    await r.hset(key, ride_id, json.dumps(payload, ensure_ascii=False))
    await r.expire(key, ttl_seconds)
    await publish_event(f"driver:{driver_id}:offers", {"type": "new_offer", **payload})


async def clear_driver_offer(driver_id: str, ride_id: str) -> None:
    r = await get_redis()
    await r.hdel(f"driver:offers:{driver_id}", ride_id)


async def list_driver_offers(driver_id: str) -> list[dict]:
    r = await get_redis()
    raw = await r.hgetall(f"driver:offers:{driver_id}")
    offers: list[dict] = []
    for ride_id, blob in raw.items():
        try:
            data = json.loads(blob)
            data["ride_id"] = ride_id
            offers.append(data)
        except json.JSONDecodeError:
            continue
    return offers
