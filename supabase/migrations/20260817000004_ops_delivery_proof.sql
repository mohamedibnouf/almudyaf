-- Phase 3: delivery proof metadata on existing delivery_tasks.
-- Storage bucket delivery-proof already exists from commerce_foundation.

ALTER TABLE delivery_tasks
  ADD COLUMN IF NOT EXISTS proof_urls TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS proof_notes TEXT;
