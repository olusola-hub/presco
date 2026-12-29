"""Harden append-only TRUNCATE triggers, phone verification anti-squatting, and PIN lockout.

Revision ID: 20261229_0002
Revises: 20261229_0001
Create Date: 2026-12-29 02:22:00
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "20261229_0002"
down_revision: str | None = "20261229_0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # 1. Statement-level TRUNCATE triggers (row-level triggers do NOT block TRUNCATE).
    op.execute(
        """
        CREATE TRIGGER trg_order_events_no_truncate
        BEFORE TRUNCATE ON order_events
        FOR EACH STATEMENT EXECUTE FUNCTION presspoint_reject_mutation();
        """
    )
    op.execute(
        """
        CREATE TRIGGER trg_audit_logs_no_truncate
        BEFORE TRUNCATE ON audit_logs
        FOR EACH STATEMENT EXECUTE FUNCTION presspoint_reject_mutation();
        """
    )

    # 2. Phone verification & anti-squatting columns on users.
    op.add_column(
        "users",
        sa.Column("phone_verified_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "users",
        sa.Column("phone_verified_by_id", sa.Uuid(), nullable=True),
    )
    op.add_column(
        "users",
        sa.Column("phone_verified_method", sa.String(32), nullable=True),
    )
    op.add_column(
        "users",
        sa.Column("student_id_checked", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column(
        "users",
        sa.Column("unverified_expires_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_foreign_key(
        op.f("fk_users_phone_verified_by_id_users"),
        "users",
        "users",
        ["phone_verified_by_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_check_constraint(
        "phone_verified_method_valid",
        "users",
        "phone_verified_method IS NULL OR phone_verified_method IN ('call_check', 'whatsapp_check', 'admin_manual')",
    )

    # Replace global UNIQUE(phone) with partial unique index so unverified student claims
    # cannot permanently lock out the rightful phone owner.
    op.drop_index(op.f("ix_users_phone"), table_name="users")
    op.drop_constraint(op.f("uq_users_phone"), "users", type_="unique")
    op.create_index(op.f("ix_users_phone"), "users", ["phone"], unique=False)
    op.create_index(
        "uq_users_verified_or_staff_phone",
        "users",
        ["phone"],
        unique=True,
        postgresql_where=sa.text("role <> 'student' OR phone_verified_at IS NOT NULL"),
    )

    # 3. Confirmation PIN metadata & brute-force lockout columns (strictly separate from password_hash).
    op.add_column(
        "users",
        sa.Column("pin_set_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "users",
        sa.Column("pin_failed_attempts", sa.Integer(), nullable=False, server_default="0"),
    )
    op.add_column(
        "users",
        sa.Column("pin_locked_until", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_check_constraint(
        "pin_attempts_non_negative",
        "users",
        "pin_failed_attempts >= 0",
    )


def downgrade() -> None:
    op.drop_constraint(op.f("ck_users_pin_attempts_non_negative"), "users", type_="check")
    op.drop_column("users", "pin_locked_until")
    op.drop_column("users", "pin_failed_attempts")
    op.drop_column("users", "pin_set_at")

    op.drop_index("uq_users_verified_or_staff_phone", table_name="users")
    op.drop_index(op.f("ix_users_phone"), table_name="users")
    op.create_unique_constraint(op.f("uq_users_phone"), "users", ["phone"])
    op.create_index(op.f("ix_users_phone"), "users", ["phone"], unique=True)

    op.drop_constraint(op.f("ck_users_phone_verified_method_valid"), "users", type_="check")
    op.drop_constraint(op.f("fk_users_phone_verified_by_id_users"), "users", type_="foreignkey")
    op.drop_column("users", "unverified_expires_at")
    op.drop_column("users", "student_id_checked")
    op.drop_column("users", "phone_verified_method")
    op.drop_column("users", "phone_verified_by_id")
    op.drop_column("users", "phone_verified_at")

    op.execute("DROP TRIGGER IF EXISTS trg_audit_logs_no_truncate ON audit_logs;")
    op.execute("DROP TRIGGER IF EXISTS trg_order_events_no_truncate ON order_events;")
