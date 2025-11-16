# Social Features & Accountability Partners Setup Guide

## Overview
This guide explains the social features and accountability partner system implementation for the Atomic Habits app.

## Features Implemented

### ✅ 1. Habit Sharing
- **Public Dashboard**: `/share/[token]` - Read-only analytics and streaks
- **Share Dialog**: Toggle public sharing and copy share link
- **Secure Tokens**: Unique share tokens for each habit

### ✅ 2. Accountability Partners
- **Invite System**: Invite partners via email
- **Partner Management**: View and manage all partners
- **Partner Dashboard**: `/partners` - Central hub for all partners

### ✅ 3. Group Streaks
- **Group Streak Page**: `/partners/[habitId]` - Combined streak visualization
- **Leaderboard**: Ranked by current streak
- **Group Stats**: Total streak, average streak, member count

### ✅ 4. Nudges & Encouragement
- **Send Nudges**: Remind partners to complete habits
- **Send Encouragement**: Motivate partners
- **Notifications**: Stored in notifications table

### ✅ 5. Profile Integration
- **Partner List**: Shows linked partners in profile
- **Quick Access**: Link to full partners dashboard

## Database Schema

### Required Tables

Run the migration file: `supabase/migrations/add_social_features.sql`

**Tables Created:**
1. `habit_partners` - Stores partner relationships
2. `notifications` - Stores nudges and encouragement

**Columns Added to `habits`:**
- `is_public` (BOOLEAN) - Whether habit is publicly shareable
- `share_token` (TEXT) - Unique token for public sharing

## Files Created

### Database & Helpers
1. `supabase/migrations/add_social_features.sql` - Database migration
2. `lib/partnerHelpers.ts` - Partner utility functions

### Components
3. `components/partner/InvitePartnerDialog.tsx` - Invite partner dialog
4. `components/partner/ShareHabitDialog.tsx` - Share habit dialog
5. `components/partner/PartnerCard.tsx` - Partner card with actions

### Pages
6. `app/share/[token]/page.tsx` - Public habit sharing page
7. `app/partners/page.tsx` - Partners dashboard
8. `app/partners/[habitId]/page.tsx` - Group streak page

## Files Modified

1. `app/habits/[id]/page.tsx` - Added Share and Invite Partner buttons
2. `components/Navbar.tsx` - Added Partners link
3. `app/profile/page.tsx` - Added partners section

## Setup Instructions

### Step 1: Run Database Migration

Execute the SQL migration in Supabase SQL Editor:

```sql
-- See: frontend/supabase/migrations/add_social_features.sql
```

This creates:
- `habit_partners` table with RLS policies
- `notifications` table with RLS policies
- Adds `is_public` and `share_token` to `habits` table
- Creates triggers for auto-generating share tokens

### Step 2: Verify RLS Policies

The migration includes secure RLS policies:
- Users can only view their own partner relationships
- Users can only create invites for their own habits
- Users can only view their own notifications
- Public sharing only works with valid share_token

### Step 3: Test Features

1. **Share a Habit:**
   - Go to any habit detail page
   - Click "Share" button
   - Toggle public sharing ON
   - Copy the share link
   - Open link in incognito/private window

2. **Invite a Partner:**
   - Go to habit detail page
   - Click "Invite Partner"
   - Enter partner email
   - Send invitation

3. **View Partners:**
   - Navigate to `/partners`
   - See all partners and notifications
   - Send nudges/encouragement

4. **Group Streak:**
   - From partners page, click on a habit
   - View group streak leaderboard

## Security Features

✅ **RLS Policies**: All tables have Row Level Security enabled
✅ **Token-Based Sharing**: Public sharing uses unique tokens
✅ **User Isolation**: Users can only access their own data
✅ **Partner Verification**: Partners must accept invites
✅ **No Cross-User Leaks**: Strict RLS prevents data leaks

## UI Features

- **Share Dialog**: Toggle public sharing, copy link
- **Invite Dialog**: Email input with validation
- **Partner Cards**: Avatar, email, status badge, action buttons
- **Notifications**: Unread count, mark as read
- **Group Streak**: Leaderboard with rankings
- **Profile Integration**: Quick partner overview

## API Functions

### Partner Helpers (`lib/partnerHelpers.ts`)
- `getHabitPartners()` - Get partners for a habit
- `getUserPartners()` - Get all partners for a user
- `invitePartner()` - Send partner invitation
- `acceptPartnerInvite()` - Accept invitation
- `sendNudge()` - Send nudge/encouragement
- `getNotifications()` - Get user notifications
- `markNotificationRead()` - Mark notification as read

## Usage Examples

### Invite a Partner
```typescript
const result = await invitePartner(habitId, "partner@example.com", supabase);
if (result.success) {
  // Invitation sent
}
```

### Send a Nudge
```typescript
const result = await sendNudge(
  habitId,
  partnerId,
  "nudge",
  "Custom message",
  supabase
);
```

### Get Partners
```typescript
const partners = await getUserPartners(userId, supabase);
```

## Next Steps (Optional Enhancements)

1. **Email Notifications**: Send actual emails when invites/nudges are sent
2. **Real-time Updates**: Use Supabase Realtime for live notifications
3. **Partner Chat**: Add messaging between partners
4. **Group Challenges**: Create group-wide challenges
5. **Achievement Badges**: Award badges for group milestones

## Troubleshooting

### Share link not working:
- Verify `is_public` is true
- Check `share_token` exists
- Ensure RLS policy allows public read

### Partner invite not showing:
- Check `habit_partners` table
- Verify RLS policies
- Check partner email matches their account

### Notifications not appearing:
- Verify notification was created
- Check RLS policies
- Ensure user_id matches current user

All social features are implemented and ready for use! 🎉

