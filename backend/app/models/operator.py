import enum
import uuid
from datetime import date, datetime, time

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Enum,
    Float,
    ForeignKey,
    Integer,
    String,
    Time,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class OperatorStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    SUSPENDED = "suspended"


class ServiceType(str, enum.Enum):
    STANDARD = "standard"
    EXPRESS = "express"


class SlotFulfilmentType(str, enum.Enum):
    DROPOFF = "dropoff"
    PICKUP = "pickup"
    BOTH = "both"


class OperatorProfile(Base):
    __tablename__ = "operator_profiles"
    __table_args__ = (CheckConstraint("daily_order_limit >= 1", name="daily_limit_positive"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="RESTRICT"), unique=True, nullable=False
    )
    business_name: Mapped[str] = mapped_column(String(180), nullable=False)
    contact_person: Mapped[str] = mapped_column(String(160), nullable=False)
    phone: Mapped[str] = mapped_column(String(32), nullable=False)
    whatsapp_phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    status: Mapped[OperatorStatus] = mapped_column(
        Enum(OperatorStatus, name="operator_status", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
        default=OperatorStatus.PENDING,
        index=True,
    )
    hours_json: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    landmark: Mapped[str] = mapped_column(String(255), nullable=False)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    daily_order_limit: Mapped[int] = mapped_column(Integer, nullable=False, default=20)
    express_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )


class OperatorClosedDate(Base):
    __tablename__ = "operator_closed_dates"
    __table_args__ = (UniqueConstraint("operator_id", "closed_date", name="operator_closed_date"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    operator_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("operator_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    closed_date: Mapped[date] = mapped_column(Date, nullable=False)
    reason: Mapped[str | None] = mapped_column(String(255), nullable=True)


class ServicePrice(Base):
    __tablename__ = "service_prices"
    __table_args__ = (
        CheckConstraint("unit_price_kobo >= 0", name="price_non_negative"),
        UniqueConstraint("operator_id", "service_type", "item_type", name="operator_service_item"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    operator_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("operator_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    service_type: Mapped[ServiceType] = mapped_column(
        Enum(ServiceType, name="service_type", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
    )
    item_type: Mapped[str] = mapped_column(String(64), nullable=False)
    label: Mapped[str] = mapped_column(String(120), nullable=False)
    unit_price_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class TimeSlot(Base):
    __tablename__ = "time_slots"
    __table_args__ = (
        CheckConstraint("capacity >= 1", name="capacity_positive"),
        CheckConstraint("booked_count >= 0", name="booked_non_negative"),
        CheckConstraint("booked_count <= capacity", name="no_overbooking"),
        UniqueConstraint(
            "operator_id",
            "slot_date",
            "start_time",
            "end_time",
            "fulfilment_type",
            name="operator_slot_unique",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    operator_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("operator_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    slot_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    start_time: Mapped[time] = mapped_column(Time, nullable=False)
    end_time: Mapped[time] = mapped_column(Time, nullable=False)
    fulfilment_type: Mapped[SlotFulfilmentType] = mapped_column(
        Enum(
            SlotFulfilmentType,
            name="slot_fulfilment_type",
            values_callable=lambda e: [m.value for m in e],
        ),
        nullable=False,
        default=SlotFulfilmentType.BOTH,
    )
    capacity: Mapped[int] = mapped_column(Integer, nullable=False)
    booked_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_closed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
