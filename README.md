# Magic Sorting Garden

A colourful, fully playable 3D educational sorting game for children aged **4–8 years**, built with **HTML, CSS, JavaScript, and Three.js**.

## How to Run Locally

1. **Direct Open**: Double-click `index.html` to launch it in Chrome, Edge, Firefox, or Safari.
   *(Uses classic `<script>` tags with Three.js r147 from CDN, so it works over both `file://` and `http://`.)*
2. **Optional Local Server**:
   - VS Code Live Server extension (`Open with Live Server`), or
   - `python -m http.server 8000` and open `http://localhost:8000`
3. **Offline Use**: If you want to play with no internet connection, download `three.min.js` (r147) and save it as `vendor/three.min.js` — the app automatically checks that path as a fallback.

## Controls

- **Drag & Drop** (mouse or touchscreen): Grab any 3D object and drop it into the matching basket.
- **Tap-to-Sort** (great for tablets & phones): Tap an object to select it, then tap the matching basket (or its label plaque).
- **💡 Hint Button**: Ask Bunny to wiggle an item and give a friendly clue.
- **🔈 Repeat Voice**: Tap the speaker button in the speech bubble to hear the instruction again.

## Getting a Real Human Voice

The game runs 100% locally with no backend or paid API keys, so speech uses your browser's built-in voice engine by default:

1. **Best free instant option (no setup)**: Open `index.html` in **Microsoft Edge** and choose a **`★ Natural`** voice (such as *Ana*, *Aria*, *Jenny*, or *Swara* for Hindi) inside **Settings → 🎙️ Voice Style**. These are deep-learning neural voices that sound very close to a real human.
   - On **macOS / iOS Safari**, *Ava (Enhanced)*, *Samantha*, or *Zoe* also sound very warm and natural.
2. **Optional custom human MP3 clips**: `js/audio.js` also exposes `GG.Audio.playRealClip(key, lang)` so you can drop real recorded (or ElevenLabs / OpenAI TTS / `edge-tts` generated) `.mp3` files into `audio/<lang>/<key>.mp3` if you want studio voice-actor recordings.

## All 15 Playable Levels

| Level | Title | Baskets | Items |
|------:|-------|--------:|------:|
| 1 | Fruits vs Vegetables | 2 | 8 |
| 2 | Animals vs Birds | 2 | 8 |
| 3 | Flowers vs Trees | 2 | 8 |
| 4 | Land vs Water Animals | 2 | 8 |
| 5 | Living vs Non-Living | 2 | 8 |
| 6 | Healthy vs Junk Food | 2 | 8 |
| 7 | Domestic vs Wild Animals | 2 | 8 |
| 8 | Shape Sorting | 3 | 9 |
| 9 | Colour Sorting | 3 | 9 |
| 10 | Land, Water & Air Vehicles | 3 | 9 |
| 11 | Farm Objects Sorting | 3 | 9 |
| 12 | Natural vs Man-Made | 2 | 10 |
| 13 | Day vs Night Objects | 2 | 10 |
| 14 | Waste & Recycling | 3 | 9 |
| 15 | Grand Master Challenge | 4 | 10 |

## Features

- Animated 3D garden with grass, hills, trees, flowers, picket fence, clouds, butterflies, and soaring birds.
- Progressive garden upgrades as stars are earned (tulip beds, lily pond, lantern posts, extra butterflies, giant rainbow, fireflies, cherry blossom trees, golden archway, and Bunny's golden crown).
- Animated 3D mascot **Bunny** with blinking eyes, waving arms, hopping cheers, thoughtful tilts, speech bubbles, and Web Speech API voice instructions.
- Procedural Web Audio marimba music box soundtrack and playful sound effects (with mute toggle and individual Settings controls).
- 3-star scoring per level, 8 achievement badges, 15 collectible treasures, level unlocking, and `localStorage` save progress.
- Responsive camera & basket layout for laptops, tablets, and mobile phones (including portrait mode).

## Project Structure

- `index.html` — Main HTML layout, menus, HUD, modals, and script loader
- `css/styles.css` — Playful, responsive kid-friendly styling
- `js/progress.js` — `localStorage` save manager, stars, badges, collectibles, garden milestones, settings
- `js/audio.js` — Procedural Web Audio music, sound effects, and Web Speech voice instructions
- `js/levels.js` — Complete definitions for all 15 levels, hints, badges, and treasures
- `js/models.js` — Procedural 3D cartoon models (83 distinct objects), woven baskets with 3D labels, and pedestals
- `js/bunny.js` — Animated 3D Bunny mascot
- `js/garden.js` — Magical 3D garden world & progressive upgrades
- `js/game.js` — Three.js engine, pointer drag-and-drop, tap-to-sort, collision detection, and sparkle particles
- `js/ui.js` — Screens, level select, rewards gallery, settings modal, transitions, and celebrations
- `js/main.js` — Bootstrap and Three.js fallback loader
