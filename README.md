# MoodTune v2 — Mood-Based Music & Movie Recommender

An advanced, fully-working web app that detects your mood (text, voice, real facial expression) and recommends songs, movies, web series, wellness activities, and more. Built as a self-contained static site — no build tools, no API keys.

## How to run

1. Open the project folder.
2. Double-click `index.html` — it launches in your default browser.
3. For mic, camera, and face detection, use Chrome or Edge (Firefox also works for mic; face-api.js needs WebGL).
4. Allow microphone / camera permissions when prompted.

No Node.js, no installation, no API keys.

## What's new in v2

### Real facial emotion detection
- Uses **face-api.js** (loaded from CDN) with the `tinyFaceDetector` + `faceExpressionNet` models.
- Analyses 7 expressions (happy, sad, angry, fearful, disgusted, surprised, neutral) every 1.2 seconds.
- Maps expressions to MoodTune's 5 mood categories and shows live confidence %.
- All frames processed locally — nothing uploaded.

### Spotify integration
- Every song gets a **▶ Spotify** button that uses the `spotify:search:...` URI — it **opens your installed Spotify desktop app** with the search pre-filled.
- Featured **Spotify Playlist Embed** for each mood (playable in-app via iframe; no login required for ~30s previews).
- Web fallback (`open.spotify.com/search/...`) for anyone without the app installed.

### Wellness tools (all fully functional)
- **4-7-8 Breathing exercise** — animated breath circle, synced to inhale-4/hold-7/exhale-8 pattern with cycle counter.
- **Pomodoro timer** — 25m focus / 5m break with auto-switching, progress bar, toast notifications.
- **Meditation timer** — 3/5/10/15 min presets with countdown and finish notification.
- **Suggested activities** — mood-specific (dance for happy, walk for angry, breathing for stressed, etc.).

### Journal & analytics
- **Mood journal** — write free-text entries linked to the current mood, persisted locally.
- **Streak tracker** — counts consecutive days with at least one mood entry.
- **CSV export** — download your full mood history as a `.csv` file.
- **Clear / reset** — one-click erase for privacy.

### Search across catalogue
- Global search bar in the header — searches across all 200+ songs and 40+ titles.
- Grouped results (songs vs movies/series) with direct launch buttons.

### Profile & settings
- User profile modal — set your name, daily check-in time.
- **Browser notifications** — daily mood check-in reminders at your chosen time.
- Toggle premium tier directly from settings.
- Full data reset option.

### Jarvis voice assistant (upgraded)
- Floating chat panel with voice input (Web Speech API) and text chat.
- **Speech synthesis** — Premium tier reads Jarvis's replies aloud.
- Real-time mood re-detection and recommendation refresh.

### More features
- **Language filter** — filter music by English, Hindi, Punjabi, Korean, or Any.
- **Like / Save / Skip** on every song card — tracks your preferences.
- **Share library** — native Web Share API or clipboard copy.
- **Quote of the moment** — rotating inspirational quotes per mood.
- **8 genres** — Hollywood, Bollywood, Rap, Phonk, Pop, K-Pop, Punjabi, Classical.
- **5 mood categories** with colour-shifting hero section.
- **Dark / Light theme** toggle.
- **Responsive** — works on desktop, tablet, and mobile.
- **Freemium UI** — free tier (limited picks + ad slot) vs premium (unlimited + ad-free + Prime links + voice).
- **Toast system** for in-app feedback.

## File structure

```
Music App/
├── index.html   # HTML shell, styles, CDN script loaders
├── app.js       # Full React app (1100+ lines)
└── README.md    # This file
```

The split is intentional: keeps each file small enough to load quickly, and makes the code easier to read and extend.

## Tech stack

| Layer             | Tech                                          |
|-------------------|-----------------------------------------------|
| UI framework      | React 18 (CDN)                                |
| Styling           | Tailwind CSS (CDN, JIT)                       |
| JSX transpile     | Babel Standalone (in-browser)                 |
| Facial detection  | face-api.js 0.22.2 (TinyFaceDetector + FaceExpressionNet) |
| Speech-to-text    | Web Speech API (browser-native)               |
| Text-to-speech    | SpeechSynthesis API (browser-native)          |
| Camera            | `navigator.mediaDevices.getUserMedia`         |
| Notifications     | Notifications API                             |
| Persistence       | `localStorage` (mood history, saves, profile) |
| Music deep links  | Spotify URI scheme (`spotify:search:...`)     |
| Music embed       | Spotify playlist iframe                       |
| Video search      | TMDB / Netflix / Prime Video search URLs      |
| Charts            | Canvas 2D (native, no library)                |

## Spotify integration details

Two modes, both working without any API key or OAuth flow:

1. **Open in Spotify app** — uses the `spotify:search:<query>` URI. When clicked, your OS launches the installed Spotify desktop/mobile app, which opens its search with your query pre-filled.
2. **Featured playlist embed** — each mood maps to a real public Spotify playlist ID, rendered via the official `open.spotify.com/embed/playlist/<id>` iframe. ~30-second previews play directly in the page without any login.

The five mapped playlists:

| Mood     | Playlist                 | ID                          |
|----------|--------------------------|-----------------------------|
| Happy    | Happy Hits!              | 37i9dQZF1DXdPec7aLusmQ      |
| Sad      | Life Sucks               | 37i9dQZF1DX7qK8ma5wgG1      |
| Stressed | Peaceful Piano           | 37i9dQZF1DWZqd5JICZI0u      |
| Angry    | Rock Classics            | 37i9dQZF1DWXRqgorJj26U      |
| Neutral  | Today's Top Hits         | 37i9dQZF1DXcBWIGoYBM5M      |

For richer data (album art, preview URLs, audio features), you can register a free Spotify Developer account and use the **Client Credentials flow** to call the Web API with an app-only token.

## Extending for final submission

- Wire real **Spotify Web API** (Client Credentials) for album art and structured metadata.
- Wire **TMDB API v3** (free dev key) for poster thumbnails on movie cards.
- Replace the keyword lexicon with a **TensorFlow.js** sentiment model.
- Add backend (Node/Express or Flask) for cross-device sync.
- Integrate **Web Bluetooth** for heart-rate from wearables.
- Convert to a React Native / Capacitor app for true mobile deployment.

## Privacy

- Facial video frames never leave the device (face-api.js runs entirely in-browser with WebGL).
- Mood history, journal, and saved items are stored in `localStorage` — only on your device.
- Reset-all button clears every trace instantly.

## Credits

Built as an academic project prototype for *"Mood-Based Music and Movie Recommender"*.
Uses free and public services: face-api.js, Spotify public playlists, YouTube search, TMDB, Netflix search, Prime Video search.
