import enum
import uuid
from datetime import datetime

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base
from app.models.operator import ServiceType


class FulfilmentType(str, enum.Enum):
    DROPOFF = "dropoff"
    PICKUP = "pickup"


class OrderStatus(str, enum.Enum):
    BOOKED = "booked"
    RECEIVED = "received"
    COUNT_CONFIRMED = "count_confirmed"
    WASHING = "washing"
    READY = "ready"
    COLLECTED = "collected"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    DISPUTED = "disputed"


class OrderPaymentStatus(str, enum.Enum):
    UNPAID = "unpaid"
    PENDING_CONFIRMATION = "pending_confirmation"
    PAID = "paid"


class PaymentMethod(str, enum.Enum):
    CASH = "cash"
    BANK_TRANSFER = "bank_transfer"


class PaymentRecordStatus(str, enum.Enum):
    PENDING_CONFIRMATION = "pending_confirmation"
    CONFIRMED = "confirmed"
    REJECTED = "rejected"


class CountConfirmedMethod(str, enum.Enum):
    STUDENT_APP = "student_app"
    OPERATOR_PIN = "operator_pin"


_ORDER_STATUS_ENUM = Enum(
    OrderStatus,
    name="order_status",
    values_callable=lambda e: [m.value for m in e],
)


class Order(Base):
    __tablename__ = "orders"
    __table_args__ = (
        CheckConstraint("subtotal_kobo >= 0", name="subtotal_non_negative"),
        CheckConstraint("platform_fee_kobo >= 0", name="platform_fee_non_negative"),
        CheckConstraint("total_kobo >= 0", name="total_non_negative"),
        CheckConstraint("release_code_attempts >= 0", name="release_attempts_non_negative"),
        Index("ix_orders_student_created", "student_id", "created_at"),
        Index("ix_orders_operator_status_due", "operator_id", "status", "due_at"),
        Index("ix_orders_status_auto_complete", "status", "auto_complete_after"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    ticket_number: Mapped[str] = mapped_column(String(32), unique=True, nullable=False, index=True)
    student_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    operator_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("operator_profiles.id", ondelete="RESTRICT"), nullable=False
    )
    slot_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("time_slots.id", ondelete="RESTRICT"), nullable=True
    )
    hostel_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("hostels.id", ondelete="RESTRICT"), nullable=False
    )
    service_type: Mapped[ServiceType] = mapped_column(
        Enum(ServiceType, name="service_type", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
    )
    fulfilment_type: Mapped[FulfilmentType] = mapped_column(
        Enum(FulfilmentType, name="fulfilment_type", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
    )
    pickup_point_note: Mapped[str | None] = mapped_column(String(255), nullable=True)

    status: Mapped[OrderStatus] = mapped_column(
        _ORDER_STATUS_ENUM, nullable=False, default=OrderStatus.BOOKED
    )
    previous_status: Mapped[OrderStatus | None] = mapped_column(_ORDER_STATUS_ENUM, nullable=True)
    bag_tag_code: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True)
    due_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    subtotal_kobo: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    platform_fee_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    total_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    payment_status: Mapped[OrderPaymentStatus] = mapped_column(
        Enum(
            OrderPaymentStatus,
            name="order_payment_status",
            values_callable=lambda e: [m.value for m in e],
        ),
        nullable=False,
        default=OrderPaymentStatus.UNPAID,
    )

    count_confirmed_method: Mapped[CountConfirmedMethod | None] = mapped_column(
        Enum(
            CountConfirmedMethod,
            name="count_confirmed_method",
            values_callable=lambda e: [m.value for m in e],
        ),
        nullable=True,
    )
    count_confirmed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    release_code_ciphertext: Mapped[str | None] = mapped_column(Text, nullable=True)
    release_code_hash: Mapped[str | None] = mapped_column(Text, nullable=True)
    release_code_used_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    release_code_attempts: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    collected_item_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    collected_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    auto_complete_after: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    terms_version_accepted: Mapped[str] = mapped_column(String(32), nullable=False)
    idempotency_key: Mapped[str | None] = mapped_column(String(128), unique=True, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )


class OrderItem(Base):
    __tablename__ = "order_items"
    __table_args__ = (
        CheckConstraint("quantity >= 1", name="quantity_positive"),
        CheckConstraint("unit_price_kobo >= 0", name="unit_price_non_negative"),
        CheckConstraint("line_total_kobo >= 0", name="line_total_non_negative"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    order_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True
    )
    item_type: Mapped[str] = mapped_column(String(64), nullable=False)
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    colour: Mapped[str] = mapped_column(String(64), nullable=False)
    existing_damage: Mapped[str | None] = mapped_column(Text, nullable=True)
    unit_price_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    line_total_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    is_valuable: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    item_tag_code: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    supersedes_item_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("order_items.id", ondelete="RESTRICT"), nullable=True
    )
    created_by_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class OrderPhoto(Base):
    __tablename__ = "order_photos"
    __table_args__ = (CheckConstraint("size_bytes >= 0", name="size_non_negative"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    order_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True
    )
    order_item_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("order_items.id", ondelete="SET NULL"), nullable=True
    )
    storage_key: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    mime_type: Mapped[str] = mapped_column(String(64), nullable=False)
    size_bytes: Mapped[int] = mapped_column(Integer, nullable=False)
    sha256: Mapped[str] = mapped_column(String(64), nullable=False)
    uploaded_by_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class OrderEvent(Base):
    """Append-only event log. Enforced by PostgreSQL trigger rejecting UPDATE and DELETE."""

    __tablename__ = "order_events"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    order_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("orders.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    actor_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    actor_role: Mapped[str] = mapped_column(String(24), nullable=False)
    event_type: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    from_status: Mapped[str | None] = mapped_column(String(32), nullable=True)
    to_status: Mapped[str | None] = mapped_column(String(32), nullable=True)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    payload_json: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), index=True
    )


class PaymentRecord(Base):
    __tablename__ = "payment_records"
    __table_args__ = (CheckConstraint("amount_kobo > 0", name="amount_positive"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    order_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("orders.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    method: Mapped[PaymentMethod] = mapped_column(
        Enum(PaymentMethod, name="payment_method", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
    )
    amount_kobo: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[PaymentRecordStatus] = mapped_column(
        Enum(
            PaymentRecordStatus,
            name="payment_record_status",
            values_callable=lambda e: [m.value for m in e],
        ),
        nullable=False,
        default=PaymentRecordStatus.PENDING_CONFIRMATION,
    )
    reference: Mapped[str | None] = mapped_column(String(128), nullable=True)
    recorded_by_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    confirmed_by_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="RESTRICT"), nullable=True
    )
    confirmed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
