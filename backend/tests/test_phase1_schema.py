from fastapi.testclient import TestClient

from app import models  # noqa: F401
from app.database import Base
from app.main import app


def test_expected_tables_registered() -> None:
    expected = {
        "platform_settings",
        "hostels",
        "users",
        "sessions",
        "invite_tokens",
        "password_reset_codes",
        "auth_rate_limits",
        "operator_profiles",
        "operator_closed_dates",
        "service_prices",
        "time_slots",
        "orders",
        "order_items",
        "order_photos",
        "order_events",
        "payment_records",
        "disputes",
        "notifications",
        "audit_logs",
        "idempotency_keys",
    }
    assert expected.issubset(set(Base.metadata.tables.keys()))


def test_money_columns_are_integer_kobo() -> None:
    for table_name, col_name in [
        ("platform_settings", "platform_fee_kobo"),
        ("service_prices", "unit_price_kobo"),
        ("orders", "subtotal_kobo"),
        ("orders", "platform_fee_kobo"),
        ("orders", "total_kobo"),
        ("order_items", "unit_price_kobo"),
        ("order_items", "line_total_kobo"),
        ("payment_records", "amount_kobo"),
    ]:
        col = Base.metadata.tables[table_name].c[col_name]
        assert col.type.python_type is int, f"{table_name}.{col_name} must be integer"


def test_health_endpoint_responds() -> None:
    client = TestClient(app)
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    body = res.json()
    assert body["service"] == "presspoint-api"
    assert body["database"] in {"ok", "unavailable"}
