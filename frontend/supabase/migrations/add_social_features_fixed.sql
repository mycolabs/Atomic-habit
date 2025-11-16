-- Migration: Add social features and accountability partners (FIXED VERSION)
-- Run this SQL in your Supabase SQL Editor
-- If you get errors, run fix_notifications_read_column.sql first

-- Drop existing table if it has issues (optional - comment out if you want to keep data)
-- DROP TABLE IF EXISTS notifications CASCADE;
-- DROP TABLE IF EXISTS habit_partners CASCADE;

-- Create habit_partners table
CREATE TABLE IF NOT EXISTS habit_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  inviter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  partner_email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'declined'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(habit_id, partner_email)
);

-- Create notifications table for nudges/encouragement
-- Using quoted "read" to avoid PostgreSQL reserved keyword conflict
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  habit_id UUID REFERENCES habits(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'nudge', 'encourage', 'invite', 'reminder'
  message TEXT,
  "read" BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- If table already exists, ensure the read column exists
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'notifications') THEN
    IF NOT EXISTS (
      SELECT FROM information_schema.columns 
      WHERE table_name = 'notifications' 
      AND column_name = 'read'
    ) THEN
      ALTER TABLE notifications ADD COLUMN "read" BOOLEAN DEFAULT false;
    END IF;
  END IF;
END $$;

-- Add is_public column to habits table
ALTER TABLE habits
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT false;

-- Add share_token column to habits table (for public sharing)
ALTER TABLE habits
ADD COLUMN IF NOT EXISTS share_token TEXT UNIQUE;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_habit_partners_habit_id ON habit_partners(habit_id);
CREATE INDEX IF NOT EXISTS idx_habit_partners_partner_id ON habit_partners(partner_id);
CREATE INDEX IF NOT EXISTS idx_habit_partners_inviter_id ON habit_partners(inviter_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(user_id, "read");
CREATE INDEX IF NOT EXISTS idx_habits_share_token ON habits(share_token);

-- RLS Policies for habit_partners
ALTER TABLE habit_partners ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own partner relationships" ON habit_partners;
DROP POLICY IF EXISTS "Users can create partner invites" ON habit_partners;
DROP POLICY IF EXISTS "Users can update their own partner relationships" ON habit_partners;
DROP POLICY IF EXISTS "Users can delete their own partner relationships" ON habit_partners;

-- Users can view their own partner relationships
CREATE POLICY "Users can view their own partner relationships"
  ON habit_partners FOR SELECT
  USING (auth.uid() = inviter_id OR auth.uid() = partner_id);

-- Users can create partner invites
CREATE POLICY "Users can create partner invites"
  ON habit_partners FOR INSERT
  WITH CHECK (auth.uid() = inviter_id);

-- Users can update their own partner relationships
CREATE POLICY "Users can update their own partner relationships"
  ON habit_partners FOR UPDATE
  USING (auth.uid() = inviter_id OR auth.uid() = partner_id);

-- Users can delete their own partner relationships
CREATE POLICY "Users can delete their own partner relationships"
  ON habit_partners FOR DELETE
  USING (auth.uid() = inviter_id OR auth.uid() = partner_id);

-- RLS Policies for notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can create notifications for partners" ON notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can delete their own notifications" ON notifications;

-- Users can only view their own notifications
CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create notifications for their partners
CREATE POLICY "Users can create notifications for partners"
  ON notifications FOR INSERT
  WITH CHECK (
    auth.uid() = partner_id AND
    EXISTS (
      SELECT 1 FROM habit_partners
      WHERE habit_id = notifications.habit_id
      AND (inviter_id = auth.uid() OR partner_id = auth.uid())
      AND status = 'accepted'
    )
  );

-- Users can update their own notifications
CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own notifications
CREATE POLICY "Users can delete their own notifications"
  ON notifications FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policy for public habit sharing
-- Allow public read access to habits with share_token
DROP POLICY IF EXISTS "Public can view shared habits" ON habits;
CREATE POLICY "Public can view shared habits"
  ON habits FOR SELECT
  USING (is_public = true AND share_token IS NOT NULL);

-- Function to generate share token
CREATE OR REPLACE FUNCTION generate_share_token()
RETURNS TEXT AS $$
BEGIN
  RETURN encode(gen_random_bytes(16), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate share token when habit is made public
DROP TRIGGER IF EXISTS set_share_token_trigger ON habits;
CREATE OR REPLACE FUNCTION set_share_token()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_public = true AND NEW.share_token IS NULL THEN
    NEW.share_token := generate_share_token();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_share_token_trigger
  BEFORE INSERT OR UPDATE ON habits
  FOR EACH ROW
  WHEN (NEW.is_public = true)
  EXECUTE FUNCTION set_share_token();

-- Add comments for documentation
COMMENT ON TABLE habit_partners IS 'Stores accountability partner relationships for habits';
COMMENT ON TABLE notifications IS 'Stores notifications including nudges and encouragement from partners';
COMMENT ON COLUMN habits.is_public IS 'Whether the habit can be viewed publicly via share link';
COMMENT ON COLUMN habits.share_token IS 'Unique token for public sharing of habit';

