# Atomic Habits - Documentation

## Overview

Atomic Habits is a modern web application for tracking daily habits, building consistency, and achieving personal goals. Built with Next.js 16, Supabase, and TypeScript.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: TailwindCSS + shadcn/ui
- **Deployment**: Vercel
- **PWA**: Service Worker + Manifest

## Installation

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL`
   - `NEXT_PUBLIC_GA_ID` (optional)
   - `NEXT_PUBLIC_PIXEL_ID` (optional)

4. **Set up Supabase database**
   - Run migrations in `supabase/migrations/`:
     - `add_reminder_fields.sql`
     - `add_social_features.sql`
     - `complete_rls_policies.sql`

5. **Run development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

## Running Instructions

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Deployment

### Vercel (Recommended)

1. Push code to GitHub/GitLab
2. Import project in Vercel
3. Add environment variables
4. Deploy

The `vercel.json` file is pre-configured with:
- Security headers
- PWA support
- Health check endpoint

### Environment Variables for Production

Ensure all variables from `.env.example` are set in your deployment platform.

## Screenshots

### Dashboard
![Dashboard](./screenshots/dashboard.png)

### Habits List
![Habits](./screenshots/habits.png)

### Analytics
![Analytics](./screenshots/analytics.png)

## Features

- ✅ Habit tracking with streaks
- ✅ Daily completion logging
- ✅ Analytics dashboard
- ✅ Social features (sharing, partners)
- ✅ Email reminders
- ✅ Browser notifications
- ✅ PWA support
- ✅ Dark mode
- ✅ Responsive design

## Project Structure

```
frontend/
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Main dashboard
│   ├── habits/            # Habit management
│   ├── analytics/         # Analytics dashboard
│   ├── partners/          # Accountability partners
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── partner/          # Partner-related components
├── lib/                   # Utility functions
├── supabase/             # Supabase configs
│   ├── migrations/       # Database migrations
│   └── functions/        # Edge functions
└── public/               # Static assets
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License

## Support

For issues and questions, visit our [contact page](/contact) or check the [documentation](./ARCHITECTURE.md).

