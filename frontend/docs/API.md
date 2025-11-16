# API Documentation

## Supabase Tables

### `habits`

Stores user habits.

**Columns:**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → auth.users)
- `title` (TEXT, Required)
- `description` (TEXT, Optional)
- `category` (TEXT, Optional)
- `reminder_enabled` (BOOLEAN, Default: false)
- `reminder_time` (TIME, Optional)
- `is_public` (BOOLEAN, Default: false)
- `share_token` (TEXT, Unique, Optional)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**RLS Policies:**
- Users can only view/insert/update/delete their own habits
- Public read access for habits with `is_public = true` and `share_token`

### `habit_logs`

Stores habit completion logs.

**Columns:**
- `id` (UUID, Primary Key)
- `habit_id` (UUID, Foreign Key → habits)
- `log_date` (DATE, Required)
- `created_at` (TIMESTAMP)

**RLS Policies:**
- Users can only access logs for habits they own
- Checks ownership via `habits.user_id = auth.uid()`

### `habit_partners`

Stores accountability partner relationships.

**Columns:**
- `id` (UUID, Primary Key)
- `habit_id` (UUID, Foreign Key → habits)
- `inviter_id` (UUID, Foreign Key → auth.users)
- `partner_id` (UUID, Foreign Key → auth.users, Optional)
- `partner_email` (TEXT, Required)
- `status` (TEXT, Default: 'pending') - 'pending', 'accepted', 'declined'
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**RLS Policies:**
- Users can view relationships where they are inviter or partner
- Users can only create invites for themselves
- Users can update/delete their own relationships

### `notifications`

Stores notifications (nudges, encouragement, invites).

**Columns:**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → auth.users)
- `habit_id` (UUID, Foreign Key → habits, Optional)
- `partner_id` (UUID, Foreign Key → auth.users, Optional)
- `type` (TEXT, Required) - 'nudge', 'encourage', 'invite', 'reminder'
- `message` (TEXT, Optional)
- `read` (BOOLEAN, Default: false)
- `created_at` (TIMESTAMP)

**RLS Policies:**
- Users can only view their own notifications
- Partners can create notifications for accepted relationships
- Users can update/delete their own notifications

## Important Queries

### Get User Habits

```typescript
const { data, error } = await supabase
  .from("habits")
  .select("*")
  .order("created_at", { ascending: false });
```

### Get Habit Logs (Last 90 Days)

```typescript
const ninetyDaysAgo = new Date();
ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
const dateStr = ninetyDaysAgo.toISOString().split("T")[0];

const { data, error } = await supabase
  .from("habit_logs")
  .select("*")
  .eq("habit_id", habitId)
  .gte("log_date", dateStr)
  .order("log_date", { ascending: false });
```

### Get User Partners

```typescript
const { data: inviterData } = await supabase
  .from("habit_partners")
  .select("*, habits(*)")
  .eq("inviter_id", userId);

const { data: partnerData } = await supabase
  .from("habit_partners")
  .select("*, habits(*)")
  .eq("partner_id", userId);
```

### Get Notifications

```typescript
const { data, error } = await supabase
  .from("notifications")
  .select("*")
  .eq("user_id", userId)
  .eq("read", false)
  .order("created_at", { ascending: false });
```

## Database Triggers

### Auto-generate Share Token

When a habit is set to `is_public = true`, a unique `share_token` is automatically generated.

**Trigger:** `set_share_token_trigger`
**Function:** `set_share_token()`

## Supabase Edge Functions

### `send-reminders`

**Purpose:** Send daily email reminders for habits with reminders enabled.

**Schedule:**
- Development: Every 1 minute (`* * * * *`)
- Production: Daily at 9 AM UTC (`0 9 * * *`)

**Logic:**
1. Fetch all users
2. For each user, fetch habits where `reminder_enabled = true`
3. Check if `reminder_time` matches current UTC hour
4. Send email via Supabase `sendEmail()` or Resend API

**Environment Variables:**
- `RESEND_API_KEY` (or email provider API key)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

## API Routes

### `GET /api/health`

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "service": "atomic-habits"
}
```

### `POST /api/notifications/test`

Test push notification endpoint (for development).

**Body:**
```json
{
  "subscription": { ... },
  "message": "Test notification"
}
```

## RLS Policy Summary

All tables have Row Level Security enabled with the following principles:

1. **User Isolation**: Users can only access their own data
2. **Habit Ownership**: Users can only access logs for habits they own
3. **Partner Relationships**: Users can only access relationships they're part of
4. **Public Sharing**: Public habits accessible via share_token (read-only)

See `supabase/migrations/complete_rls_policies.sql` for full policy definitions.

