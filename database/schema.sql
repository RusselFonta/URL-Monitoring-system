
BEGIN;

-- STORE THE URL BEING MONITORED
CREATE TABLE monitors (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    url TEXT NOT NULL,
    interval_seconds INTEGER NOT NULL DEFAULT 60 CHECK (interval_seconds BETWEEN 10 AND 3600),
    expected_status INTEGER NOT NULL DEFAULT 200 CHECK (expected_status BETWEEN 100 AND 599),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- STORE EVERY MONITORING ATTEMPT
CREATE TABLE checks (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    monitor_id INTEGER NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
    checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ok BOOLEAN NOT NULL,
    status_code INTEGER CHECK (status_code BETWEEN 100 AND 599),
    latency_ms INTEGER CHECK (latency_ms >= 0),
    error TEXT
);

-- TRACK DOWNTIME AND RECOVERY
CREATE TABLE incidents (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    monitor_id INTEGER NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    cause TEXT,
    CHECK (resolved_at IS NULL OR resolved_at >= started_at)
);

-- RETRIEVE MONITOR CHECKS IN DESCENDING ORDER
CREATE INDEX idx_checks_monitor_time ON checks (monitor_id, checked_at DESC, id DESC);

-- RETRIEVE MONITOR INCIDENTS
CREATE INDEX idx_incidents_monitor_time ON incidents (monitor_id, started_at DESC, id DESC);

-- FIND ACTIVE MONITORS
CREATE INDEX idx_monitors_active ON monitors (id) WHERE is_active = TRUE;

-- ENSURE ONLY ONE OPEN INCIDENT PER MONITOR
CREATE UNIQUE INDEX idx_one_open_incident_per_monitor ON incidents (monitor_id) WHERE resolved_at IS NULL;
