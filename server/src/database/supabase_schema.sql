-- ===================================================
-- AI-Powered Inventory Demand Forecasting Assistant
-- Supabase Database Schema (PostgreSQL)
-- ===================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'planner', -- 'planner', 'approver', 'admin'
  location TEXT DEFAULT 'Main Warehouse',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Products Table
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  supplier TEXT NOT NULL,
  unit_cost NUMERIC(10, 2) NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL,
  lead_time_days INT NOT NULL DEFAULT 7,
  warehouse TEXT NOT NULL DEFAULT 'Main Warehouse',
  min_stock INT NOT NULL DEFAULT 20,
  reorder_point INT NOT NULL DEFAULT 40,
  target_stock INT NOT NULL DEFAULT 150,
  safety_stock INT NOT NULL DEFAULT 15,
  current_stock INT NOT NULL DEFAULT 50,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Stock Movements Table
CREATE TABLE IF NOT EXISTS stock_movements (
  id TEXT PRIMARY KEY,
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'sale', 'return', 'restock', 'transfer'
  quantity INT NOT NULL,
  date DATE NOT NULL,
  promotion_active BOOLEAN DEFAULT FALSE,
  seasonal_event TEXT DEFAULT 'None',
  location TEXT DEFAULT 'Main Warehouse',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Forecasts Table
CREATE TABLE IF NOT EXISTS forecasts (
  id TEXT PRIMARY KEY,
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
  warehouse TEXT NOT NULL,
  time_period_days INT NOT NULL DEFAULT 30,
  forecasted_demand INT NOT NULL,
  predicted_stockout_date DATE,
  risk_level TEXT NOT NULL, -- 'low', 'medium', 'high', 'critical'
  confidence_score NUMERIC(5, 2) NOT NULL DEFAULT 88.5,
  assumptions JSONB DEFAULT '[]'::jsonb,
  recommendations JSONB DEFAULT '{}'::jsonb,
  planner_questions JSONB DEFAULT '[]'::jsonb,
  status TEXT DEFAULT 'generated', -- 'generated', 'reviewed', 'archived'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Replenishment Proposals Table
CREATE TABLE IF NOT EXISTS replenishment_proposals (
  id TEXT PRIMARY KEY,
  forecast_id TEXT REFERENCES forecasts(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
  suggested_quantity INT NOT NULL,
  recommended_order_date DATE,
  status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'edited', 'rejected'
  approver_notes TEXT,
  purchase_order_no TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Scenarios Table
CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
  scenario_type TEXT NOT NULL, -- 'stockout_spike', 'overstock_slump', 'seasonal_peak', 'supplier_delay'
  parameters_json JSONB NOT NULL,
  ai_analysis_json JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Decision Audit Logs Table
CREATE TABLE IF NOT EXISTS decision_audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  user_name TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index creation for optimized queries
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_movements_product ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_movements_date ON stock_movements(date);
CREATE INDEX IF NOT EXISTS idx_forecasts_product ON forecasts(product_id);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON replenishment_proposals(status);

-- Disable RLS for Express Backend queries
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements DISABLE ROW LEVEL SECURITY;
ALTER TABLE forecasts DISABLE ROW LEVEL SECURITY;
ALTER TABLE replenishment_proposals DISABLE ROW LEVEL SECURITY;
ALTER TABLE scenarios DISABLE ROW LEVEL SECURITY;
ALTER TABLE decision_audit_logs DISABLE ROW LEVEL SECURITY;
