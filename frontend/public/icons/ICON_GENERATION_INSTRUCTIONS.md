# PWA Icon Generation Instructions

## Required Icons

You need to create the following icon sizes for the PWA:

- 72x72px
- 96x96px
- 128x128px
- 144x144px
- 152x152px
- 192x192px (required)
- 384x384px
- 512x512px (required)

## Splash Screens

- 640x1136px (iPhone 5/SE)
- 750x1334px (iPhone 6/7/8)
- 1242x2208px (iPhone 6+/7+/8+)

## Quick Generation Options

### Option 1: Using Online Tools
1. Visit https://realfavicongenerator.net/ or https://www.pwabuilder.com/imageGenerator
2. Upload a 512x512px square icon
3. Generate all required sizes
4. Download and place in `/public/icons/`

### Option 2: Using ImageMagick (Command Line)
```bash
# Create a 512x512 base icon first, then:
convert icon-512x512.png -resize 192x192 icon-192x192.png
convert icon-512x512.png -resize 144x144 icon-144x144.png
# ... repeat for all sizes
```

### Option 3: Using Figma/Design Tools
1. Create a 512x512px design
2. Export at all required sizes
3. Save as PNG files in `/public/icons/`

## Icon Design Guidelines

- Use a simple, recognizable symbol
- Ensure it's readable at small sizes (72px)
- Use high contrast colors
- Consider the theme color (#6366f1 - indigo)
- Make it maskable (works with adaptive icons)

## Temporary Placeholder

For development, you can use a simple colored square or the Next.js logo temporarily.
The app will work without icons, but they're required for production PWA installation.

