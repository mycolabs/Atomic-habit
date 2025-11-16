# Security Documentation

## Row Level Security (RLS) Overview

All Supabase tables have Row Level Security enabled to ensure users can only access their own data. RLS policies are enforced at the database level, providing an additional security layer beyond application-level checks.

## Table-by-Table Policy Explanation

### `habits` Table

**Policies:**

1. **Users can view their own habits**
   - `SELECT` policy: `auth.uid() = user_id`
   - Users can only see habits they created

2. **Users can create their own habits**
   - `INSERT` policy: `auth.uid() = user_id`
   - Users can only create habits for themselves

3. **Users can update their own habits**
   - `UPDATE` policy: `auth.uid() = user_id`
   - Users can only modify their own habits

4. **Users can delete their own habits**
   - `DELETE` policy: `auth.uid() = user_id`
   - Users can only delete their own habits

5. **Public can view shared habits**
   - `SELECT` policy: `is_public = true AND share_token IS NOT NULL`
   - Allows anonymous read access to publicly shared habits

### `habit_logs` Table

**Policies:**

1. **Users can view logs for their habits**
   - `SELECT` policy: Checks ownership via `habits.user_id = auth.uid()`
   - Users can only see logs for habits they own

2. **Users can create logs for their habits**
   - `INSERT` policy: Verifies habit ownership
   - Prevents users from logging completions for others' habits

3. **Users can update logs for their habits**
   - `UPDATE` policy: Verifies habit ownership
   - Users can only modify logs for their own habits

4. **Users can delete logs for their habits**
   - `DELETE` policy: Verifies habit ownership
   - Users can only delete logs for their own habits

### `habit_partners` Table

**Policies:**

1. **Users can view their own partner relationships**
   - `SELECT` policy: `auth.uid() = inviter_id OR auth.uid() = partner_id`
   - Users can see relationships where they are the inviter or partner

2. **Users can create partner invites**
   - `INSERT` policy: `auth.uid() = inviter_id`
   - Users can only create invites for themselves

3. **Users can update their own partner relationships**
   - `UPDATE` policy: `auth.uid() = inviter_id OR auth.uid() = partner_id`
   - Both inviter and partner can update the relationship

4. **Users can delete their own partner relationships**
   - `DELETE` policy: `auth.uid() = inviter_id OR auth.uid() = partner_id`
   - Either party can end the relationship

### `notifications` Table

**Policies:**

1. **Users can view their own notifications**
   - `SELECT` policy: `auth.uid() = user_id`
   - Users can only see notifications sent to them

2. **Users can create notifications for partners**
   - `INSERT` policy: Verifies partner relationship exists and is accepted
   - Partners can send notifications to each other

3. **Users can update their own notifications**
   - `UPDATE` policy: `auth.uid() = user_id`
   - Users can mark their notifications as read

4. **Users can delete their own notifications**
   - `DELETE` policy: `auth.uid() = user_id`
   - Users can delete their own notifications

## Security Best Practices

### 1. Always Use RLS

Never disable RLS, even for admin operations. Use service role key only in secure server-side contexts.

### 2. Validate User Input

Always validate and sanitize user input before database operations:

```typescript
if (!email || !email.includes("@")) {
  throw new Error("Invalid email");
}
```

### 3. Use Parameterized Queries

Supabase client automatically parameterizes queries, but be careful with dynamic values:

```typescript
// ✅ Good
const { data } = await supabase
  .from("habits")
  .select("*")
  .eq("user_id", userId);

// ❌ Bad - Never do this
const query = `SELECT * FROM habits WHERE user_id = '${userId}'`;
```

### 4. Secure Environment Variables

Never expose service role keys or secrets in client-side code. Use `NEXT_PUBLIC_` prefix only for public variables.

### 5. Rate Limiting

API routes are rate-limited in middleware to prevent abuse:

```typescript
// 100 requests per minute per IP
if (!rateLimit(ip, 100, 60000)) {
  return NextResponse.json({ error: "Too many requests" }, { status: 429 });
}
```

### 6. Security Headers

Security headers are set in middleware and `vercel.json`:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`

### 7. Session Management

- Sessions stored in HTTP-only cookies
- Automatic session refresh via Supabase client
- Secure logout clears all session data

### 8. Error Handling

Never expose sensitive information in error messages:

```typescript
// ✅ Good
catch (error) {
  logger.error("Database error:", error);
  return { error: "Something went wrong" };
}

// ❌ Bad
catch (error) {
  return { error: error.message }; // May expose sensitive info
}
```

## Testing RLS Policies

To test RLS policies:

1. Create a test user account
2. Create data as that user
3. Try to access data as a different user
4. Verify access is denied

## Common Security Issues

### Issue: Users Can See Others' Data

**Solution:** Ensure RLS policies check `auth.uid()` matches `user_id` or ownership.

### Issue: Public Data Leakage

**Solution:** Use `is_public` flag and `share_token` for public sharing, not direct user_id access.

### Issue: SQL Injection

**Solution:** Always use Supabase client methods, never raw SQL with user input.

### Issue: CSRF Attacks

**Solution:** Use SameSite cookies and verify origin headers.

## Migration Checklist

When adding new tables:

1. ✅ Enable RLS: `ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;`
2. ✅ Create SELECT policy for user's own data
3. ✅ Create INSERT policy with `WITH CHECK`
4. ✅ Create UPDATE policy with `USING` and `WITH CHECK`
5. ✅ Create DELETE policy with `USING`
6. ✅ Test policies with different users
7. ✅ Document policies in this file

## Reporting Security Issues

If you discover a security vulnerability:

1. **Do not** create a public issue
2. Email security concerns privately
3. Include steps to reproduce
4. Wait for confirmation before disclosing

