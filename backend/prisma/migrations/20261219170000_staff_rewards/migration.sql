
CREATE TABLE IF NOT EXISTS rewards (id INTEGER PRIMARY KEY, name VARCHAR(120) NOT NULL, active BOOLEAN NOT NULL DEFAULT true);
INSERT INTO rewards(id,name) VALUES (5,'Premio de 5 estrellas'),(15,'Premio de 15 estrellas'),(25,'Premio de 25 estrellas'),(35,'Premio de 35 estrellas'),(50,'Premio de 50 estrellas') ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS reward_redemptions (id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id), reward_id INTEGER NOT NULL REFERENCES rewards(id), staff_id BIGINT NOT NULL REFERENCES users(id), created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS reward_redemptions_user_idx ON reward_redemptions(user_id);
CREATE TABLE IF NOT EXISTS staff_audit (id BIGSERIAL PRIMARY KEY, staff_id BIGINT NOT NULL REFERENCES users(id), action VARCHAR(120) NOT NULL, target VARCHAR(120) NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS staff_stock_movements (id BIGSERIAL PRIMARY KEY, variant_id BIGINT NOT NULL REFERENCES product_variants(id), staff_id BIGINT NOT NULL REFERENCES users(id), quantity INTEGER NOT NULL, reason VARCHAR(200) NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
