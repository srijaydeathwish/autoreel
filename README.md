# AutoReel Studio

**AutoReel Studio** is a purpose-built web application for musicians and performance creators to automatically replace phone/camera scratch audio with clean DAW studio recordings—without opening a traditional desktop video editor.

Instead of manually importing tracks, zooming into waveforms, and nudging clips frame by frame in an NLE, AutoReel compares the shared performance audio between your camera video and studio mix, computes the exact millisecond sync offset, lets you preview/trim the result on stacked waveforms, and exports a ready-to-post video.

---

## Core Workflow

AutoReel Studio runs as a streamlined 3-step workspace (`/upload`) alongside a landing page (`/`):

1. **Upload (`UploadStep`)**
   - Select a camera performance video (`.mp4`, `.mov`, `.m4v`, `.webm`, `.mkv`, `.avi`) and a studio audio track (`.wav`, `.mp3`, `.flac`, `.aac`, `.m4a`, or video-backed audio).
   - Files are uploaded once to a temporary server-side session (`POST /api/session/create`), which immediately begins extracting camera guide audio (`camera-audio.wav`) and preparing a fast-start preview stream (`preview.mp4`) in the background.

2. **Automatic Alignment (`SyncingStep`)**
   - Runs the server-side alignment pipeline (`POST /api/auto-sync`) to detect the millisecond offset between the camera's scratch audio and the studio master track.
   - Displays stage-by-stage progress, or lets you retry / skip straight to manual alignment if auto-sync encounters weak confidence.

3. **Studio Editor & Export (`StudioEditor`)**
   - **Synced Preview (`PreviewPlayer`)**: Plays the camera video (with original camera audio permanently muted) alongside the offset-aligned studio audio track using Plyr and an independent `<audio>` element kept in sync.
   - **Dual-Waveform Timeline (`EditorTimeline`)**: Displays stacked **Camera** and **Studio** waveforms via WaveSurfer.js with:
     - **Sync Lock**: Automatically locks track offset after auto-sync to prevent accidental shifts, with an unlock toggle for manual adjustment.
     - **Fine Offset Controls**: Drag the studio waveform, use hold-to-repeat nudge handles (`◄` / `►`), apply quick millisecond steps (`-50ms`, `-10ms`, `+10ms`, `+50ms`), or type an exact millisecond offset.
     - **Solo Auditioning**: Solo either the camera guide audio or the studio track independently.
     - **Export Trim Bar**: Touch- and pointer-friendly in/out handles to set the export clip boundaries.
   - **Framing & Export (`ExportButton`)**: Toggle between `Fit` (original framing) and `9:16` vertical crop (Reels/Shorts), preview in `S` / `M` / `L` player sizes, and render a downloadable `.mp4` (`POST /api/export`) with unique `autoreel-YYYYMMDD-HHMMSS-xxxx.mp4` filenames.

---

## How Auto-Sync Works

The alignment engine (`server/utils/autoSyncPipeline.js` and `server/utils/alignment.js`) extracts and normalizes both tracks to 16 kHz mono PCM (filtered to `120 Hz – 12 kHz`) and runs two complementary strategies:

1. **Primary — Chromagram Cross-Correlation**
   - Computes 12-bin pitch-class chromagrams (60 Hz – 5 kHz via a 2048-point FFT with a 512-sample hop) for both tracks.
   - Performs coarse-to-fine cosine similarity matching across lags, making alignment resilient to EQ, room reverb, and microphone quality differences between a phone mic and a studio mix.
2. **Fallback — Onset & Transient Correlation**
   - Uses high-passed energy/onset envelopes and transient-emphasized waveforms when pitch correlation is unavailable or inconclusive.

If the final confidence score falls below the threshold (`0.22`), AutoReel flags `fallbackToManual` so the user can fine-tune the offset directly in the editor.

---

## Session & Media Handling

- **Server-Side Sessions (`server/utils/sessionStore.js`)**: Each project is stored in `uploads/<sessionId>/` (`video.*`, `audio.*`, `preview.mp4`, `camera-audio.wav`, and `meta.json`) and linked to the browser via the `autoreel-sid` cookie (`composables/useSession.js`).
- **Refresh Persistence**: Reloading `/upload` restores the active session straight back into the Studio Editor with the saved offset and sync state.
- **Cleanup & Reset**: Sessions expire automatically after 24 hours (pruned on new uploads), or can be deleted immediately via **New Project** (`DELETE /api/session/:id`).
- **Mobile & Touch Support**: Designed for phone browsers (including iOS Safari/Brave) with responsive toolbars, `touch-action: none` trim/drag handling, and iOS Photos/Files `.MOV` picker support.

---

## Tech Stack

- **Frontend**: Nuxt 3, Vue 3, Tailwind CSS v4, `shadcn-nuxt` / `reka-ui`, `motion-v`, `lucide-vue-next`
- **Audio & Video UI**: `wavesurfer.js` (dual waveform display & solo playback), `plyr` (video preview player)
- **Backend / Media Processing**: Nitro (`node-server`), `fluent-ffmpeg` (audio extraction, fast-start preview generation, stream-copied or `libx264`/`aac` MP4 export), `multer` (multipart uploads)

---

## Project Structure

```text
├── pages/
│   ├── index.vue                  # Landing page
│   ├── upload.vue                 # 3-step studio orchestrator (upload → syncing → editor)
│   ├── preview.vue                # Standalone preview route
│   └── success.vue                # Export completion route
├── components/
│   ├── UploadStep.vue             # Camera video + studio audio file pickers
│   ├── SyncingStep.vue            # Auto-sync progress, retry, and manual skip UI
│   ├── StudioEditor.vue           # Main workspace (top bar, preview, timeline, export modal)
│   ├── PreviewPlayer.vue          # Muted video player synchronized with studio audio
│   ├── EditorTimeline.vue         # Trim bar, sync lock, offset nudging, and track rows
│   ├── PlaybackWaveform.vue       # WaveSurfer.js track wrapper with pan/solo/playhead sync
│   └── ExportButton.vue           # Server export trigger and MP4 download link
├── composables/
│   ├── useSession.js              # Session cookie & REST lifecycle
│   ├── useAutoSync.js             # Auto-sync API integration
│   ├── useSyncOffset.js           # Video ↔ studio audio time mapping helpers
│   └── ...                        # Waveform peak/pan & trimming composables
├── server/
│   ├── api/
│   │   ├── session/               # Session CRUD + video/audio/camera-audio streaming endpoints
│   │   ├── auto-sync.post.js      # Runs alignment pipeline and persists offset
│   │   └── export.post.js         # Renders trimmed, synced, optionally 9:16-cropped MP4
│   └── utils/
│       ├── alignment.js           # Chromagram + transient cross-correlation engine
│       ├── autoSyncPipeline.js    # FFmpeg extraction, normalization, and alignment runner
│       ├── media.js               # FFprobe/FFmpeg helpers and rotation/filter utilities
│       ├── sessionStore.js        # Session directory, metadata, and 24h TTL cleanup
│       └── exportNaming.js        # Configurable export filename generator (autoreel- prefix)
└── utils/
    └── exportNaming.js            # Client-side export filename fallback helper
```
