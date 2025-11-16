# Notifications & Reminders Setup Guide

## Overview
This document explains the complete notifications system implementation for the Atomic Habits app, including email reminders, cron jobs, and browser notifications.

## Features Implemented

### ✅ 1. Email Reminders (Supabase Edge Functions)
- Cron-based scheduled reminders
- Sends emails at user-specified times
- Uses Resend API (or configurable provider)

### ✅ 2. Browser Notifications (Push API + Service Worker)
- Service Worker for background notifications
- Permission request system
- Test notification functionality

### ✅ 3. UI Components
- Reminder time picker in Add Habit modal
- Reminder toggle in Edit Habit page
- Notification settings in Profile page

### ✅ 4. API Endpoints
- `/api/notifications/test` - Test notification endpoint

## Database Schema

Run the migration file to add reminder fields:

```sql
-- See: frontend/supabase/migrations/add_reminder_fields.sql
```

Or manually add:
```sql
ALTER TABLE habits
ADD COLUMN IF NOT EXISTS reminder_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS reminder_time TIME;
```

## Frontend Files Created/Modified

### New Files:
1. `frontend/public/sw.js` - Service Worker for browser notifications
2. `frontend/lib/notifications.ts` - Notification utilities
3. `frontend/components/NotificationSettings.tsx` - Notification settings UI
4. `frontend/components/ServiceWorkerRegistration.tsx` - Auto-register service worker
5. `frontend/app/api/notifications/test/route.ts` - Test API endpoint
6. `frontend/supabase/functions/send-reminders/index.ts` - Edge Function code
7. `frontend/supabase/migrations/add_reminder_fields.sql` - Database migration

### Modified Files:
1. `frontend/components/AddHabitModal.tsx` - Added reminder time and toggle
2. `frontend/app/habits/page.tsx` - Updated to handle reminder fields
3. `frontend/app/habits/[id]/page.tsx` - Added reminder settings in edit form
4. `frontend/app/profile/page.tsx` - Added notification settings section
5. `frontend/app/dashboard/page.tsx` - Added notification permission request
6. `frontend/app/layout.tsx` - Added service worker registration

## Setup Instructions

### Step 1: Database Migration

Run the SQL migration in Supabase SQL Editor:
```sql
-- See frontend/supabase/migrations/add_reminder_fields.sql
```

### Step 2: Deploy Supabase Edge Function

See detailed instructions in `SUPABASE_EDGE_FUNCTION_SETUP.md`

Quick steps:
```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref YOUR_PROJECT_REF

# Deploy function
cd frontend
supabase functions deploy send-reminders
```

### Step 3: Configure Environment Variables

In Supabase Dashboard → Edge Functions → Environment Variables:

- `SUPABASE_URL`: Your project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key
- `RESEND_API_KEY`: Your Resend API key
- `EMAIL_PROVIDER`: `resend`

### Step 4: Set Up Cron Job

In Supabase Dashboard → Database → Cron Jobs:

**Production Schedule:** `0 9 * * *` (Daily at 9 AM UTC)

**Development Schedule:** `* * * * *` (Every minute for testing)

SQL Command:
```sql
SELECT cron.schedule(
  'send-daily-reminders',
  '0 9 * * *',
  $$
  SELECT net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-reminders',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
  );
  $$
);
```

### Step 5: Test the System

1. **Test Browser Notifications:**
   - Go to Profile page
   - Click "Enable Notifications"
   - Click "Send Test Notification"

2. **Test Email Reminders:**
   - Create a habit with reminder enabled
   - Set reminder time to current time + 1 minute
   - Wait for cron job to trigger (or trigger manually)

3. **Test API Endpoint:**
   ```bash
   curl -X POST http://localhost:3000/api/notifications/test \
     -H "Content-Type: application/json" \
     -d '{"habitId": "test-id", "message": "Test message"}'
   ```

## How It Works

### Email Reminders Flow:
1. User creates/edits habit with reminder enabled
2. `reminder_enabled` and `reminder_time` saved to database
3. Cron job runs on schedule (daily at 9 AM UTC)
4. Edge Function queries habits with reminders enabled
5. Checks if current time matches reminder time
6. Sends email via Resend API
7. User receives email reminder

### Browser Notifications Flow:
1. User visits dashboard (service worker registers)
2. User enables notifications in Profile page
3. Browser requests permission
4. Service worker handles push events
5. Notifications displayed when triggered
6. Clicking notification opens dashboard

## Troubleshooting

### Service Worker Not Registering:
- Check browser console for errors
- Verify `/public/sw.js` exists
- Check HTTPS (required for service workers)
- Clear browser cache

### Notifications Not Showing:
- Verify permission is granted
- Check browser notification settings
- Test with "Send Test Notification" button
- Check service worker status in DevTools

### Emails Not Sending:
- Verify Edge Function is deployed
- Check environment variables are set
- Verify Resend API key is valid
- Check Edge Function logs in Supabase Dashboard
- Verify cron job is active

### Cron Job Not Running:
- Check cron job status in Supabase Dashboard
- Verify schedule syntax is correct
- Check function URL is correct
- Review function logs for errors

## Security Notes

- Service Worker runs in secure context (HTTPS required)
- Edge Function uses service role key (never expose to frontend)
- Notification permissions are user-controlled
- Email API keys stored as environment variables only

## Production Checklist

- [ ] Database migration applied
- [ ] Edge Function deployed
- [ ] Environment variables configured
- [ ] Cron job scheduled
- [ ] Email provider verified
- [ ] Test notifications working
- [ ] Error monitoring set up
- [ ] Rate limiting configured (if needed)

## Additional Resources

- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- [Resend API Docs](https://resend.com/docs)
- [Web Push API Docs](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)
- [Service Worker API Docs](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)

