-- Fix script for notifications table "read" column issue
-- Run this BEFORE running add_social_features.sql if you get the error

-- Check if notifications table exists and has the read column
-- If the table exists but column is missing, add it
DO $$
BEGIN
  -- Check if notifications table exists
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'notifications') THEN
    -- Check if "read" column exists
    IF NOT EXISTS (
      SELECT FROM information_schema.columns 
      WHERE table_name = 'notifications' 
      AND column_name = 'read'
    ) THEN
      -- Add the read column if it doesn't exist
      ALTER TABLE notifications ADD COLUMN "read" BOOLEAN DEFAULT false;
      RAISE NOTICE 'Added "read" column to notifications table';
    ELSE
      RAISE NOTICE 'Column "read" already exists in notifications table';
    END IF;
  ELSE
    RAISE NOTICE 'Notifications table does not exist yet - will be created by migration';
  END IF;
END $$;

-- If table exists with wrong column name, rename it
DO $$
BEGIN
  IF EXISTS (
    SELECT FROM information_schema.columns 
    WHERE table_name = 'notifications' 
    AND column_name = 'is_read'
  ) THEN
    ALTER TABLE notifications RENAME COLUMN is_read TO "read";
    RAISE NOTICE 'Renamed is_read to "read"';
  END IF;
END $$;

