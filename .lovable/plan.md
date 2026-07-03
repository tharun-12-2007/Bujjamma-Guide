# Bujjamma Guide — Build Plan

A mobile-optimized assistance app for everyday users, elderly, and beginners. Voice-first, emergency-ready, with a nearby places guide (30 km radius).

## Important note on "Android app"

Lovable builds **mobile-optimized web apps** (PWA), not native Android `.apk` files. The result will:
- Look and feel like a native app on phones
- Be installable to the home screen (Add to Home Screen / PWA)
- Use the phone's mic, GPS, and notifications via the browser
- Work on any Android or iOS device

If you truly need a Play Store `.apk`, the web app can later be wrapped with Capacitor — but that's a separate step. Confirm if web-app/PWA is OK before we start.

---

## Screens

```
Home (Dashboard)
 ├── Voice Help
 ├── Emergency (SOS)
 ├── Offline Guide
 ├── Mood Support
 ├── Event Alerts
 ├── Nearby Places (30 km)
 └── Settings
```

## Feature breakdown

**1. Home dashboard** — 6–7 large rounded cards, big icons, soft warm colors (cream/terracotta), large tap targets for elderly users.

**2. Voice Help**
- Mic button using browser Web Speech API
- Recognized commands: "Open Emergency", "Open Settings", "Read Alerts", "Help Me", "Nearby Places"
- Text-to-speech reads back responses (English + Telugu)

**3. Emergency (SOS)**
- Big red SOS button
- Actions: call saved contact (`tel:` link), send SMS with location (`sms:` link), share live location
- Emergency contact stored locally + in Cloud database

**4. Offline Guide**
- Static cards cached for offline use (service worker / PWA)
- Categories: Health tips, Safety tips, Emergency help, Daily guidance
- Editable content stored in Cloud database, cached on first visit

**5. Mood Support**
- 4 mood cards: Happy, Sad, Stressed, Angry
- Each shows a rotating motivational message (multilingual)

**6. Event Alerts**
- Notification-style cards listing alerts/reminders
- Stored in Cloud database, optional browser push notifications

**7. Nearby Places (30 km)** — your place-guiding feature
- Uses device GPS + Google Maps Platform
- Returns only results within a 30 km radius
- Categories: hospitals, pharmacies, food, transport, police
- Tap → place details + "Get Directions"

**8. Settings**
- Language toggle: English / Telugu
- Voice control on/off
- Manage emergency contact
- Text size (accessibility)

## Tech stack

- **Frontend:** React + Tailwind, mobile-first, PWA-enabled
- **Design tokens:** Warm editorial palette (`#faf8f5`, `#f0ebe3`, `#c4654a`, `#2d2d2d`), large rounded buttons, soft shadows, smooth animations
- **Voice:** Browser Web Speech API (recognition + synthesis) — no extra cost
- **Maps & places:** Google Maps Platform connector (already supported in Lovable)
- **Backend:** Lovable Cloud — database (emergency contact, alerts, offline guide content, mood messages), auth (optional), storage
- **i18n:** Simple translation dictionary (English + Telugu)
- **Offline:** Service worker caches the Offline Guide content

## Build order (suggested, small steps)

1. Design system + home dashboard layout
2. Settings page (language, emergency contact)
3. Emergency SOS flow
4. Mood Support
5. Offline Guide (with PWA caching)
6. Event Alerts
7. Nearby Places (Google Maps connector, 30 km filter)
8. Voice command layer wired across all screens
9. Telugu translations + final polish

## Open questions before I start

1. **PWA web app is OK, right?** (vs. needing a real Android `.apk`)
2. **Login required?** Or fully open / device-local only?
3. **Push notifications for Event Alerts** — yes or skip for v1?
4. **Who writes Telugu translations** — should I use AI to draft them, or will you provide them?

Reply with answers (or just "go") and I'll start building step 1.
