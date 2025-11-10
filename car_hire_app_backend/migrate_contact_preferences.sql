-- Migration: Add contactPreferences column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS "contactPreferences" TEXT;

-- Update existing users to have empty contact preferences array
UPDATE users SET "contactPreferences" = '' WHERE "contactPreferences" IS NULL;
