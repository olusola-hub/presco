"""Initial PressPoint schema with append-only event and audit triggers.

Revision ID: 20261229_0001
Revises:
Create Date: 2026-12-29 01:25:00
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "20261229_0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Create PostgreSQL enum types
    user_role = sa.Enum("student", "operator", "admin", name="user_role")
    invite_role = sa.Enum("operator", "admin", name="invite_role")
    operator_status = sa.Enum("pending", "approved", "suspended", name="operator_status")
    service_type = sa.Enum("standard", "express", name="service_type")
    slot_fulfilment_type = sa.Enum("dropoff", "pickup", "both", name="slot_fulfilment_type")
    fulfilment_type = sa.Enum("dropoff", "pickup", name="fulfilment_type")
    order_status = sa.Enum(
        "booked",
        "received",
        "count_confirmed",
        "washing",
        "ready",
        "collected",
        "completed",
        "cancelled",
        "disputed",
        name="order_status",
    )
    order_payment_status = sa.Enum(
        "unpaid", "pending_confirmation", "paid", name="order_payment_status"
    )
    count_confirmed_method = sa.Enum(
        "student_app", "operator_pin", name="count_confirmed_method"
    )
    payment_method = sa.Enum("cash", "bank_transfer", name="payment_method")
    payment_record_status = sa.Enum(
        "pending_confirmation", "confirmed", "rejected", name="payment_record_status"
    )
    dispute_status = sa.Enum(
        "open", "under_review", "resolved", "rejected", name="dispute_status"
    )
    notification_channel = sa.Enum("in_app", name="notification_channel")

    op.create_table(
        "hostels",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("name", sa.String(160), nullable=False),
        sa.Column("code", sa.String(24), nullable=False),
        sa.Column("pickup_allowed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("agreed_pickup_point", sa.String(255), nullable=True),
        sa.Column("active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_hostels")),
        sa.UniqueConstraint("name", name=op.f("uq_hostels_name")),
        sa.UniqueConstraint("code", name=op.f("uq_hostels_code")),
    )

    op.create_table(
        "users",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("role", user_role, nullable=False),
        sa.Column("full_name", sa.String(160), nullable=False),
        sa.Column("phone", sa.String(32), nullable=False),
        sa.Column("email", sa.String(255), nullable=True),
        sa.Column("password_hash", sa.Text(), nullable=False),
        sa.Column("confirmation_pin_hash", sa.Text(), nullable=True),
        sa.Column("hostel_id", sa.Uuid(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("terms_accepted_version", sa.String(32), nullable=True),
        sa.Column("terms_accepted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(["hostel_id"], ["hostels.id"], ondelete="SET NULL", name=op.f("fk_users_hostel_id_hostels")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_users")),
        sa.UniqueConstraint("phone", name=op.f("uq_users_phone")),
        sa.UniqueConstraint("email", name=op.f("uq_users_email")),
    )
    op.create_index(op.f("ix_users_phone"), "users", ["phone"], unique=True)

    op.create_table(
        "platform_settings",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("platform_fee_kobo", sa.Integer(), nullable=False, server_default="15000"),
        sa.Column("dispute_window_hours", sa.Integer(), nullable=False, server_default="24"),
        sa.Column("photo_retention_days", sa.Integer(), nullable=False, server_default="30"),
        sa.Column("support_contact_name", sa.String(120), nullable=True),
        sa.Column("support_phone", sa.String(32), nullable=True),
        sa.Column("support_whatsapp", sa.String(32), nullable=True),
        sa.Column("terms_version", sa.String(32), nullable=False, server_default="v0.1-placeholder"),
        sa.Column("terms_body", sa.Text(), nullable=False),
        sa.Column("privacy_notice_body", sa.Text(), nullable=False),
        sa.Column("updated_by_id", sa.Uuid(), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("id = 1", name=op.f("ck_platform_settings_singleton_row")),
        sa.CheckConstraint("platform_fee_kobo >= 0", name=op.f("ck_platform_settings_fee_non_negative")),
        sa.CheckConstraint("dispute_window_hours >= 1", name=op.f("ck_platform_settings_dispute_window_positive")),
        sa.CheckConstraint("photo_retention_days >= 1", name=op.f("ck_platform_settings_photo_retention_positive")),
        sa.ForeignKeyConstraint(["updated_by_id"], ["users.id"], ondelete="SET NULL", name=op.f("fk_platform_settings_updated_by_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_platform_settings")),
    )

    op.create_table(
        "sessions",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("token_hash", sa.String(128), nullable=False),
        sa.Column("csrf_token", sa.String(128), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("ip_address", sa.String(64), nullable=True),
        sa.Column("user_agent", sa.String(512), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE", name=op.f("fk_sessions_user_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_sessions")),
        sa.UniqueConstraint("token_hash", name=op.f("uq_sessions_token_hash")),
    )
    op.create_index(op.f("ix_sessions_user_id"), "sessions", ["user_id"])
    op.create_index(op.f("ix_sessions_token_hash"), "sessions", ["token_hash"], unique=True)
    op.create_index(op.f("ix_sessions_expires_at"), "sessions", ["expires_at"])

    op.create_table(
        "invite_tokens",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("role", invite_role, nullable=False),
        sa.Column("invited_contact", sa.String(255), nullable=False),
        sa.Column("token_hash", sa.String(128), nullable=False),
        sa.Column("created_by_id", sa.Uuid(), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("used_by_id", sa.Uuid(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(["created_by_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_invite_tokens_created_by_id_users")),
        sa.ForeignKeyConstraint(["used_by_id"], ["users.id"], ondelete="SET NULL", name=op.f("fk_invite_tokens_used_by_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_invite_tokens")),
        sa.UniqueConstraint("token_hash", name=op.f("uq_invite_tokens_token_hash")),
    )
    op.create_index(op.f("ix_invite_tokens_token_hash"), "invite_tokens", ["token_hash"], unique=True)

    op.create_table(
        "password_reset_codes",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("issued_by_id", sa.Uuid(), nullable=False),
        sa.Column("code_hash", sa.Text(), nullable=False),
        sa.Column("attempts", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("attempts >= 0", name=op.f("ck_password_reset_codes_attempts_non_negative")),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE", name=op.f("fk_password_reset_codes_user_id_users")),
        sa.ForeignKeyConstraint(["issued_by_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_password_reset_codes_issued_by_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_password_reset_codes")),
    )
    op.create_index(op.f("ix_password_reset_codes_user_id"), "password_reset_codes", ["user_id"])

    op.create_table(
        "auth_rate_limits",
        sa.Column("key", sa.String(255), nullable=False),
        sa.Column("window_start", sa.DateTime(timezone=True), nullable=False),
        sa.Column("attempts", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("blocked_until", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint("attempts >= 0", name=op.f("ck_auth_rate_limits_attempts_non_negative")),
        sa.PrimaryKeyConstraint("key", name=op.f("pk_auth_rate_limits")),
    )

    op.create_table(
        "operator_profiles",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("business_name", sa.String(180), nullable=False),
        sa.Column("contact_person", sa.String(160), nullable=False),
        sa.Column("phone", sa.String(32), nullable=False),
        sa.Column("whatsapp_phone", sa.String(32), nullable=True),
        sa.Column("status", operator_status, nullable=False, server_default="pending"),
        sa.Column("hours_json", sa.JSON(), nullable=False),
        sa.Column("landmark", sa.String(255), nullable=False),
        sa.Column("latitude", sa.Float(), nullable=True),
        sa.Column("longitude", sa.Float(), nullable=True),
        sa.Column("daily_order_limit", sa.Integer(), nullable=False, server_default="20"),
        sa.Column("express_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("daily_order_limit >= 1", name=op.f("ck_operator_profiles_daily_limit_positive")),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_operator_profiles_user_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_operator_profiles")),
        sa.UniqueConstraint("user_id", name=op.f("uq_operator_profiles_user_id")),
    )
    op.create_index(op.f("ix_operator_profiles_status"), "operator_profiles", ["status"])

    op.create_table(
        "operator_closed_dates",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("operator_id", sa.Uuid(), nullable=False),
        sa.Column("closed_date", sa.Date(), nullable=False),
        sa.Column("reason", sa.String(255), nullable=True),
        sa.ForeignKeyConstraint(["operator_id"], ["operator_profiles.id"], ondelete="CASCADE", name=op.f("fk_operator_closed_dates_operator_id_operator_profiles")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_operator_closed_dates")),
        sa.UniqueConstraint("operator_id", "closed_date", name="operator_closed_date"),
    )
    op.create_index(op.f("ix_operator_closed_dates_operator_id"), "operator_closed_dates", ["operator_id"])

    op.create_table(
        "service_prices",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("operator_id", sa.Uuid(), nullable=False),
        sa.Column("service_type", service_type, nullable=False),
        sa.Column("item_type", sa.String(64), nullable=False),
        sa.Column("label", sa.String(120), nullable=False),
        sa.Column("unit_price_kobo", sa.Integer(), nullable=False),
        sa.Column("active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.CheckConstraint("unit_price_kobo >= 0", name=op.f("ck_service_prices_price_non_negative")),
        sa.ForeignKeyConstraint(["operator_id"], ["operator_profiles.id"], ondelete="CASCADE", name=op.f("fk_service_prices_operator_id_operator_profiles")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_service_prices")),
        sa.UniqueConstraint("operator_id", "service_type", "item_type", name="operator_service_item"),
    )
    op.create_index(op.f("ix_service_prices_operator_id"), "service_prices", ["operator_id"])

    op.create_table(
        "time_slots",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("operator_id", sa.Uuid(), nullable=False),
        sa.Column("slot_date", sa.Date(), nullable=False),
        sa.Column("start_time", sa.Time(), nullable=False),
        sa.Column("end_time", sa.Time(), nullable=False),
        sa.Column("fulfilment_type", slot_fulfilment_type, nullable=False, server_default="both"),
        sa.Column("capacity", sa.Integer(), nullable=False),
        sa.Column("booked_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("is_closed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.CheckConstraint("capacity >= 1", name=op.f("ck_time_slots_capacity_positive")),
        sa.CheckConstraint("booked_count >= 0", name=op.f("ck_time_slots_booked_non_negative")),
        sa.CheckConstraint("booked_count <= capacity", name=op.f("ck_time_slots_no_overbooking")),
        sa.ForeignKeyConstraint(["operator_id"], ["operator_profiles.id"], ondelete="CASCADE", name=op.f("fk_time_slots_operator_id_operator_profiles")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_time_slots")),
        sa.UniqueConstraint("operator_id", "slot_date", "start_time", "end_time", "fulfilment_type", name="operator_slot_unique"),
    )
    op.create_index(op.f("ix_time_slots_operator_id"), "time_slots", ["operator_id"])
    op.create_index(op.f("ix_time_slots_slot_date"), "time_slots", ["slot_date"])

    op.create_table(
        "orders",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("ticket_number", sa.String(32), nullable=False),
        sa.Column("student_id", sa.Uuid(), nullable=False),
        sa.Column("operator_id", sa.Uuid(), nullable=False),
        sa.Column("slot_id", sa.Uuid(), nullable=True),
        sa.Column("hostel_id", sa.Uuid(), nullable=False),
        sa.Column("service_type", service_type, nullable=False),
        sa.Column("fulfilment_type", fulfilment_type, nullable=False),
        sa.Column("pickup_point_note", sa.String(255), nullable=True),
        sa.Column("status", order_status, nullable=False, server_default="booked"),
        sa.Column("previous_status", order_status, nullable=True),
        sa.Column("bag_tag_code", sa.String(64), nullable=True),
        sa.Column("due_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("subtotal_kobo", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("platform_fee_kobo", sa.Integer(), nullable=False),
        sa.Column("total_kobo", sa.Integer(), nullable=False),
        sa.Column("payment_status", order_payment_status, nullable=False, server_default="unpaid"),
        sa.Column("count_confirmed_method", count_confirmed_method, nullable=True),
        sa.Column("count_confirmed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("release_code_ciphertext", sa.Text(), nullable=True),
        sa.Column("release_code_hash", sa.Text(), nullable=True),
        sa.Column("release_code_used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("release_code_attempts", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("collected_item_count", sa.Integer(), nullable=True),
        sa.Column("collected_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("auto_complete_after", sa.DateTime(timezone=True), nullable=True),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("terms_version_accepted", sa.String(32), nullable=False),
        sa.Column("idempotency_key", sa.String(128), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("subtotal_kobo >= 0", name=op.f("ck_orders_subtotal_non_negative")),
        sa.CheckConstraint("platform_fee_kobo >= 0", name=op.f("ck_orders_platform_fee_non_negative")),
        sa.CheckConstraint("total_kobo >= 0", name=op.f("ck_orders_total_non_negative")),
        sa.CheckConstraint("release_code_attempts >= 0", name=op.f("ck_orders_release_attempts_non_negative")),
        sa.ForeignKeyConstraint(["student_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_orders_student_id_users")),
        sa.ForeignKeyConstraint(["operator_id"], ["operator_profiles.id"], ondelete="RESTRICT", name=op.f("fk_orders_operator_id_operator_profiles")),
        sa.ForeignKeyConstraint(["slot_id"], ["time_slots.id"], ondelete="RESTRICT", name=op.f("fk_orders_slot_id_time_slots")),
        sa.ForeignKeyConstraint(["hostel_id"], ["hostels.id"], ondelete="RESTRICT", name=op.f("fk_orders_hostel_id_hostels")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_orders")),
        sa.UniqueConstraint("ticket_number", name=op.f("uq_orders_ticket_number")),
        sa.UniqueConstraint("bag_tag_code", name=op.f("uq_orders_bag_tag_code")),
        sa.UniqueConstraint("idempotency_key", name=op.f("uq_orders_idempotency_key")),
    )
    op.create_index(op.f("ix_orders_ticket_number"), "orders", ["ticket_number"], unique=True)
    op.create_index("ix_orders_student_created", "orders", ["student_id", "created_at"])
    op.create_index("ix_orders_operator_status_due", "orders", ["operator_id", "status", "due_at"])
    op.create_index("ix_orders_status_auto_complete", "orders", ["status", "auto_complete_after"])

    op.create_table(
        "order_items",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("order_id", sa.Uuid(), nullable=False),
        sa.Column("item_type", sa.String(64), nullable=False),
        sa.Column("description", sa.String(255), nullable=True),
        sa.Column("quantity", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("colour", sa.String(64), nullable=False),
        sa.Column("existing_damage", sa.Text(), nullable=True),
        sa.Column("unit_price_kobo", sa.Integer(), nullable=False),
        sa.Column("line_total_kobo", sa.Integer(), nullable=False),
        sa.Column("is_valuable", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("item_tag_code", sa.String(64), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("supersedes_item_id", sa.Uuid(), nullable=True),
        sa.Column("created_by_id", sa.Uuid(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("quantity >= 1", name=op.f("ck_order_items_quantity_positive")),
        sa.CheckConstraint("unit_price_kobo >= 0", name=op.f("ck_order_items_unit_price_non_negative")),
        sa.CheckConstraint("line_total_kobo >= 0", name=op.f("ck_order_items_line_total_non_negative")),
        sa.ForeignKeyConstraint(["order_id"], ["orders.id"], ondelete="CASCADE", name=op.f("fk_order_items_order_id_orders")),
        sa.ForeignKeyConstraint(["supersedes_item_id"], ["order_items.id"], ondelete="RESTRICT", name=op.f("fk_order_items_supersedes_item_id_order_items")),
        sa.ForeignKeyConstraint(["created_by_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_order_items_created_by_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_order_items")),
        sa.UniqueConstraint("item_tag_code", name=op.f("uq_order_items_item_tag_code")),
    )
    op.create_index(op.f("ix_order_items_order_id"), "order_items", ["order_id"])

    op.create_table(
        "order_photos",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("order_id", sa.Uuid(), nullable=False),
        sa.Column("order_item_id", sa.Uuid(), nullable=True),
        sa.Column("storage_key", sa.String(255), nullable=False),
        sa.Column("mime_type", sa.String(64), nullable=False),
        sa.Column("size_bytes", sa.Integer(), nullable=False),
        sa.Column("sha256", sa.String(64), nullable=False),
        sa.Column("uploaded_by_id", sa.Uuid(), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("size_bytes >= 0", name=op.f("ck_order_photos_size_non_negative")),
        sa.ForeignKeyConstraint(["order_id"], ["orders.id"], ondelete="CASCADE", name=op.f("fk_order_photos_order_id_orders")),
        sa.ForeignKeyConstraint(["order_item_id"], ["order_items.id"], ondelete="SET NULL", name=op.f("fk_order_photos_order_item_id_order_items")),
        sa.ForeignKeyConstraint(["uploaded_by_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_order_photos_uploaded_by_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_order_photos")),
        sa.UniqueConstraint("storage_key", name=op.f("uq_order_photos_storage_key")),
    )
    op.create_index(op.f("ix_order_photos_order_id"), "order_photos", ["order_id"])
    op.create_index(op.f("ix_order_photos_expires_at"), "order_photos", ["expires_at"])

    op.create_table(
        "order_events",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("order_id", sa.Uuid(), nullable=False),
        sa.Column("actor_id", sa.Uuid(), nullable=True),
        sa.Column("actor_role", sa.String(24), nullable=False),
        sa.Column("event_type", sa.String(64), nullable=False),
        sa.Column("from_status", sa.String(32), nullable=True),
        sa.Column("to_status", sa.String(32), nullable=True),
        sa.Column("summary", sa.Text(), nullable=False),
        sa.Column("payload_json", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(["order_id"], ["orders.id"], ondelete="RESTRICT", name=op.f("fk_order_events_order_id_orders")),
        sa.ForeignKeyConstraint(["actor_id"], ["users.id"], ondelete="SET NULL", name=op.f("fk_order_events_actor_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_order_events")),
    )
    op.create_index(op.f("ix_order_events_order_id"), "order_events", ["order_id"])
    op.create_index(op.f("ix_order_events_event_type"), "order_events", ["event_type"])
    op.create_index(op.f("ix_order_events_created_at"), "order_events", ["created_at"])

    op.create_table(
        "payment_records",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("order_id", sa.Uuid(), nullable=False),
        sa.Column("method", payment_method, nullable=False),
        sa.Column("amount_kobo", sa.Integer(), nullable=False),
        sa.Column("status", payment_record_status, nullable=False, server_default="pending_confirmation"),
        sa.Column("reference", sa.String(128), nullable=True),
        sa.Column("recorded_by_id", sa.Uuid(), nullable=False),
        sa.Column("confirmed_by_id", sa.Uuid(), nullable=True),
        sa.Column("confirmed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("amount_kobo > 0", name=op.f("ck_payment_records_amount_positive")),
        sa.ForeignKeyConstraint(["order_id"], ["orders.id"], ondelete="RESTRICT", name=op.f("fk_payment_records_order_id_orders")),
        sa.ForeignKeyConstraint(["recorded_by_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_payment_records_recorded_by_id_users")),
        sa.ForeignKeyConstraint(["confirmed_by_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_payment_records_confirmed_by_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_payment_records")),
    )
    op.create_index(op.f("ix_payment_records_order_id"), "payment_records", ["order_id"])

    op.create_table(
        "disputes",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("order_id", sa.Uuid(), nullable=False),
        sa.Column("opened_by_id", sa.Uuid(), nullable=False),
        sa.Column("category", sa.String(48), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("status", dispute_status, nullable=False, server_default="open"),
        sa.Column("resolution_note", sa.Text(), nullable=True),
        sa.Column("resolved_by_id", sa.Uuid(), nullable=True),
        sa.Column("resolved_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(["order_id"], ["orders.id"], ondelete="RESTRICT", name=op.f("fk_disputes_order_id_orders")),
        sa.ForeignKeyConstraint(["opened_by_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_disputes_opened_by_id_users")),
        sa.ForeignKeyConstraint(["resolved_by_id"], ["users.id"], ondelete="RESTRICT", name=op.f("fk_disputes_resolved_by_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_disputes")),
    )
    op.create_index(op.f("ix_disputes_order_id"), "disputes", ["order_id"])
    op.create_index(op.f("ix_disputes_status"), "disputes", ["status"])

    op.create_table(
        "notifications",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("order_id", sa.Uuid(), nullable=True),
        sa.Column("channel", notification_channel, nullable=False, server_default="in_app"),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("read_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE", name=op.f("fk_notifications_user_id_users")),
        sa.ForeignKeyConstraint(["order_id"], ["orders.id"], ondelete="CASCADE", name=op.f("fk_notifications_order_id_orders")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_notifications")),
    )
    op.create_index(op.f("ix_notifications_user_id"), "notifications", ["user_id"])
    op.create_index(op.f("ix_notifications_created_at"), "notifications", ["created_at"])

    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("actor_id", sa.Uuid(), nullable=True),
        sa.Column("actor_role", sa.String(24), nullable=False),
        sa.Column("action", sa.String(96), nullable=False),
        sa.Column("entity_type", sa.String(64), nullable=False),
        sa.Column("entity_id", sa.String(128), nullable=True),
        sa.Column("metadata_json", sa.JSON(), nullable=False),
        sa.Column("ip_address", sa.String(64), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(["actor_id"], ["users.id"], ondelete="SET NULL", name=op.f("fk_audit_logs_actor_id_users")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_audit_logs")),
    )
    op.create_index(op.f("ix_audit_logs_action"), "audit_logs", ["action"])
    op.create_index(op.f("ix_audit_logs_created_at"), "audit_logs", ["created_at"])

    op.create_table(
        "idempotency_keys",
        sa.Column("key", sa.String(128), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("endpoint", sa.String(180), nullable=False),
        sa.Column("request_hash", sa.String(64), nullable=False),
        sa.Column("response_status", sa.Integer(), nullable=False),
        sa.Column("response_body_json", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE", name=op.f("fk_idempotency_keys_user_id_users")),
        sa.PrimaryKeyConstraint("key", name=op.f("pk_idempotency_keys")),
    )
    op.create_index(op.f("ix_idempotency_keys_user_id"), "idempotency_keys", ["user_id"])
    op.create_index(op.f("ix_idempotency_keys_expires_at"), "idempotency_keys", ["expires_at"])

    # Enforce append-only semantics on order_events and audit_logs at the DB layer.
    op.execute(
        """
        CREATE OR REPLACE FUNCTION presspoint_reject_mutation()
        RETURNS TRIGGER AS $$
        BEGIN
            RAISE EXCEPTION 'Table % is append-only; % is not allowed', TG_TABLE_NAME, TG_OP;
        END;
        $$ LANGUAGE plpgsql;
        """
    )
    op.execute(
        """
        CREATE TRIGGER trg_order_events_append_only
        BEFORE UPDATE OR DELETE ON order_events
        FOR EACH ROW EXECUTE FUNCTION presspoint_reject_mutation();
        """
    )
    op.execute(
        """
        CREATE TRIGGER trg_audit_logs_append_only
        BEFORE UPDATE OR DELETE ON audit_logs
        FOR EACH ROW EXECUTE FUNCTION presspoint_reject_mutation();
        """
    )


def downgrade() -> None:
    op.execute("DROP TRIGGER IF EXISTS trg_audit_logs_append_only ON audit_logs;")
    op.execute("DROP TRIGGER IF EXISTS trg_order_events_append_only ON order_events;")
    op.execute("DROP FUNCTION IF EXISTS presspoint_reject_mutation();")

    op.drop_table("idempotency_keys")
    op.drop_table("audit_logs")
    op.drop_table("notifications")
    op.drop_table("disputes")
    op.drop_table("payment_records")
    op.drop_table("order_events")
    op.drop_table("order_photos")
    op.drop_table("order_items")
    op.drop_table("orders")
    op.drop_table("time_slots")
    op.drop_table("service_prices")
    op.drop_table("operator_closed_dates")
    op.drop_table("operator_profiles")
    op.drop_table("auth_rate_limits")
    op.drop_table("password_reset_codes")
    op.drop_table("invite_tokens")
    op.drop_table("sessions")
    op.drop_table("platform_settings")
    op.drop_table("users")
    op.drop_table("hostels")

    for enum_name in (
        "notification_channel",
        "dispute_status",
        "payment_record_status",
        "payment_method",
        "count_confirmed_method",
        "order_payment_status",
        "order_status",
        "fulfilment_type",
        "slot_fulfilment_type",
        "service_type",
        "operator_status",
        "invite_role",
        "user_role",
    ):
        op.execute(f"DROP TYPE IF EXISTS {enum_name};")
