-- Migration: Add reminder fields to habits table
-- Run this SQL in your Supabase SQL Editor

-- Add reminder_enabled column (boolean, defaults to false)
ALTER TABLE habits
ADD COLUMN IF NOT EXISTS reminder_enabled BOOLEAN DEFAULT false;

-- Add reminder_time column (TIME format: HH:MM)
ALTER TABLE habits
ADD COLUMN IF NOT EXISTS reminder_time TIME;

-- Add index for faster queries on reminder-enabled habits
CREATE INDEX IF NOT EXISTS idx_habits_reminder_enabled 
ON habits(reminder_enabled, reminder_time) 
WHERE reminder_enabled = true;

-- Add comment for documentation
COMMENT ON COLUMN habits.reminder_enabled IS 'Whether daily email reminders are enabled for this habit';
COMMENT ON COLUMN habits.reminder_time IS 'Time of day to send reminder (format: HH:MM) in user local timezone';

