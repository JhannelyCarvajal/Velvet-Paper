CREATE TABLE IF NOT EXISTS product_media (
  product_id BIGINT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  images JSONB NOT NULL DEFAULT '[]'::jsonb
);
ALTER TABLE rewards ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';
ALTER TABLE rewards ADD COLUMN IF NOT EXISTS reference_price NUMERIC(10,2) NOT NULL DEFAULT 0;
UPDATE rewards SET name='Cinta decorativa washi',description='Diseño a elección' WHERE id=5;
UPDATE rewards SET name='Carpeta organizadora' WHERE id=15;
UPDATE rewards SET name='Cuaderno empastado tamaño A4' WHERE id=25;
UPDATE rewards SET name='Calculadora inteligente' WHERE id=35;
UPDATE rewards SET name='Cuaderno personalizado',description='Elige uno de los diseños de la tienda sin costo' WHERE id=50;
