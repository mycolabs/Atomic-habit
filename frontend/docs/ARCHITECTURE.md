# Architecture Documentation

## Folder Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth-related pages
│   │   ├── login/
│   │   └── page.tsx
│   ├── dashboard/                # Main dashboard
│   │   └── page.tsx
│   ├── habits/                   # Habit management
│   │   ├── page.tsx              # List all habits
│   │   └── [id]/                 # Individual habit
│   │       ├── page.tsx          # Habit details
│   │       └── insights/         # Habit insights
│   │           └── page.tsx
│   ├── analytics/                # Analytics dashboard
│   │   └── page.tsx
│   ├── partners/                 # Accountability partners
│   │   ├── page.tsx
│   │   └── [habitId]/           # Group streaks
│   │       └── page.tsx
│   ├── profile/                  # User profile
│   │   └── page.tsx
│   ├── share/                    # Public sharing
│   │   └── [token]/
│   │       └── page.tsx
│   ├── api/                      # API routes
│   │   ├── health/              # Health check
│   │   └── notifications/       # Notification API
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home/redirect page
│   ├── error.tsx                # Error boundary
│   ├── not-found.tsx            # 404 page
│   └── globals.css              # Global styles
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   ├── partner/                 # Partner components
│   │   ├── InvitePartnerDialog.tsx
│   │   ├── ShareHabitDialog.tsx
│   │   └── PartnerCard.tsx
│   ├── insights/                # Insights components
│   │   ├── InsightsSummary.tsx
│   │   ├── TrendChart.tsx
│   │   └── TimelineList.tsx
│   ├── Navbar.tsx
│   ├── ErrorBoundary.tsx
│   └── AnalyticsScripts.tsx
├── lib/                         # Utility libraries
│   ├── supabaseClient.ts        # Supabase client
│   ├── analytics.ts             # Analytics helpers
│   ├── logger.ts                # Logging utility
│   ├── monitor.ts               # Monitoring helpers
│   ├── partnerHelpers.ts        # Partner utilities
│   ├── insightsHelpers.ts      # Insights calculations
│   ├── dashboardHelpers.ts     # Dashboard utilities
│   └── streakCalculator.ts     # Streak calculations
├── supabase/                    # Supabase configuration
│   ├── migrations/             # Database migrations
│   │   ├── add_reminder_fields.sql
│   │   ├── add_social_features.sql
│   │   └── complete_rls_policies.sql
│   └── functions/              # Edge functions
│       └── send-reminders/
│           └── index.ts
├── public/                      # Static assets
│   ├── icons/                  # PWA icons
│   ├── manifest.json           # PWA manifest
│   └── service-worker.js       # Service worker
└── docs/                       # Documentation
    ├── README.md
    ├── ARCHITECTURE.md
    ├── API.md
    ├── FRONTEND_GUIDE.md
    └── SECURITY.md
```

## Data Flow

### Authentication Flow

```
User → Login Page → Supabase Auth → Session Cookie → Middleware → Protected Routes
```

1. User enters credentials on `/login`
2. `supabase.auth.signInWithPassword()` authenticates
3. Session stored in HTTP-only cookie
4. Middleware checks session for protected routes
5. Redirects to `/dashboard` on success

### Habit Creation Flow

```
User Input → AddHabitModal → Supabase Insert → RLS Policy Check → Database → UI Update
```

1. User fills form in `AddHabitModal`
2. Component calls `supabase.from("habits").insert()`
3. RLS policy verifies `user_id` matches `auth.uid()`
4. Habit created in database
5. UI updates via React state

### Habit Completion Flow

```
User Clicks Complete → handleComplete() → Supabase Insert → Streak Calculation → UI Update
```

1. User clicks "Complete" button
2. `handleComplete()` inserts into `habit_logs`
3. RLS ensures user owns the habit
4. Streak recalculated via `streakCalculator.ts`
5. Dashboard/habit card updates

## Auth Flow

### Session Management

- **Storage**: HTTP-only cookies (via Supabase SSR)
- **Validation**: Middleware checks session on every request
- **Refresh**: Automatic via Supabase client
- **Logout**: `supabase.auth.signOut()` clears session

### Protected Routes

Protected routes are defined in `middleware.ts`:
- `/dashboard`
- `/habits`
- `/analytics`
- `/partners`
- `/profile`

Unauthenticated users are redirected to `/login` with a `redirect` query parameter.

## Notification Flow

### Email Reminders

1. **Cron Job**: Supabase Edge Function `send-reminders` runs daily
2. **Query**: Fetches users with `reminder_enabled = true`
3. **Filter**: Matches `reminder_time` with current UTC hour
4. **Send**: Uses Supabase `sendEmail()` or Resend API
5. **Log**: Errors logged to Supabase logs

### Browser Notifications

1. **Permission**: User grants notification permission
2. **Service Worker**: `/public/service-worker.js` registered
3. **Subscription**: Push subscription stored (future feature)
4. **Trigger**: API route `/api/notifications/test` sends notification
5. **Display**: Service worker shows browser notification

## Component Hierarchy

```
RootLayout
├── ThemeProvider
│   ├── AnalyticsScripts
│   ├── ServiceWorkerRegistration
│   ├── ToastProvider
│   │   ├── ErrorBoundary
│   │   │   ├── Navbar
│   │   │   └── Main
│   │   │       └── Page Components
```

## State Management

- **Local State**: React `useState` for component-level state
- **Server State**: Supabase queries with React Query (future enhancement)
- **Global State**: Context API for toast notifications
- **URL State**: Next.js router for navigation state

## Performance Optimizations

- **Code Splitting**: Dynamic imports for heavy components
- **Image Optimization**: Next.js Image component
- **Caching**: Service worker for static assets
- **Lazy Loading**: Components loaded on demand
- **Font Optimization**: Next.js font optimization

## Security Measures

- **RLS**: Row Level Security on all tables
- **CSRF Protection**: SameSite cookies
- **XSS Protection**: React's built-in escaping
- **Rate Limiting**: Middleware-based rate limiting
- **Security Headers**: Set in middleware and vercel.json

