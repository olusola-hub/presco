-- Least-privilege PostgreSQL role grants for PressPoint.
-- Run as the database owner (presspoint_owner / migration role) AFTER `alembic upgrade head`.
-- The runtime API connects ONLY as presspoint_app, which does NOT own any tables.

-- Base schema usage
GRANT USAGE ON SCHEMA public TO presspoint_app;

-- Default least-privilege DML on mutable application tables
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO presspoint_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO presspoint_app;

-- Strictly append-only tables: forbid UPDATE, DELETE, and TRUNCATE for the app role.
REVOKE UPDATE, DELETE, TRUNCATE ON TABLE order_events FROM presspoint_app;
REVOKE UPDATE, DELETE, TRUNCATE ON TABLE audit_logs FROM presspoint_app;
GRANT SELECT, INSERT ON TABLE order_events TO presspoint_app;
GRANT SELECT, INSERT ON TABLE audit_logs TO presspoint_app;

-- Never allow the runtime app user to modify Alembic migration history.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE alembic_version FROM presspoint_app;
GRANT SELECT ON TABLE alembic_version TO presspoint_app;
