-- Migration: Remove Vehicle Category from Quote Requests
-- This migration removes the vehicleCategory column from quote_requests table
-- as it's no longer needed in the updated quote form

-- Remove the vehicleCategory column
ALTER TABLE quote_requests DROP COLUMN IF EXISTS "vehicleCategory";

-- Add comment to document the change
COMMENT ON TABLE quote_requests IS 'Quote requests table - vehicleCategory removed, experience field now contains luxury car categories';

-- Update any existing data if needed (optional, since we're removing the field)
-- This is just for documentation purposes
COMMENT ON COLUMN quote_requests.experience IS 'Luxury car experience categories: Supercars & Exotics, Luxury SUVs (family + prestige), Executive Sedans & Grand Tourers, Convertibles & Cabriolets';
