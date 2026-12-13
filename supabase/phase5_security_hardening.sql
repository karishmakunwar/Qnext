-- Phase 5 Migration: Security hardening
-- Run this inside Supabase Dashboard -> SQL Editor AFTER phase1, phase2 and phase4.
-- phase3 (credits) is optional: credit-related hardening is skipped automatically if
-- the credit_transactions table / credit functions are not installed.
-- This migration is idempotent and safe to re-run.
--
-- What it fixes:
--   1. Removes leftover PUBLIC/anon privileges (phase1 used to GRANT ALL to anon/authenticated).
--   2. Hides sensitive business columns (owner_id, credits_balance) from the public anon role.
--   3. Binds tokens to a queue/branch that belongs to the SAME business (cross-tenant fix).
--   4. Restricts public queue/branch visibility to active businesses.
--   5. Deduplicates accidental queue rows and enforces one queue per (business, branch, date).
--   6. Hardens SECURITY DEFINER functions with a fixed search_path.

BEGIN;

-- 1. Remove default PUBLIC privileges and lock down PII tables for anon -------------------
REVOKE ALL ON TABLE businesses FROM PUBLIC;
REVOKE ALL ON TABLE queues FROM PUBLIC;
REVOKE ALL ON TABLE tokens FROM PUBLIC;
REVOKE ALL ON TABLE branches FROM PUBLIC;

REVOKE ALL ON TABLE tokens FROM anon;

-- credit_transactions only exists when phase3 was run; guard it so this migration
-- works on free-only installs too.
DO $$
BEGIN
  IF to_regclass('public.credit_transactions') IS NOT NULL THEN
    EXECUTE 'REVOKE ALL ON TABLE credit_transactions FROM PUBLIC';
    EXECUTE 'REVOKE ALL ON TABLE credit_transactions FROM anon';
  END IF;
END $$;

-- 2. Column-level public access to businesses (no owner_id / credits_balance) -------------
REVOKE SELECT ON TABLE businesses FROM anon;
GRANT SELECT (
  id, name, slug, category, avg_wait_mins, services,
  menu_or_info_url, is_active, timezone, reset_time, created_at
) ON TABLE businesses TO anon;

-- Owners (authenticated) still get full read access, scoped by RLS.
GRANT SELECT ON TABLE businesses TO authenticated;

-- service_role bypasses RLS and must retain full access for API routes.
GRANT ALL ON TABLE businesses TO service_role;
GRANT ALL ON TABLE queues TO service_role;
GRANT ALL ON TABLE tokens TO service_role;
GRANT ALL ON TABLE branches TO service_role;

DO $$
BEGIN
  IF to_regclass('public.credit_transactions') IS NOT NULL THEN
    EXECUTE 'GRANT ALL ON TABLE credit_transactions TO service_role';
  END IF;
END $$;

-- 3. Re-assert Row Level Security -------------------------------------------------------
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF to_regclass('public.credit_transactions') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY';
  END IF;
END $$;

-- 4. Business visibility (split anon vs authenticated to avoid column-privilege leaks) ---
DROP POLICY IF EXISTS "Public can view active businesses" ON businesses;
DROP POLICY IF EXISTS "Anon can view active businesses" ON businesses;
DROP POLICY IF EXISTS "Authenticated can view businesses" ON businesses;

CREATE POLICY "Anon can view active businesses"
  ON businesses FOR SELECT
  TO anon
  USING (is_active = true);

CREATE POLICY "Authenticated can view businesses"
  ON businesses FOR SELECT
  TO authenticated
  USING (is_active = true OR auth.uid() = owner_id);

-- 5. Public queue visibility limited to active businesses -------------------------------
DROP POLICY IF EXISTS "Public can view queues" ON queues;
CREATE POLICY "Public can view queues"
  ON queues FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = queues.business_id AND b.is_active = true
    )
  );

-- 6. Token policy: owner + same-business queue + same-business branch --------------------
DROP POLICY IF EXISTS "Owners can manage own tokens" ON tokens;
CREATE POLICY "Owners can manage own tokens"
  ON tokens FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = tokens.business_id AND b.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = tokens.business_id AND b.owner_id = auth.uid()
    )
    AND (
      tokens.queue_id IS NULL
      OR EXISTS (
        SELECT 1 FROM queues q
        WHERE q.id = tokens.queue_id AND q.business_id = tokens.business_id
      )
    )
    AND (
      tokens.branch_id IS NULL
      OR EXISTS (
        SELECT 1 FROM branches br
        WHERE br.id = tokens.branch_id AND br.business_id = tokens.business_id
      )
    )
  );

-- 7. Public branch visibility limited to active branches of active businesses -----------
DROP POLICY IF EXISTS "Public can view active branches" ON branches;
CREATE POLICY "Public can view active branches"
  ON branches FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = branches.business_id AND b.is_active = true
    )
  );

-- 8. Deduplicate accidental queues, then enforce one queue per business/branch/day ------
WITH ranked AS (
  SELECT
    id,
    FIRST_VALUE(id) OVER (
      PARTITION BY business_id, branch_id, date ORDER BY id
    ) AS keep_id,
    ROW_NUMBER() OVER (
      PARTITION BY business_id, branch_id, date ORDER BY id
    ) AS rn
  FROM queues
), dupes AS (
  SELECT id, keep_id FROM ranked WHERE rn > 1
)
UPDATE tokens t
SET queue_id = d.keep_id
FROM dupes d
WHERE t.queue_id = d.id;

WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY business_id, branch_id, date ORDER BY id
    ) AS rn
  FROM queues
), dupes AS (
  SELECT id FROM ranked WHERE rn > 1
)
DELETE FROM queues q
USING dupes d
WHERE q.id = d.id;

CREATE UNIQUE INDEX IF NOT EXISTS uniq_queues_business_branch_date
  ON queues (business_id, COALESCE(branch_id, '00000000-0000-0000-0000-000000000000'::uuid), date);

-- 9. Harden SECURITY DEFINER / trigger functions ----------------------------------------
ALTER FUNCTION generate_daily_token(UUID, UUID, DATE, TEXT, TEXT, TEXT)
  SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION generate_daily_token(UUID, UUID, DATE, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION generate_daily_token(UUID, UUID, DATE, TEXT, TEXT, TEXT) TO service_role;

-- Credit functions only exist when phase3 was run; harden them only if present.
DO $$
BEGIN
  IF to_regprocedure('public.consume_business_credit(uuid,integer)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION consume_business_credit(UUID, INTEGER) SET search_path = public, pg_temp';
    EXECUTE 'REVOKE ALL ON FUNCTION consume_business_credit(UUID, INTEGER) FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION consume_business_credit(UUID, INTEGER) TO service_role';
  END IF;

  IF to_regprocedure('public.refund_business_credit(uuid)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION refund_business_credit(UUID) SET search_path = public, pg_temp';
    EXECUTE 'REVOKE ALL ON FUNCTION refund_business_credit(UUID) FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION refund_business_credit(UUID) TO service_role';
  END IF;

  IF to_regprocedure('public.add_business_credits(uuid,integer,text,text)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION add_business_credits(UUID, INTEGER, TEXT, TEXT) SET search_path = public, pg_temp';
    EXECUTE 'REVOKE ALL ON FUNCTION add_business_credits(UUID, INTEGER, TEXT, TEXT) FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION add_business_credits(UUID, INTEGER, TEXT, TEXT) TO service_role';
  END IF;

  IF to_regprocedure('public.protect_business_credits_column()') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION protect_business_credits_column() SET search_path = public, pg_temp';
    EXECUTE 'REVOKE ALL ON FUNCTION protect_business_credits_column() FROM PUBLIC, anon, authenticated';
  END IF;
END $$;

COMMIT;
