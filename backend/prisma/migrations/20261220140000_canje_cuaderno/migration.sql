ALTER TABLE reward_redemptions ADD COLUMN IF NOT EXISTS notebook_request_id BIGINT REFERENCES custom_notebook_requests(id) ON DELETE RESTRICT;
CREATE UNIQUE INDEX IF NOT EXISTS reward_redemptions_notebook_request_id_key ON reward_redemptions(notebook_request_id);
