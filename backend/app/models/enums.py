import enum


class UserRole(str, enum.Enum):
    client = "client"
    driver = "driver"
    partner = "partner"
    franchise = "franchise"
    admin = "admin"


class AccountStatus(str, enum.Enum):
    active = "active"
    suspended = "suspended"
    banned = "banned"


class DriverStatus(str, enum.Enum):
    pending = "pending"
    pending_review = "pending_review"
    active = "active"
    suspended = "suspended"
    rejected = "rejected"


class PartnerStatus(str, enum.Enum):
    pending = "pending"
    active = "active"
    suspended = "suspended"


class PartnerType(str, enum.Enum):
    entreprise = "entreprise"
    individuel = "individuel"
    gerant_flotte = "gerant_flotte"


class VehicleStatus(str, enum.Enum):
    disponible = "disponible"
    assigne = "assigne"
    maintenance = "maintenance"
    hors_service = "hors_service"


class VehicleCategory(str, enum.Enum):
    eco = "eco"
    berline = "berline"
    suv = "suv"
    premium = "premium"
    van = "van"


class ServiceType(str, enum.Enum):
    taxi = "taxi"
    vtc = "vtc"
    livraison = "livraison"
    location = "location"
    fret = "fret"


class RideStatus(str, enum.Enum):
    created = "created"
    matching = "matching"
    driver_found = "driver_found"
    arrived = "arrived"
    in_progress = "in_progress"
    completed = "completed"
    cancelled = "cancelled"
    returned = "returned"


class PaymentMethod(str, enum.Enum):
    especes = "especes"
    wallet = "wallet"
    om = "om"
    mtn = "mtn"
    wave = "wave"
    carte = "carte"
    facture = "facture"


class KycDocType(str, enum.Enum):
    permis = "permis"
    cni = "cni"
    passeport = "passeport"
    carte_grise = "carte_grise"
    assurance = "assurance"
    vtc_card = "vtc_card"
    casier = "casier"


class KycDocStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class WalletTxType(str, enum.Enum):
    credit = "credit"
    debit = "debit"
