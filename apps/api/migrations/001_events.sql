-- Append-only event log. The single source of truth.
-- Never UPDATE or DELETE rows here. Read models (projections) are built from it.
CREATE TABLE IF NOT EXISTS events (
  seq          BIGSERIAL PRIMARY KEY,          -- global order
  id           UUID        NOT NULL UNIQUE,    -- event id (idempotency)
  type         TEXT        NOT NULL,
  version      INT         NOT NULL,
  actor        TEXT        NOT NULL,
  occurred_at  TIMESTAMPTZ NOT NULL,
  payload      JSONB       NOT NULL,
  recorded_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS events_type_idx ON events (type);
CREATE INDEX IF NOT EXISTS events_channel_idx ON events ((payload->>'channelId'));
