-- The previous constraint escaped the plus sign twice and rejected valid +591 numbers.
ALTER TABLE users
  DROP CONSTRAINT IF EXISTS users_phone_bolivia;

ALTER TABLE users
  ADD CONSTRAINT users_phone_bolivia
  CHECK (phone ~ '^[+]591[0-9]{8}$');
