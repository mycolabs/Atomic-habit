# Frontend Development Guide

## How Pages Are Structured

### App Router Structure

Next.js 16 uses the App Router. Pages are defined in the `app/` directory:

```
app/
├── page.tsx              # Home page (redirects)
├── layout.tsx            # Root layout
├── dashboard/
│   └── page.tsx          # Dashboard page
└── habits/
    ├── page.tsx          # Habits list
    └── [id]/
        └── page.tsx      # Dynamic route
```

### Page Components

All pages are Server Components by default. Use `"use client"` directive for client-side interactivity:

```typescript
"use client";

import { useState } from "react";

export default function MyPage() {
  // Client-side logic here
}
```

## How to Add New Components

### 1. Create Component File

Create a new file in `components/`:

```typescript
// components/MyComponent.tsx
"use client";

import { Button } from "@/components/ui/button";

export default function MyComponent() {
  return <Button>Click me</Button>;
}
```

### 2. Use shadcn/ui Components

Always use shadcn/ui components for consistency:

```typescript
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
```

### 3. Follow Design System

- Use gradient colors: `from-indigo-600 via-purple-600 to-pink-600`
- Use consistent spacing: `space-y-4`, `gap-2`, etc.
- Use Tailwind utility classes
- Follow existing component patterns

## How to Modify Theme

### Colors

Colors are defined in `app/globals.css` using CSS variables:

```css
:root {
  --indigo-600: #4f46e5;
  --purple-600: #9333ea;
  --pink-600: #db2777;
}
```

### Gradients

Standard gradient pattern:

```tsx
className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"
```

### Dark Mode

Dark mode is handled by `next-themes` via `ThemeProvider`:

```tsx
<ThemeProvider
  attribute="class"
  defaultTheme="system"
  enableSystem
>
```

## Component Patterns

### Data Fetching

```typescript
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function MyPage() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data, error } = await supabase
        .from("table")
        .select("*");
      
      if (error) {
        console.error(error);
      } else {
        setData(data);
      }
      setIsLoading(false);
    }
    
    fetchData();
  }, []);

  if (isLoading) return <div>Loading...</div>;
  
  return <div>{/* Render data */}</div>;
}
```

### Error Handling

Always wrap Supabase calls in try-catch:

```typescript
try {
  const { data, error } = await supabase.from("habits").select("*");
  if (error) throw error;
  // Handle success
} catch (error) {
  console.error("Error:", error);
  // Show error to user
}
```

### Form Handling

```typescript
const [email, setEmail] = useState("");

async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  // Handle form submission
}

<form onSubmit={handleSubmit}>
  <Input
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
  <Button type="submit">Submit</Button>
</form>
```

## Styling Guidelines

### Use Tailwind Classes

```tsx
<div className="flex items-center justify-between gap-4 p-4">
```

### Use shadcn/ui Variants

```tsx
<Button variant="gradient" size="lg">
  Click me
</Button>
```

### Responsive Design

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
```

## Best Practices

1. **Always validate user input** before submitting to Supabase
2. **Handle loading states** for better UX
3. **Show error messages** to users
4. **Use TypeScript** for type safety
5. **Follow existing patterns** for consistency
6. **Test on mobile** - responsive design is crucial
7. **Use dynamic imports** for heavy components
8. **Optimize images** with Next.js Image component

## Common Utilities

### Supabase Client

```typescript
import { supabase } from "@/lib/supabaseClient";
```

### Analytics

```typescript
import { trackEvent } from "@/lib/analytics";

trackEvent("button_clicked", { button: "submit" });
```

### Logger

```typescript
import { logger } from "@/lib/logger";

logger.info("User logged in");
logger.error("Error occurred", error);
```

### Toast Notifications

```typescript
import { useToast } from "@/components/ui/toast";

const { addToast } = useToast();
addToast("Success!", "success");
```

