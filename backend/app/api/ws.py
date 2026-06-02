"""WebSocket temps réel — GPS chauffeur, offres, suivi course, ops admin."""

from __future__ import annotations

import asyncio
import json

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.redis_service import geo_add_driver, get_redis, publish_event
from app.services.ride_realtime import ride_channel

router = APIRouter(tags=["ws"])


async def _forward_pubsub(channel: str, websocket: WebSocket) -> None:
    r = await get_redis()
    pubsub = r.pubsub()
    await pubsub.subscribe(channel)
    try:
        while True:
            msg = await pubsub.get_message(ignore_subscribe_messages=True, timeout=1.0)
            if msg and msg.get("type") == "message":
                await websocket.send_text(msg["data"])
            await asyncio.sleep(0.05)
    except asyncio.CancelledError:
        pass
    finally:
        await pubsub.unsubscribe(channel)
        await pubsub.close()


@router.websocket("/ws/driver/{driver_id}")
async def driver_ws(websocket: WebSocket, driver_id: str) -> None:
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_json()
            lat = float(data.get("lat", 0))
            lng = float(data.get("lng", 0))
            await geo_add_driver(driver_id, lng, lat)
            await publish_event(
                "live:map",
                {"type": "driver_location", "driver_id": driver_id, "lat": lat, "lng": lng},
            )
            await websocket.send_json({"ok": True})
    except WebSocketDisconnect:
        return


@router.websocket("/ws/driver/{driver_id}/offers")
async def driver_offers_ws(websocket: WebSocket, driver_id: str) -> None:
    await websocket.accept()
    channel = f"driver:{driver_id}:offers"
    listen_task = asyncio.create_task(_forward_pubsub(channel, websocket))
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        listen_task.cancel()
        await listen_task


@router.websocket("/ws/ride/{ride_id}")
async def ride_ws(websocket: WebSocket, ride_id: str) -> None:
    await websocket.accept()
    channel = ride_channel(ride_id)
    listen_task = asyncio.create_task(_forward_pubsub(channel, websocket))
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        listen_task.cancel()
        await listen_task


@router.websocket("/ws/admin/live")
async def admin_live_ws(websocket: WebSocket) -> None:
    await websocket.accept()
    r = await get_redis()
    pubsub = r.pubsub()
    await pubsub.subscribe("live:map", "live:rides")
    try:
        tick = 0
        while True:
            msg = await pubsub.get_message(ignore_subscribe_messages=True, timeout=1.0)
            if msg and msg.get("type") == "message":
                await websocket.send_text(msg["data"])
            tick += 1
            if tick % 15 == 0:
                await websocket.send_json({"type": "heartbeat"})
    except WebSocketDisconnect:
        pass
    finally:
        await pubsub.unsubscribe("live:map", "live:rides")
        await pubsub.close()
