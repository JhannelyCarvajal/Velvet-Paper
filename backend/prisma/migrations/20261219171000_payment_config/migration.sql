CREATE TABLE IF NOT EXISTS payment_configuration (
  id INTEGER PRIMARY KEY,
  qr_image TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
