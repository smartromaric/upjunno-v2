"""Publication temps réel des événements course."""

from __future__ import annotations

from app.services.redis_service import publish_event


def ride_channel(ride_id: str) -> str:
    return f"ride:{ride_id}"


async def publish_ride_update(ride_id: str, payload: dict) -> None:
    body = {"ride_id": ride_id, **payload}
    await publish_event(ride_channel(ride_id), body)
    await publish_event("live:rides", body)
