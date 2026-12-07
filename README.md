# ⚡ GITEX Lead Catcher · صائد العملاء الذكي

### 🔗 [Live demo → gitex-lead-catcher-aleeshya.netlify.app](https://gitex-lead-catcher-aleeshya.netlify.app/)

*Open it on your phone and choose "Add to Home Screen" to use it full-screen like an app.*

**A mobile-first AI lead assistant for GITEX Global, Dubai.**
Snap business cards, let Gemini read, research and rank every lead, then send personalised follow-ups in English, Arabic, or both. Built for the GDG Dubai GITEX workshop.

> **The headline feature, ⚡ Pile Blitz:** take *one photo of a whole pile of cards*, and in about 15 seconds every card is detected, extracted, researched live with Google Search, scored for fit, and ranked hot → cold, each with a personal icebreaker.

---

## ✨ Features

### ⚡ Pile Blitz: one photo, every lead
- **Multi-card detection.** Gemini finds every business card in a single photo (up to 20) and returns a bounding box for each.
- **Live visual feedback.** Numbered neon boxes pop onto the photo, a scan line sweeps across it, and a timer runs.
- **Parallel live research.** Each company is researched with **Gemini + Google Search grounding**, four at a time. Each lead gets:
  - a one-line company summary
  - the latest news (with source links)
  - an **AI fit score (0–100)** based on *your* profile and pitch
  - a natural **icebreaker** for your follow-up
- **Auto-ranking.** The boxes on the photo turn 🔥 red, ☀️ amber or ❄️ grey, and the list re-sorts with 🥇🥈🥉.
- **One-tap save.** Each lead is saved with its own cropped card thumbnail. Cards already in your list (same email or phone) are flagged and unticked so you don't get duplicates.
- **Honest by design.** The research shows its sources. If search grounding isn't available, the lead is labelled *"not grounded"* rather than passing off a guess as research.

### 🇦🇪 Built for the UAE market
- Reads **English, Arabic and bilingual** business cards, including Arabic names.
- **Arabic follow-ups.** Choose English / العربية / Both. Cards with an Arabic name default to a **bilingual** message: Arabic first, written with a respectful Gulf business greeting, then English.
- A bilingual Arabic/English interface, a live **Dubai (GST) clock**, and an Arabic 8-point-star geometric motif.
- **WhatsApp-first** follow-ups, plus Email and LinkedIn. Phone numbers are normalised to `+971…`.

### 🧠 AI follow-up writer
- Channel-aware drafts: WhatsApp (under 60 words), Email (with subject), LinkedIn (under 300 characters).
- Tone: Friendly / Professional / Short.
- Uses the researched news and icebreaker naturally, without inventing conversation details.

### 📇 Lead management
- Hot / Warm / Cold tags, search and filters, notes ("where we met").
- A **🧠 Lead Intel** card on every researched lead, plus an ⚡ fit score in the list.
- Export to **CSV** or **vCard (.vcf)**, straight into your phone contacts.

### 🔒 Private by default
- **No backend.** Leads, notes and your Gemini API key live only in your browser's `localStorage`.
- An installable **PWA** that works full-screen like a native app.

---

## 🛰️ How Pile Blitz works

```
📸 One photo (resized to 2048px)
   │
   ▼
Gemini · structured JSON  ──►  [{ box_2d, name, nameArabic, title, company, email, phone, … }, …]
   │
   ├─► crop a thumbnail for every card from its bounding box
   │
   ▼
For each card (4 in parallel)
Gemini + Google Search grounding  ──►  { companySummary, recentNews, fitScore, fitReason, icebreaker } + sources
   │
   ▼
Rank by fit score → 🔥 hot ≥ 75 · ☀️ warm ≥ 45 · ❄️ cold
```

---

## 🧰 Tech stack

| Layer | Choice |
|---|---|
| UI | Vanilla HTML, CSS and JavaScript (no build step) |
| AI | Google **Gemini API** (`generateContent`): structured JSON output, vision and Google Search grounding |
| Storage | `localStorage` (on-device only) |
| App shell | PWA: `manifest.json` + service worker (network-first, offline fallback) |
| Hosting | Netlify (static, publishes `app/`) |
| Fonts | Space Grotesk · JetBrains Mono · IBM Plex Sans Arabic |

---

## 🚀 Run it locally

```bash
git clone https://github.com/aleeshyakrishna/gitex-lead-catcher.git
cd gitex-lead-catcher/app
python3 -m http.server 5173
```

Open <http://localhost:5173>, then:

1. Go to **Settings** and paste a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Fill in **About Me** (your name, role and what you sell). This makes the fit scores and follow-ups much sharper.
3. Tap **⚡ Pile Blitz** and photograph a few cards from directly above, in good light.

> Camera capture needs HTTPS or `localhost`. To test on your phone, deploy the app (see below) or use a tunnel.

## ☁️ Deploy

The repo is ready for Netlify. `netlify.toml` publishes the `app/` folder as-is.

```bash
npx netlify-cli deploy --prod
```

---

## 📁 Project structure

```
.
├── netlify.toml        # publishes ./app
└── app/
    ├── index.html      # all screens: scan, Pile Blitz, leads, detail, follow-up, settings
    ├── app.js          # app logic, Gemini calls, Pile Blitz engine
    ├── style.css       # base layout + "GITEX Night" + command-center/UAE theme layers
    ├── sw.js           # service worker (app-shell cache)
    ├── manifest.json   # PWA manifest
    └── icons/
```

---

## 🙏 Credits

Built during the **GDG Dubai × GITEX "Lead Catcher" workshop**, and extended with Pile Blitz, live research, Arabic follow-ups and the command-center UI.
Powered by **Google Gemini**.
