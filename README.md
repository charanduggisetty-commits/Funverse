# Funverse — The World of Entertainment

A child-friendly, safe, multilingual learning & entertainment web app (Next.js App Router, TypeScript, Tailwind CSS, Three.js / React Three Fiber) ready to deploy directly on **Vercel** and packed into **≤100 files** for easy GitHub uploads!

## Features
- **3D Talking Fox (`/foxy`)** — Interactive Pixar-inspired 3D fox in a sunlit enchanted forest clearing with eye-tracking, blinking, tail wag, lip-sync, Jump, 360° Barrel Roll, Dance (3 beats), Singing (3 songs with Verse + Chorus), crystal-clear on-device Echo Me, 25 Animal Truths across 5 languages, Forest Music, and **50 real studio Female & Male neural MP3 clips**.
- **52 Moral Stories (`/stories`)** — In Telugu, Hindi, English, Tamil & Malayalam with auto-playing studio female MP3 recordings, clear female fallback voice, speed control (`0.5x`, `1.0x`, `1.5x`), 8 non-repeating funny clips, and story quizzes.
- **Play Zone (`/play`)** — 32 crazy & calm games (Star Blaster, Happy Fishing, Block Craft, Dino Jump, Berry Snake, Rainbow Bricks, Maze, Jigsaw, Memory, Balloon Breathing & more) with background music & cheer-up clips.
- **Musical World (`/music`)** — 50 fun rhymes with **2m / 3m / 5m** melodious sing-along loops, **Verse + Chorus**, 10 real studio **Female** MP3 rhymes, piano, xylophone, drums & beat recorder.
- **Quizzes (`/quizzes`)** — Easy → Medium → Hard → Expert levels, dashboard (XP, stars, accuracy, streak), verified maths checks, NASA/NCERT citations, and 7 safe playable voice reaction clips.
- **Space Explorer (`/space`)** — Interactive Sun, Moon & 8 planets with peaceful Story + General Knowledge narration, NASA/ISRO sources, and space music.
- **Paint & Draw (`/paint`)** — Tap-to-colour pictures & free drawing sheets with brush, marker, spray, eraser, undo, and PNG download.
- **Unlimited Word Translator & Casio Calculator (`/tools`)** — Translates **any word or short phrase** across 5 languages with live English dictionary definitions + 40-word offline wordbook + retro Casio calculator.
- **24 Collectible Stickers & Gifts** — Animals, Plants, Flowers & Simple Gadgets unlocked across Quizzes, 3D Fox, Music, Space, Paint & Tools.
- **Secured Parents Corner (`/parents`)** — Protected by server-side `scrypt` password hashing, `HttpOnly` `SameSite=Strict` cookies, CSRF protection, rate limiting, and lockout after failed attempts. Shows stars, stories watched, games played, quiz stats, badges & stickers.

## Upload to GitHub (≤100 Files!)
All 99 audio MP3s are losslessly packed into **4 small JSON packs** (`public/audio/*_pack.json`), keeping the entire repository at **97 files** — **under GitHub's 100-file web upload limit!**

### Option A — Drag & Drop on GitHub Web (No Git Needed)
1. Create a new repository on [github.com/new](https://github.com/new).
2. Click **uploading an existing file**.
3. Select everything in this folder **EXCEPT `node_modules` and `.next`**.
4. Commit directly to `main`.

### Option B — Push via Git CLI (if Git is installed)
```bash
git init
git add .
git commit -m "Initial commit: Funverse (<=100 files)"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Framework Preset is auto-detected as **Next.js**.
3. (Optional) Add environment variables in **Settings → Environment Variables**:
   - `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` or `GEMINI_API_KEY` (optional — built-in safe offline responders work immediately!)
   - `SARVAM_API_KEY` / `AZURE_SPEECH_KEY` / `GOOGLE_TTS_API_KEY` (optional — studio MP3 packs + browser voices work out of the box!)
   - `PARENT_PASSWORD_HASH` / `PARENT_SESSION_SECRET` (optional for fixed production parent login)
4. Click **Deploy**!

## Local Development
```bash
npm install
npm run typecheck
npm test
npm run build
npm start
```
