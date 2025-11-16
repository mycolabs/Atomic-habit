-- Migration: Add social features and accountability partners
-- Run this SQL in your Supabase SQL Editor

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

-- RLS Policy for public habit sharing
-- Allow public read access to habits with share_token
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

