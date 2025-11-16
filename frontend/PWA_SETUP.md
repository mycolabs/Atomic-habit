# PWA Setup Guide

## Overview
The Atomic Habits app is now a Progressive Web App (PWA) that can be installed on devices and works offline.

## Features Implemented

✅ **Manifest.json** - App metadata and icons  
✅ **Service Worker** - Caching and offline support  
✅ **Install Prompt** - User-friendly installation  
✅ **Offline Page** - Graceful offline fallback  
✅ **Cache Strategies** - Optimized caching for performance  

## Files Created

1. `public/manifest.json` - PWA manifest configuration
2. `public/service-worker.js` - PWA service worker with caching
3. `public/icons/ICON_GENERATION_INSTRUCTIONS.md` - Icon creation guide
4. `app/offline/page.tsx` - Offline fallback page
5. `components/PWAInstallPrompt.tsx` - Install prompt component

## Files Modified

1. `app/layout.tsx` - Added manifest link and meta tags
2. `components/ServiceWorkerRegistration.tsx` - Updated for PWA service worker
3. `app/dashboard/page.tsx` - Added install prompt
4. `next.config.ts` - Added PWA headers
5. `app/globals.css` - Added animations

## Required: Generate Icons

**IMPORTANT:** You need to create icon files before the PWA can be installed.

### Quick Setup:

1. **Create a 512x512px icon** (square, PNG format)
2. **Generate all sizes** using one of these tools:
   - https://realfavicongenerator.net/
   - https://www.pwabuilder.com/imageGenerator
   - https://www.pwabuilder.com/imageGenerator

3. **Place icons in `/public/icons/`**:
   - icon-72x72.png
   - icon-96x96.png
   - icon-128x128.png
   - icon-144x144.png
   - icon-152x152.png
   - icon-192x192.png ⚠️ **Required**
   - icon-384x384.png
   - icon-512x512.png ⚠️ **Required**

### Temporary Solution:

For development/testing, you can:
1. Use the placeholder SVG in `public/icons/icon-placeholder.svg`
2. Convert it to PNG at required sizes
3. Or use a simple colored square temporarily

## Testing PWA

### 1. Test Installation

1. Build the app: `npm run build`
2. Start production server: `npm start`
3. Open in Chrome/Edge
4. Look for install prompt or browser install button
5. Click "Install" to add to home screen

### 2. Test Offline Mode

1. Open DevTools → Network tab
2. Enable "Offline" mode
3. Navigate to different pages
4. Verify cached pages load
5. Verify offline page shows for uncached pages

### 3. Test Service Worker

1. Open DevTools → Application tab
2. Check Service Workers section
3. Verify service worker is registered
4. Check Cache Storage for cached assets
5. Test "Update on reload" option

## Cache Strategies

### Static Assets (Cache-First)
- CSS, JS, images, fonts
- Cached immediately on install
- Served from cache when available

### API Calls (Network-First)
- Supabase API calls
- Tries network first
- Falls back to cache if offline

### HTML Pages (Network-First with Fallback)
- Dashboard, habits pages
- Tries network first
- Falls back to cached version
- Shows offline page if not cached

## Browser Support

✅ Chrome/Edge (Desktop & Mobile)  
✅ Firefox (Desktop & Mobile)  
✅ Safari (iOS 11.3+)  
✅ Samsung Internet  

## Production Checklist

- [ ] Generate all required icon sizes
- [ ] Test installation on mobile device
- [ ] Test offline functionality
- [ ] Verify service worker caching
- [ ] Test on multiple browsers
- [ ] Update manifest.json with production URLs
- [ ] Verify HTTPS is enabled (required for PWA)

## Troubleshooting

### Install button not showing:
- Verify HTTPS is enabled
- Check manifest.json is accessible
- Verify icons exist (192x192 and 512x512 required)
- Check browser console for errors

### Service worker not registering:
- Check browser console for errors
- Verify service-worker.js is accessible
- Ensure HTTPS (required for service workers)
- Clear browser cache and try again

### Offline mode not working:
- Verify service worker is active
- Check Cache Storage in DevTools
- Ensure assets are being cached
- Check network tab for failed requests

## Next Steps

1. **Create proper icons** - Design and generate all icon sizes
2. **Test on devices** - Test installation on real mobile devices
3. **Optimize caching** - Fine-tune cache strategies if needed
4. **Add offline queue** - Implement offline action queue for habit logs
5. **Update manifest** - Add screenshots and categories for app stores

## Resources

- [PWA Checklist](https://web.dev/pwa-checklist/)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [Next.js PWA Guide](https://nextjs.org/docs/app/building-your-application/configuring/progressive-web-apps)

