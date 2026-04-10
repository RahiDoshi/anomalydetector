-- ============================================================
--  Supabase Schema — run in SQL Editor at supabase.com
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop existing tables completely to avoid "column does not exist" errors
DROP TABLE IF EXISTS results CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS uploads CASCADE;

-- ── Table: uploads ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS uploads (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID,                          -- auth.users(id) when Supabase auth is active
  filename        TEXT NOT NULL,
  uploaded_at     TIMESTAMPTZ DEFAULT NOW(),
  status          TEXT DEFAULT 'pending',        -- pending | processing | done | error
  transaction_count INT DEFAULT 0,
  anomaly_count   INT DEFAULT 0
);

ALTER TABLE uploads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own uploads" ON uploads
  FOR ALL USING (user_id::text = auth.uid()::text);

-- ── Table: transactions ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id       UUID REFERENCES uploads(id) ON DELETE CASCADE,
  date            DATE,
  description     TEXT,
  amount          FLOAT NOT NULL,
  balance         FLOAT
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own transactions" ON transactions
  FOR ALL USING (
    upload_id IN (SELECT id FROM uploads WHERE user_id::text = auth.uid()::text)
  );

-- ── Table: results ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS results (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id  UUID REFERENCES transactions(id) ON DELETE CASCADE,
  upload_id       UUID REFERENCES uploads(id) ON DELETE CASCADE,
  score           FLOAT,
  is_anomaly      BOOLEAN DEFAULT FALSE,
  risk_level      TEXT DEFAULT 'low'            -- low | medium | high
);

ALTER TABLE results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own results" ON results
  FOR ALL USING (
    upload_id IN (SELECT id FROM uploads WHERE user_id::text = auth.uid()::text)
  );
