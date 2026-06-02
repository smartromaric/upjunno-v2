from pydantic import BaseModel


class LiveKpis(BaseModel):
    drivers_online: int
    active_rides: int
    pending_matching: int
    gmv_today_fcfa: int


class LiveDriver(BaseModel):
    id: str
    name: str
    lat: float
    lng: float
    status: str
    partner: str | None = None
    priority: int = 0


class LiveRide(BaseModel):
    id: str
    status: str
    pickup_lat: float
    pickup_lng: float
    client_name: str
    tier: str


class LiveMapResponse(BaseModel):
    kpis: LiveKpis
    drivers: list[LiveDriver]
    rides: list[LiveRide]
