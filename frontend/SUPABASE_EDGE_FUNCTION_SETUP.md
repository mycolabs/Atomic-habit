# Supabase Edge Function Setup Guide

## Overview
This guide explains how to set up the `send-reminders` Edge Function for sending daily habit reminders via email.

## Prerequisites
- Supabase project with Edge Functions enabled
- Supabase CLI installed (`npm install -g supabase`)
- Email provider account (Resend recommended - free tier available)

## Step 1: Create the Edge Function

The Edge Function code is located at:
```
frontend/supabase/functions/send-reminders/index.ts
```

## Step 2: Deploy the Function

1. **Login to Supabase CLI:**
   ```bash
   supabase login
   ```

2. **Link your project:**
   ```bash
   supabase link --project-ref your-project-ref
   ```

3. **Deploy the function:**
   ```bash
   cd frontend
   supabase functions deploy send-reminders
   ```

## Step 3: Set Environment Variables

In your Supabase Dashboard → Project Settings → Edge Functions:

Add these environment variables:
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Your service role key (from Project Settings → API)
- `RESEND_API_KEY`: Your Resend API key (get from resend.com)
- `EMAIL_PROVIDER`: Set to `resend` (or your provider)

## Step 4: Set Up Cron Schedule

### Option A: Using Supabase Dashboard

1. Go to Database → Cron Jobs
2. Create a new cron job:
   - **Name**: `send-daily-reminders`
   - **Schedule**: `0 9 * * *` (Every day at 9 AM UTC)
   - **Command**: 
     ```sql
     SELECT net.http_post(
       url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-reminders',
       headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
     );
     ```

### Option B: Using SQL

Run this SQL in your Supabase SQL Editor:

```sql
-- Create cron job for production (daily at 9 AM UTC)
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

-- For development/testing (every minute)
SELECT cron.schedule(
  'send-daily-reminders-dev',
  '* * * * *',
  $$
  SELECT net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-reminders',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
  );
  $$
);
```

## Step 5: Update Database Schema

Make sure your `habits` table has these columns:

```sql
ALTER TABLE habits
ADD COLUMN IF NOT EXISTS reminder_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS reminder_time TIME;
```

## Step 6: Test the Function

### Manual Test via API:

```bash
curl -X POST https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-reminders \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json"
```

### Test via Frontend:

Use the test endpoint: `POST /api/notifications/test`

## Email Provider Setup (Resend)

1. Sign up at [resend.com](https://resend.com)
2. Verify your domain (or use their test domain)
3. Get your API key from the dashboard
4. Add it to Supabase Edge Function environment variables

## Troubleshooting

### Function not triggering:
- Check cron job is active in Supabase Dashboard
- Verify function is deployed: `supabase functions list`
- Check function logs: `supabase functions logs send-reminders`

### Emails not sending:
- Verify RESEND_API_KEY is set correctly
- Check Resend dashboard for email logs
- Verify sender email is verified in Resend

### Timezone issues:
- Function uses UTC time
- Reminder times are stored in user's local timezone
- Consider adding timezone field to user profile

## Production Considerations

1. **Rate Limiting**: Add rate limiting to prevent abuse
2. **Error Handling**: Set up error alerts for failed sends
3. **Monitoring**: Monitor function execution in Supabase Dashboard
4. **Cost**: Resend free tier allows 3,000 emails/month
5. **Security**: Never expose service role key in frontend code

## Alternative Email Providers

You can modify the function to use:
- SendGrid
- Mailgun
- AWS SES
- Postmark

Update the `EMAIL_PROVIDER` environment variable and modify the email sending logic accordingly.

