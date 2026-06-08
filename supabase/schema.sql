-- ============================================================
-- Milk Delivery Tracker - Supabase SQL Schema
-- Paste this entire file into the Supabase SQL Editor and run.
-- ============================================================

-- Enable UUID extension (usually already enabled)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------
-- CUSTOMERS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  daily_quantity NUMERIC(6, 2) NOT NULL CHECK (daily_quantity >= 0),
  price_per_litre NUMERIC(8, 2) NOT NULL CHECK (price_per_litre >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- DELIVERY LOGS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.delivery_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (customer_id, date)
);

-- Index for fast lookups by date (dashboard & billing)
CREATE INDEX IF NOT EXISTS idx_delivery_logs_date ON public.delivery_logs(date);
CREATE INDEX IF NOT EXISTS idx_delivery_logs_customer_date ON public.delivery_logs(customer_id, date);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS delivery_logs_updated_at ON public.delivery_logs;
CREATE TRIGGER delivery_logs_updated_at
  BEFORE UPDATE ON public.delivery_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ------------------------------------------------------------
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_logs ENABLE ROW LEVEL SECURITY;

-- Authenticated admin can do everything (DROP first so script is safe to re-run)
DROP POLICY IF EXISTS "Authenticated users can manage customers" ON public.customers;
CREATE POLICY "Authenticated users can manage customers"
  ON public.customers
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can manage delivery logs" ON public.delivery_logs;
CREATE POLICY "Authenticated users can manage delivery logs"
  ON public.delivery_logs
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Service role (cron job) bypasses RLS automatically

-- ------------------------------------------------------------
-- SAMPLE DATA (optional - remove if not needed)
-- ------------------------------------------------------------
-- INSERT INTO public.customers (name, phone, daily_quantity, price_per_litre) VALUES
--   ('Ramesh Kumar', '9876543210', 2.0, 60.00),
--   ('Priya Sharma', '9123456780', 1.5, 55.00),
--   ('Suresh Patel', '9988776655', 3.0, 58.00);

-- ============================================================
-- AFTER RUNNING THIS SQL:
-- 1. Go to Supabase Dashboard → Authentication → Users
-- 2. Click "Add user" → Create user with your ADMIN_EMAIL and ADMIN_PASSWORD
-- 3. Copy your project URL, anon key, and service role key to .env.local
-- ============================================================
