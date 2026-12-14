# Project: AutoReel Studio

AutoReel Studio is a web app for musicians and creators that simplifies the process of syncing clean audio (recorded in a DAW) with video (recorded on a phone) to generate polished, vertical short-form videos like Instagram Reels, YouTube Shorts, and TikToks.

It is not AI-powered and does not generate visuals from audio. The app focuses on practical automation using FFmpeg and preset styling. It helps musicians avoid the manual hassle of syncing and editing in DaVinci or Premiere.

---

## Phase 1 Goal: Build the UI only

This phase is focused purely on frontend UI — no logic, no file handling, no FFmpeg, no real media rendering. Use Nuxt 3 with Tailwind CSS v4 and Shadcn-vue. Stick to simple and accurate language tailored to musicians and creators. Avoid vague tech buzzwords.

---

## Pages

### 1. `/` - Landing Page

- **Hero section**
  - Title: "AutoReel Studio"
  - Tagline: "Sync your DAW audio with phone-recorded video in seconds."
  - Subtext: "Built for musicians who want polished Reels without wasting time in editing software."
  - CTA Button: "Create Your Reel"

- **Features section (3 cards)**
  - **Audio-Video Sync Made Simple**
    Upload your performance video and clean audio — we auto-align and replace the sound.
  - **Style Presets for Musicians**
    Apply visual filters and layouts to match your music’s tone and vibe.
  - **Post-Ready Output**
    Get a vertical, ready-to-post video for Instagram Reels, YouTube Shorts, or TikTok.

- **Footer**
  - Brand blurb
  - Quick Links: Home, Upload, About, Contact
  - Support: Help Center, Privacy Policy, Terms of Service

---

### 2. `/upload` - Upload Page

- Page title: "Upload Your Performance"
- Upload fields:
  - Phone Video (accept `.mp4`)
  - DAW Audio (accept `.wav`, `.mp3`)
- Dropdown: "Choose a Style"
  - Lo-fi Chill
  - Rock Performance
  - Acoustic Solo
  - Cinematic
- Info box:
  > “We’ll automatically sync your DAW audio to your phone video. If it doesn't work, you’ll be able to adjust manually in the next step.”
- Disabled slider (for now): “Manual Sync Offset”
- Primary Button: "Next → Preview"

---

### 3. `/preview` - Preview Page

- Page title: "Preview Your Reel"
- Static video preview box (placeholder only)
- Enabled slider:
  - Label: "Adjust Sync Offset"
  - Range: -5s to +5s, step: 0.1s
- Buttons:
  - "← Back"
  - "Render Reel" (disabled for now)

---

### 4. `/success` - Success Page

- Checkmark or success animation
- Message: "Your Reel is being processed!"
- Button: "Back to Home"

---

## Global Layout

- Header with logo and navigation: Home | Upload | About | Contact
- Theme toggle: Dark/Light mode
- Responsive layout for desktop and mobile
- Clean, musician-focused aesthetic — no influencer branding

---

## Constraints

- Use only Shadcn-vue components and Tailwind CSS v4
- Do not implement composables, backend APIs, file uploads, or FFmpeg
- Use placeholders for media previews and file inputs
- Prioritize clarity, simplicity, and clean layout structure
