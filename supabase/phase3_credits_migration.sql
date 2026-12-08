-- Phase 3 Migration: Pay-as-you-go Credits System (with 10 Grace Credits & anti-tampering trigger)
-- Run this inside Supabase Dashboard -> SQL Editor

-- 1. Add credits_balance column to businesses (50 free starter credits)
ALTER TABLE businesses
  ADD COLUMN IF NOT EXISTS credits_balance INTEGER NOT NULL DEFAULT 50;

-- 2. Audit log table for credit additions and token deductions
CREATE TABLE IF NOT EXISTS credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('signup_bonus', 'token_used', 'token_refund', 'topup', 'manual_adjustment')),
  payment_id TEXT UNIQUE,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_credit_transactions_business_id
  ON credit_transactions(business_id, created_at DESC);

-- 3. Lock down credit_transactions with RLS
REVOKE ALL ON TABLE credit_transactions FROM anon, authenticated;
GRANT SELECT ON TABLE credit_transactions TO authenticated;
GRANT ALL ON TABLE credit_transactions TO service_role;

ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners can view own credit transactions" ON credit_transactions;
CREATE POLICY "Owners can view own credit transactions"
  ON credit_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = credit_transactions.business_id AND b.owner_id = auth.uid()
    )
  );

-- 4. Prevent browser/authenticated users from forging or editing credits_balance directly
CREATE OR REPLACE FUNCTION protect_business_credits_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.credits_balance := 50;
    ELSIF TG_OP = 'UPDATE' AND NEW.credits_balance IS DISTINCT FROM OLD.credits_balance THEN
      RAISE EXCEPTION 'credits_balance cannot be modified directly from client';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_business_credits_trigger ON businesses;
CREATE TRIGGER protect_business_credits_trigger
  BEFORE INSERT OR UPDATE ON businesses
  FOR EACH ROW
  EXECUTE FUNCTION protect_business_credits_column();

-- 5. Atomic credit consumption RPC (allows up to p_grace_limit negative balance so rush hour never stalls)
CREATE OR REPLACE FUNCTION consume_business_credit(
  p_business_id UUID,
  p_grace_limit INTEGER DEFAULT 10
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_new_balance INTEGER;
BEGIN
  UPDATE businesses
  SET credits_balance = credits_balance - 1
  WHERE id = p_business_id
    AND credits_balance > -GREATEST(0, p_grace_limit)
  RETURNING credits_balance INTO v_new_balance;

  RETURN v_new_balance;
END;
$$;

-- 6. Atomic refund RPC if token creation fails after credit deduction
CREATE OR REPLACE FUNCTION refund_business_credit(p_business_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_new_balance INTEGER;
BEGIN
  UPDATE businesses
  SET credits_balance = credits_balance + 1
  WHERE id = p_business_id
  RETURNING credits_balance INTO v_new_balance;

  RETURN v_new_balance;
END;
$$;

-- 7. Restrict credit RPCs strictly to server-only service_role
REVOKE ALL ON FUNCTION consume_business_credit(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION consume_business_credit(UUID, INTEGER) TO service_role;

REVOKE ALL ON FUNCTION refund_business_credit(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION refund_business_credit(UUID) TO service_role;

-- 8. Idempotent atomic top-up RPC for verified Razorpay payments
CREATE OR REPLACE FUNCTION add_business_credits(
  p_business_id UUID,
  p_amount INTEGER,
  p_payment_id TEXT,
  p_note TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_new_balance INTEGER;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Credit top-up amount must be positive';
  END IF;

  INSERT INTO credit_transactions (business_id, amount, type, payment_id, note)
  VALUES (p_business_id, p_amount, 'topup', p_payment_id, p_note);

  UPDATE businesses
  SET credits_balance = credits_balance + p_amount
  WHERE id = p_business_id
  RETURNING credits_balance INTO v_new_balance;

  RETURN v_new_balance;
EXCEPTION
  WHEN unique_violation THEN
    -- Duplicate payment_id: return current balance without double-crediting
    SELECT credits_balance INTO v_new_balance
    FROM businesses
    WHERE id = p_business_id;
    RETURN v_new_balance;
END;
$$;

REVOKE ALL ON FUNCTION add_business_credits(UUID, INTEGER, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION add_business_credits(UUID, INTEGER, TEXT, TEXT) TO service_role;
