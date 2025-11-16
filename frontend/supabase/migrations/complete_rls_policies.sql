-- Migration: Complete RLS Policies for All Tables
-- Run this SQL in your Supabase SQL Editor
-- This ensures all tables have proper Row Level Security enabled

-- ============================================
-- HABITS TABLE RLS POLICIES
-- ============================================
-- Enable RLS on habits table
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view their own habits" ON habits;
DROP POLICY IF EXISTS "Users can create their own habits" ON habits;
DROP POLICY IF EXISTS "Users can update their own habits" ON habits;
DROP POLICY IF EXISTS "Users can delete their own habits" ON habits;
DROP POLICY IF EXISTS "Public can view shared habits" ON habits;

-- Users can view their own habits
CREATE POLICY "Users can view their own habits"
  ON habits FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own habits
CREATE POLICY "Users can create their own habits"
  ON habits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own habits
CREATE POLICY "Users can update their own habits"
  ON habits FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own habits
CREATE POLICY "Users can delete their own habits"
  ON habits FOR DELETE
  USING (auth.uid() = user_id);

-- Public can view shared habits (via share_token)
CREATE POLICY "Public can view shared habits"
  ON habits FOR SELECT
  USING (is_public = true AND share_token IS NOT NULL);

-- ============================================
-- HABIT_LOGS TABLE RLS POLICIES
-- ============================================
-- Enable RLS on habit_logs table
ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view logs for their habits" ON habit_logs;
DROP POLICY IF EXISTS "Users can create logs for their habits" ON habit_logs;
DROP POLICY IF EXISTS "Users can update logs for their habits" ON habit_logs;
DROP POLICY IF EXISTS "Users can delete logs for their habits" ON habit_logs;

-- Users can view logs for habits they own
CREATE POLICY "Users can view logs for their habits"
  ON habit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM habits
      WHERE habits.id = habit_logs.habit_id
      AND habits.user_id = auth.uid()
    )
  );

-- Users can create logs for habits they own
CREATE POLICY "Users can create logs for their habits"
  ON habit_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM habits
      WHERE habits.id = habit_logs.habit_id
      AND habits.user_id = auth.uid()
    )
  );

-- Users can update logs for habits they own
CREATE POLICY "Users can update logs for their habits"
  ON habit_logs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM habits
      WHERE habits.id = habit_logs.habit_id
      AND habits.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM habits
      WHERE habits.id = habit_logs.habit_id
      AND habits.user_id = auth.uid()
    )
  );

-- Users can delete logs for habits they own
CREATE POLICY "Users can delete logs for their habits"
  ON habit_logs FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM habits
      WHERE habits.id = habit_logs.habit_id
      AND habits.user_id = auth.uid()
    )
  );

-- ============================================
-- HABIT_PARTNERS TABLE RLS POLICIES
-- ============================================
-- RLS already enabled in add_social_features.sql, but ensure policies exist
ALTER TABLE habit_partners ENABLE ROW LEVEL SECURITY;

-- Drop and recreate to ensure consistency
DROP POLICY IF EXISTS "Users can view their own partner relationships" ON habit_partners;
DROP POLICY IF EXISTS "Users can create partner invites" ON habit_partners;
DROP POLICY IF EXISTS "Users can update their own partner relationships" ON habit_partners;
DROP POLICY IF EXISTS "Users can delete their own partner relationships" ON habit_partners;

CREATE POLICY "Users can view their own partner relationships"
  ON habit_partners FOR SELECT
  USING (auth.uid() = inviter_id OR auth.uid() = partner_id);

CREATE POLICY "Users can create partner invites"
  ON habit_partners FOR INSERT
  WITH CHECK (auth.uid() = inviter_id);

CREATE POLICY "Users can update their own partner relationships"
  ON habit_partners FOR UPDATE
  USING (auth.uid() = inviter_id OR auth.uid() = partner_id)
  WITH CHECK (auth.uid() = inviter_id OR auth.uid() = partner_id);

CREATE POLICY "Users can delete their own partner relationships"
  ON habit_partners FOR DELETE
  USING (auth.uid() = inviter_id OR auth.uid() = partner_id);

-- ============================================
-- NOTIFICATIONS TABLE RLS POLICIES
-- ============================================
-- RLS already enabled in add_social_features.sql, but ensure policies exist
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Drop and recreate to ensure consistency
DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can create notifications for partners" ON notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can delete their own notifications" ON notifications;

CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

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

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications"
  ON notifications FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
-- Ensure indexes exist for RLS policy performance
CREATE INDEX IF NOT EXISTS idx_habits_user_id ON habits(user_id);
CREATE INDEX IF NOT EXISTS idx_habits_user_id_public ON habits(user_id, is_public, share_token);
CREATE INDEX IF NOT EXISTS idx_habit_logs_habit_id ON habit_logs(habit_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id_read ON notifications(user_id, "read");

-- ============================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================
COMMENT ON POLICY "Users can view their own habits" ON habits IS 'Users can only view habits they created';
COMMENT ON POLICY "Users can create their own habits" ON habits IS 'Users can only create habits for themselves';
COMMENT ON POLICY "Users can update their own habits" ON habits IS 'Users can only update habits they own';
COMMENT ON POLICY "Users can delete their own habits" ON habits IS 'Users can only delete habits they own';
COMMENT ON POLICY "Public can view shared habits" ON habits IS 'Public read access for habits with share_token';
COMMENT ON POLICY "Users can view logs for their habits" ON habit_logs IS 'Users can view logs only for habits they own';
COMMENT ON POLICY "Users can create logs for their habits" ON habit_logs IS 'Users can create logs only for habits they own';

