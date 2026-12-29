"""PostgreSQL 16 integration tests proving append-only enforcement for non-owner app role.

Runs when PRESSPOINT_TEST_APP_DB_URL (and optionally PRESSPOINT_TEST_OWNER_DB_URL) are set.
Tests verify that as the runtime app user (which does NOT own the tables):
- INSERT into order_events and audit_logs succeeds.
- UPDATE, DELETE, and TRUNCATE on order_events and audit_logs ALL fail.
- Current app user does NOT own order_events, audit_logs, or alembic_version.
"""

import os
import uuid
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.exc import DBAPIError, ProgrammingError

APP_DB_URL = os.getenv("PRESSPOINT_TEST_APP_DB_URL")
OWNER_DB_URL = os.getenv("PRESSPOINT_TEST_OWNER_DB_URL")

pytestmark = pytest.mark.skipif(
    not APP_DB_URL or not OWNER_DB_URL,
    reason="Set PRESSPOINT_TEST_APP_DB_URL and PRESSPOINT_TEST_OWNER_DB_URL to run live Postgres tests",
)


@pytest.fixture()
def seeded_order_and_event():
    """Insert a minimal hostel, user, operator, order, order_event, and audit_log for testing."""
    owner_engine = create_engine(OWNER_DB_URL, future=True)
    app_engine = create_engine(APP_DB_URL, future=True)

    hostel_id = uuid.uuid4()
    student_id = uuid.uuid4()
    op_user_id = uuid.uuid4()
    operator_id = uuid.uuid4()
    order_id = uuid.uuid4()
    event_id = uuid.uuid4()
    audit_id = uuid.uuid4()
    suffix = uuid.uuid4().hex[:8]

    with owner_engine.begin() as conn:
        conn.execute(
            text(
                "INSERT INTO hostels (id, name, code, pickup_allowed, active, sort_order) "
                "VALUES (:id, :name, :code, false, true, 1)"
            ),
            {"id": hostel_id, "name": f"Test Hall {suffix}", "code": f"TH{suffix[:6]}"},
        )
        conn.execute(
            text(
                "INSERT INTO users (id, role, full_name, phone, password_hash, hostel_id, is_active) "
                "VALUES (:id, 'student', 'Test Student', :phone, 'argon2id-stub', :hostel_id, true)"
            ),
            {"id": student_id, "phone": f"0800{suffix[:7]}", "hostel_id": hostel_id},
        )
        conn.execute(
            text(
                "INSERT INTO users (id, role, full_name, phone, password_hash, is_active) "
                "VALUES (:id, 'operator', 'Test Operator', :phone, 'argon2id-stub', true)"
            ),
            {"id": op_user_id, "phone": f"0811{suffix[:7]}"},
        )
        conn.execute(
            text(
                "INSERT INTO operator_profiles "
                "(id, user_id, business_name, contact_person, phone, status, hours_json, landmark, daily_order_limit, express_enabled) "
                "VALUES (:id, :user_id, 'Test Shop', 'Owner', :phone, 'approved', '{}', 'Gate', 10, true)"
            ),
            {"id": operator_id, "user_id": op_user_id, "phone": f"0811{suffix[:7]}"},
        )
        conn.execute(
            text(
                "INSERT INTO orders "
                "(id, ticket_number, student_id, operator_id, hostel_id, service_type, fulfilment_type, "
                " status, due_at, subtotal_kobo, platform_fee_kobo, total_kobo, payment_status, terms_version_accepted) "
                "VALUES (:id, :ticket, :student_id, :operator_id, :hostel_id, 'standard', 'dropoff', "
                " 'booked', :due_at, 0, 15000, 15000, 'unpaid', 'v0.1')"
            ),
            {
                "id": order_id,
                "ticket": f"PP-T-{suffix}",
                "student_id": student_id,
                "operator_id": operator_id,
                "hostel_id": hostel_id,
                "due_at": datetime.now(UTC) + timedelta(days=1),
            },
        )

    # Confirm the app user can INSERT into both append-only tables.
    with app_engine.begin() as conn:
        conn.execute(
            text(
                "INSERT INTO order_events (id, order_id, actor_id, actor_role, event_type, summary, payload_json) "
                "VALUES (:id, :order_id, :actor_id, 'student', 'order_booked', 'Order booked', '{}')"
            ),
            {"id": event_id, "order_id": order_id, "actor_id": student_id},
        )
        conn.execute(
            text(
                "INSERT INTO audit_logs (id, actor_id, actor_role, action, entity_type, entity_id, metadata_json) "
                "VALUES (:id, :actor_id, 'system', 'test_created', 'order', :entity_id, '{}')"
            ),
            {"id": audit_id, "actor_id": student_id, "entity_id": str(order_id)},
        )

    yield {
        "app_engine": app_engine,
        "owner_engine": owner_engine,
        "event_id": event_id,
        "audit_id": audit_id,
    }

    app_engine.dispose()
    owner_engine.dispose()


def test_app_user_does_not_own_append_only_tables(seeded_order_and_event) -> None:
    app_engine = seeded_order_and_event["app_engine"]
    with app_engine.connect() as conn:
        current_user = conn.execute(text("SELECT current_user")).scalar_one()
        rows = conn.execute(
            text(
                "SELECT tablename, tableowner FROM pg_tables "
                "WHERE schemaname = 'public' AND tablename IN ('order_events', 'audit_logs', 'alembic_version')"
            )
        ).fetchall()
        assert len(rows) == 3
        for tablename, owner in rows:
            assert owner != current_user, f"App user {current_user} must not own {tablename}"


@pytest.mark.parametrize("table_name,id_key", [("order_events", "event_id"), ("audit_logs", "audit_id")])
def test_app_user_cannot_update_append_only_tables(seeded_order_and_event, table_name: str, id_key: str) -> None:
    app_engine = seeded_order_and_event["app_engine"]
    row_id = seeded_order_and_event[id_key]
    col = "summary" if table_name == "order_events" else "action"
    with pytest.raises((ProgrammingError, DBAPIError)), app_engine.begin() as conn:
        conn.execute(text(f"UPDATE {table_name} SET {col} = 'tampered' WHERE id = :id"), {"id": row_id})


@pytest.mark.parametrize("table_name,id_key", [("order_events", "event_id"), ("audit_logs", "audit_id")])
def test_app_user_cannot_delete_append_only_tables(seeded_order_and_event, table_name: str, id_key: str) -> None:
    app_engine = seeded_order_and_event["app_engine"]
    row_id = seeded_order_and_event[id_key]
    with pytest.raises((ProgrammingError, DBAPIError)), app_engine.begin() as conn:
        conn.execute(text(f"DELETE FROM {table_name} WHERE id = :id"), {"id": row_id})


@pytest.mark.parametrize("table_name", ["order_events", "audit_logs"])
def test_app_user_cannot_truncate_append_only_tables(seeded_order_and_event, table_name: str) -> None:
    app_engine = seeded_order_and_event["app_engine"]
    with pytest.raises((ProgrammingError, DBAPIError)), app_engine.begin() as conn:
        conn.execute(text(f"TRUNCATE TABLE {table_name}"))


@pytest.mark.parametrize("table_name", ["order_events", "audit_logs"])
def test_even_table_owner_blocked_by_truncate_trigger(seeded_order_and_event, table_name: str) -> None:
    """Defense in depth: even the owner role hits the BEFORE TRUNCATE trigger."""
    owner_engine = seeded_order_and_event["owner_engine"]
    with pytest.raises(DBAPIError, match="append-only"), owner_engine.begin() as conn:
        conn.execute(text(f"TRUNCATE TABLE {table_name}"))
