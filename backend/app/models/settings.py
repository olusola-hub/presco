import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class PlatformSettings(Base):
    __tablename__ = "platform_settings"
    __table_args__ = (
        CheckConstraint("id = 1", name="singleton_row"),
        CheckConstraint("platform_fee_kobo >= 0", name="fee_non_negative"),
        CheckConstraint("dispute_window_hours >= 1", name="dispute_window_positive"),
        CheckConstraint("photo_retention_days >= 1", name="photo_retention_positive"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    platform_fee_kobo: Mapped[int] = mapped_column(Integer, nullable=False, default=15000)
    dispute_window_hours: Mapped[int] = mapped_column(Integer, nullable=False, default=24)
    photo_retention_days: Mapped[int] = mapped_column(Integer, nullable=False, default=30)
    support_contact_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    support_phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    support_whatsapp: Mapped[str | None] = mapped_column(String(32), nullable=True)
    terms_version: Mapped[str] = mapped_column(String(32), nullable=False, default="v0.1-placeholder")
    terms_body: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=(
            "[PLACEHOLDER — REPLACE BEFORE LAUNCH]\n\n"
            "Liability terms for PressPoint campus laundry orders will be inserted here "
            "by the campus operator before public release."
        ),
    )
    privacy_notice_body: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default=(
            "[PLACEHOLDER — REVIEW AGAINST NDPA 2023 BEFORE LAUNCH]\n\n"
            "PressPoint collects only the minimum personal data needed to track your laundry: "
            "name, phone number, hostel, optional email, and order item photos. "
            "Your phone number is shown only to the operator handling your order. "
            "Device location is requested only when you tap 'Show distance' and is never stored. "
            "Item photos are automatically deleted after the configured retention period."
        ),
    )
    updated_by_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )


class Hostel(Base):
    __tablename__ = "hostels"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(160), unique=True, nullable=False)
    code: Mapped[str] = mapped_column(String(24), unique=True, nullable=False)
    pickup_allowed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    agreed_pickup_point: Mapped[str | None] = mapped_column(String(255), nullable=True)
    active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
