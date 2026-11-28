-- AgriSaathi MySQL schema.
-- Hibernate's ddl-auto=update will also create/alter these automatically
-- on backend startup — this file is a manual-DDL reference / production
-- alternative if you prefer running migrations by hand.
--
-- CHANGES vs. the original schema handed to the backend team (all
-- additive/nullable, discovered necessary by inspecting the existing
-- frontend's actual API calls and Onboarding form):
--   users:          + password_hash
--   land_profiles:  + city, land_area_raw, land_unit, water_level, irrigation_source, past_crops
--   mandi_prices:   + district, distance_km
--   notifications:  + is_read

CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  language VARCHAR(5) DEFAULT 'en',
  income_band VARCHAR(20),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE land_profiles (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  acreage DECIMAL(6,2),
  soil_type VARCHAR(40),
  district VARCHAR(80),
  state VARCHAR(80),
  city VARCHAR(120),
  land_area_raw VARCHAR(20),
  land_unit VARCHAR(20),
  water_level VARCHAR(20),
  irrigation_source VARCHAR(40),
  past_crops VARCHAR(255),
  lat DECIMAL(9,6),
  lng DECIMAL(9,6),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE crop_recommendations (
  id VARCHAR(36) PRIMARY KEY,
  land_id VARCHAR(36) NOT NULL,
  crop VARCHAR(60),
  season VARCHAR(20),
  rank_position INT,
  est_yield_qtl_per_acre DECIMAL(6,2),
  est_input_cost_per_acre DECIMAL(10,2),
  est_profit_per_acre DECIMAL(10,2),
  reason TEXT,
  FOREIGN KEY (land_id) REFERENCES land_profiles(id) ON DELETE CASCADE
);

CREATE TABLE seeds (
  id VARCHAR(36) PRIMARY KEY,
  crop VARCHAR(60),
  variety VARCHAR(80),
  note VARCHAR(255),
  certification_no VARCHAR(60),
  vendor_ref VARCHAR(120)
);

CREATE TABLE mandi_prices (
  id VARCHAR(36) PRIMARY KEY,
  crop VARCHAR(60),
  mandi_name VARCHAR(120),
  district VARCHAR(80),
  distance_km DECIMAL(6,2),
  price_qtl DECIMAL(10,2),
  change_pct DECIMAL(5,2),
  price_date DATE
);

CREATE TABLE diversification_options (
  id VARCHAR(36) PRIMARY KEY,
  land_id VARCHAR(36) NULL,
  type VARCHAR(80),
  est_monthly_income DECIMAL(10,2),
  notes TEXT,
  FOREIGN KEY (land_id) REFERENCES land_profiles(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  type VARCHAR(40),
  channel VARCHAR(20),
  message VARCHAR(255),
  sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_read BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
