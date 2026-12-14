# AutoReel Studio — Working Document

Last updated: 2026-06-16

This file tracks what has been built and fixed so far in the upload → sync → export workflow (`pages/upload.vue`).

---

## Product Goal

Web app for musicians to sync phone-recorded performance video with DAW audio and export vertical reels. Stack: **Nuxt 3**, **Tailwind v4**, **wavesurfer.js v7**, **FFmpeg** (server-side via `fluent-ffmpeg`).

---

## Workflow (6 Steps)

| Step | ID | Purpose |
|------|-----|---------|
| 1 | `video` | Upload performance video |
| 2 | `video-trim` | Mark in/out take on waveform + video preview |
| 3 | `audio` | Upload DAW studio mix |
| 4 | `audio-trim` | Mark in/out matching DAW section |
| 5 | `analyze` | Auto-sync offset detection |
| 6 | `sync` | Manual fine-tune, style, export |

Orchestrated in `pages/upload.vue` with `WorkflowStepper.vue`.

---

## Completed Features

### Trim UX (Steps 2 & 4)

- [x] **Click = play/pause toggle** on waveform (`TrimWaveformPlayer.vue`) — click while playing pauses; while paused, click seeks and plays.
- [x] **Mark In / Mark Out** buttons replace range sliders (`MediaTrimSelector.vue`).
- [x] **Pan + snap scroll** on trim waveforms — drag to pan, clamps at start/end (`useWaveformPan.js`, shared pattern).
- [x] **Frozen video preview fix** — Vue template auto-unwrapped `mediaRef`; `TrimWaveformPlayer` now resolves DOM element or ref object for video sync.
- [x] Region handles disabled; trim boundaries set only via Mark In/Out.

### Trimmed Media Persistence

- [x] **Server video trim** — `POST /api/trim-video` (FFmpeg `libx264` + AAC) on continue from video trim step.
- [x] **`useTrimmedVideo.js`** — stores `trimmedVideoFile` blob for downstream steps.
- [x] **Server audio trim** — `POST /api/trim-audio` (44.1 kHz mono WAV via FFmpeg).
- [x] **`useTrimmedAudioUrl.js`** — builds `trimmedStudioFile` + blob URL (replaced broken client-side WAV encoder that caused **2× speedup** bug).
- [x] Analyze, sync preview, and export use trimmed files when available (`usesTrimmedMedia` in `upload.vue`).

### Sync Workspace (Step 6)

- [x] **`PreviewPlayer.vue`** + **`VideoSyncPlayer.vue`** — phone-frame preview, scrub bar, play/pause, synced studio audio.
- [x] **`DualWaveformSync.vue`** + **`PlaybackWaveform.vue`** — dual tracks with individual solo play/pause, shared transport from video preview.
- [x] **Red sync line** aligned with playhead at t=0 (marker inside waveform shell, no padding mismatch).
- [x] **Single offset model** — `effectiveOffset` only (removed confusing `guideOffset` / `studioOffset` / `baseOffset` split).
- [x] **`useSyncOffset.js`** — shared px/ms scale (80 px/sec) for visual shift and playback math.
- [x] **Pan + snap** on sync waveforms (same as trim step).

### Waveform Accuracy (Camera vs DAW)

**Root cause documented:** Camera and DAW waveforms will never match blob-for-blob. Phone audio is noisy/compressed/quiet; DAW is clean/loud. Per-track `normalize: true` made this worse by stretching each track to full height independently.

Fixes:

- [x] **Unified sync extraction** — both tracks at **44.1 kHz mono** with matching filters (`SYNC_AUDIO_FILTERS`: highpass 120 Hz, lowpass 12 kHz) via `syncMode` on `/api/extract-audio` and `/api/trim-audio`.
- [x] **`extractSyncGuideAudioFromVideo()`** in `server/utils/media.js`.
- [x] **`useSyncGuideAudio.js`** — client helper for sync-quality guide extraction.
- [x] **`normalize: false`** on sync waveforms — true relative levels.
- [x] **Transient view (default on)** — `useWaveformPeaks.js` renders onset spikes for manual alignment; toggle in `DualWaveformSync.vue`.
- [x] UI note explaining camera vs DAW visual difference; confirm sync by ear in preview.

### Auto-Sync Algorithm

Location: `server/utils/alignment.js`, pipeline in `server/utils/autoSyncPipeline.js`.

- [x] Onset envelope + transient cross-correlation (replaced broken GCC-PHAT that false-peaked on periodic audio).
- [x] **Correct offset sign** — positive offset = studio plays later relative to video.
- [x] Sign verification pass (compare +offset vs −offset correlation).
- [x] Highpass + transient preprocessing; stronger emphasis on guide (camera) track.
- [x] Same `SYNC_AUDIO_FILTERS` applied during analysis extraction.
- [x] Wider search window (±60 s when not pre-trimmed, ±30 s when trimmed).
- [x] Zero-lag preference only when peak within 40 ms of zero.

**Known limitation:** Auto-sync remains weak when trim regions don't cover the same musical moment, or when camera/DAW spectra differ heavily. Manual transient alignment + preview playback is the reliable fallback.

### Export & Server APIs

| Endpoint | Role |
|----------|------|
| `POST /api/inspect` | Video/audio metadata, portrait rotation fix |
| `POST /api/extract-audio` | Guide audio from video (preview or `syncMode`) |
| `POST /api/trim-video` | Persist trimmed video take |
| `POST /api/trim-audio` | Persist trimmed studio section |
| `POST /api/auto-sync` | Offset detection |
| `POST /api/export` | Mux synced reel (crop, style presets) |

### Other Fixes

- [x] Portrait video display size from rotation metadata (`getVideoDisplaySize()` in `media.js`).
- [x] Preview enforces trim programmatically (blob URLs ignore `#t=` fragments).
- [x] `ExportButton.vue` uses trimmed files when available.
- [x] Production build passes (`npm run build`).

---

## Key Files

| Area | Files |
|------|-------|
| Workflow | `pages/upload.vue`, `components/WorkflowStepper.vue` |
| Trim | `components/MediaTrimSelector.vue`, `components/TrimWaveformPlayer.vue` |
| Sync UI | `components/DualWaveformSync.vue`, `components/PlaybackWaveform.vue`, `components/PreviewPlayer.vue`, `components/VideoSyncPlayer.vue`, `components/SyncControls.vue` |
| Composables | `useTrimmedVideo.js`, `useTrimmedAudioUrl.js`, `useSyncGuideAudio.js`, `useSyncOffset.js`, `useWaveformPeaks.js`, `useWaveformPan.js`, `useAutoSync.js` |
| Server | `server/utils/media.js`, `server/utils/alignment.js`, `server/utils/autoSyncPipeline.js`, `server/api/*.post.js` |

---

## Offset Semantics (Important)

- **Positive `effectiveOffset`** → delay studio audio relative to video (studio starts later).
- Preview: `studioTime = videoTime - offset` (trimmed mode starts both at t=0).
- Export: positive offset uses FFmpeg `-itsoffset`; negative uses `-ss` on audio.
- Visual: studio waveform shifted right by `offset × (80/1000)` px at sync line.

---

## Dependencies

- `wavesurfer.js` ^7.10.1 (Regions, Hover plugins in trim step)
- `fluent-ffmpeg`, `multer`
- `@ffmpeg/ffmpeg` in package.json (client WASM — not primary sync path)
- No `wavesurfer-multitrack` (commercial plugin; used shared transport pattern instead)

---

## Original Phase Checklist (Earlier Work)

- [x] Step 1: Preview Player Sync
- [x] Step 2: Waveform Drag Calibration
- [x] Step 3: Upload Diagnostics (inspect API)
- [x] Step 4: Style & Export UI
- [x] Step 5: Framer-Tier Redesign / single-page studio workflow

---

## Not Done / Future Ideas

- [ ] Optional “skip trim” single-button sync for casual users
- [ ] Stronger auto-sync (e.g. dedicated WASM/librosa-style pipeline) if camera guide remains unreliable
- [ ] Re-trim or re-analyze without full workspace reset
- [ ] Automated browser/e2e tests (Playwright scripts exist in `tmp/` but not CI)
- [ ] Commit/push accumulated changes (repo ahead of origin)

---

## Dev Notes

- Run: `npm run dev` (user runs manually; do not leave dev servers running in agent sessions).
- Test asset: `tmp/test-trim.mp4`
- Use `server/utils/multerUpload.js` for uploads (not broken `readMultipartFormData` multipart helper).