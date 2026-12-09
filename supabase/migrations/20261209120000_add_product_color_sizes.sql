-- 每个颜色单独的尺码表：{"adulto": ["S","M","L","XL","2XL"], "niño": ["16","18"]}
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS color_sizes JSONB NOT NULL DEFAULT '{}'::jsonb;
