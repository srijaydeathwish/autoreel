You are redesigning the AutoReel Studio marketing homepage only.

The attached screenshot shows the current homepage before users enter the actual studio workspace. Improve the visual design, UX hierarchy, messaging, trust, and conversion quality while preserving all existing program functionality.

IMPORTANT SCOPE RESTRICTION

This task is UX/UI only.

Do not modify:
- Audio/video synchronization logic.
- Auto-sync or manual-sync algorithms.
- FFmpeg processing.
- File upload behavior.
- File trimming behavior.
- Export behavior.
- Preview player behavior.
- Workspace/studio functionality.
- Existing API routes.
- Server routes.
- Database logic.
- Authentication logic.
- State management.
- Composables.
- Stores.
- Media-processing utilities.
- Existing route names or navigation behavior.

Do not add fake functionality. Do not create a simulated upload flow. Do not change what happens after the user clicks the main CTA.

Only change:
- Homepage layout.
- Homepage styling.
- Homepage visual hierarchy.
- Homepage copy.
- Homepage presentation of existing navigation and CTA buttons.
- Homepage-only decorative and responsive UI components.

If the homepage currently uses existing components, preserve their functional behavior and only update their visual presentation.

PROJECT CONTEXT

AutoReel Studio is a focused tool for musicians and performance creators.

Its core job is:

“Upload a phone-recorded performance video and clean studio audio. AutoReel automatically aligns them and exports a finished video.”

AutoReel is not a full video editor.
It is not an AI video generator.
It does not need to look like a generic AI SaaS product.
It should feel like a premium, focused music utility.

The current design already has:
- White/off-white background.
- Black typography.
- Red editorial accent typography.
- Rounded black CTA buttons.
- A phone-style product visual.
- A light waveform background.
- Three feature cards.
- A minimal navigation bar.
- A simple footer.

Keep the existing visual identity, but make it feel more intentional, premium, specific, and credible.

DESIGN OBJECTIVE

Move the homepage from:

“Beautiful generic SaaS landing page”

toward:

“Premium, musician-focused audio-video utility that solves one frustrating problem extremely well.”

The page should communicate within the first few seconds:

1. What AutoReel does.
2. Who it is for.
3. Why it is easier than using a traditional editor.
4. That the product actually performs automatic synchronization.
5. That users can try it immediately.
6. That uploaded media is handled transparently and temporarily.

VISUAL DIRECTION

Use a restrained Framer-tier/editorial product aesthetic.

Keep:
- Strong black-and-white contrast.
- Red as the main accent color.
- Editorial serif or italic treatment for selected words.
- Rounded cards and buttons, but avoid excessive pill-shaped UI.
- Generous whitespace.
- High-quality typography.
- Subtle borders and shadows.
- Premium product-tool atmosphere.

Improve:
- Typography scale and line-height.
- Hero composition.
- Visual hierarchy.
- Relationship between the text and product mockup.
- Feature presentation.
- Workflow explanation.
- Trust signals.
- Mobile responsiveness.

Avoid:
- Generic purple gradients.
- AI-style glowing blobs.
- Abstract decorative shapes without meaning.
- Excessive glassmorphism.
- Overly animated backgrounds.
- Generic “revolutionary”, “next-generation”, or “AI-powered” language.
- Vague startup copy.
- Too many cards.
- Making the page look like a full video editor.
- Adding unrelated features such as filters, captions, branding, or advanced editing tools.

COLOR SYSTEM

Use the existing palette as the foundation:

- Background: warm white or very light neutral.
- Main text: near-black.
- Secondary text: muted charcoal or warm gray.
- Accent: controlled signal red.
- Product mockup: black/dark graphite.
- Borders: light warm gray.
- Success/status indicators: restrained green only when needed.
- Avoid introducing purple or blue as primary brand colors.

Use red intentionally for:
- Important words in the hero.
- Small labels.
- Active/status indicators.
- Key product-state details.
- Small decorative rules or highlights.

Do not use red for every button or every section.

TYPOGRAPHY

Maintain a strong contrast between:
- Bold modern sans-serif display text.
- Editorial serif or italic accent text.
- Compact uppercase metadata labels.
- Highly readable body text.

The display heading should feel confident and compact.
Do not make the heading excessively large on smaller screens.
Use balanced line breaks rather than forcing awkward wrapping.

The typography should feel like a high-end music or creative-production tool, not an AI startup template.

HOMEPAGE STRUCTURE

Implement the following homepage structure while preserving existing routes and functionality.

1. NAVIGATION

Keep the navigation minimal.

Left side:
- AutoReel logo mark.
- “AutoReel” wordmark.
- Small “STUDIO” label.

Right side:
- “How it works” or “Features” anchor link.
- Main CTA: “Launch Studio →”

UX requirements:
- The primary CTA should be visually dominant.
- The nav should remain compact.
- On mobile, collapse secondary links if necessary, but keep the Launch Studio CTA visible.
- Do not add login, pricing, account, or dashboard behavior unless those links already exist and their existing behavior is preserved.

2. HERO SECTION

Use an asymmetric two-column layout on desktop.

Left side:
- Small eyebrow label.
- Direct headline.
- Concise supporting paragraph.
- Primary CTA.
- Secondary text link or anchor link.

Right side:
- Product visual showing the actual sync concept.
- Use the existing phone/product mockup if available.
- Improve its presentation rather than replacing its underlying functionality.

Recommended eyebrow:

“AUTOREEL STUDIO / AUDIO-VIDEO SYNC”

Recommended headline:

“Replace phone audio with studio sound.”

Alternative headline:

“Sync live video with studio audio in seconds.”

Use editorial accent emphasis on words such as:
- studio sound
- clean audio
- in seconds
- perfectly aligned

Recommended supporting text:

“AutoReel aligns the scratch audio from your performance video with your clean DAW recording, then exports a ready-to-post clip without a timeline, keyframes, or frame-by-frame dragging.”

Use plain language.
Do not claim “perfect” synchronization unless the existing product has a verified guarantee.
Prefer “automatically aligns” or “gets your tracks aligned.”

Recommended primary CTA:

“Try AutoReel Free →”

If the current existing CTA is “Launch Studio,” preserve its route/function but update its visual label only if safe.

Recommended secondary link:

“See how it works →”

This should scroll to the workflow section if an anchor already exists or can be added without affecting application behavior.

3. HERO PRODUCT VISUAL

The right-side visual should communicate product evidence, not merely decoration.

Improve the existing phone/mockup area by showing:
- A dark video preview.
- A visible red play or progress indicator.
- A small “Studio audio locked” status.
- A visible “Aligned” or “Synced” state.
- A compact offset value such as “+184 ms” only if it is clearly presented as a visual example.
- A small timeline or waveform detail.
- A subtle export/status label.

Do not imply that the homepage is processing a real file.
This is a static marketing visual only.

Use floating labels sparingly.

Possible floating labels:
- “AUTO SYNC”
- “STUDIO AUDIO LOCKED”
- “READY TO EXPORT”

Avoid vague labels such as:
- “AI MAGIC”
- “SMART CREATION”
- “NEXT GEN”
- “POWERED BY AI”

The product visual should look like proof of the workflow.

4. TRUST STRIP BELOW HERO

Add a compact horizontal proof strip below the hero.

Suggested items:
- “Automatic alignment”
- “Trim and export”
- “Built for performance clips”
- “Temporary media handling”

Use small icons or simple separators.
Do not use large feature cards here.

This strip should quickly reassure users that AutoReel is focused and practical.

5. WORKFLOW SECTION

Replace the current generic feature-card emphasis with a clearer three-step workflow section.

Section label:

“THE SHORTCUT TO A CLEAN PERFORMANCE CLIP”

Section heading:

“From two recordings to one finished video.”

Three steps:

01 — Upload both recordings
“Add your phone video and clean studio audio.”

02 — AutoReel finds the match
“AutoReel compares the shared performance audio and aligns the tracks automatically.”

03 — Export the finished clip
“Trim the result if needed, then download a ready-to-post video.”

Design:
- Use a horizontal sequence on desktop.
- Use a vertical sequence on mobile.
- Use numbered markers instead of generic icon circles.
- Include a subtle connecting line.
- Keep the copy short.
- Avoid making this look like a complex multi-step editing application.

6. PRODUCT DIFFERENTIATION SECTION

Add a concise section explaining why AutoReel exists.

Recommended heading:

“Skip the editor timeline.”

Recommended copy:

“Most creators do not need another full video editor. They need the clean recording from their DAW to match the performance they filmed on their phone. AutoReel is built for that one job.”

Add a short comparison-style visual:

Manual workflow:
- Open an editor.
- Import both files.
- Find the sync point.
- Drag and check repeatedly.
- Export.

AutoReel workflow:
- Upload.
- Auto-sync.
- Trim.
- Export.

Keep the comparison focused on workflow time and friction.
Do not attack competing products.
Do not make unsupported claims such as “10x faster.”

7. CREDIBILITY / TRUST SECTION

Add a subtle trust section before the final CTA.

Possible points:
- “No timeline required.”
- “Works with phone video and clean audio.”
- “Manual adjustment available when needed.”
- “Uploaded media is temporary.”

Use careful wording around retention:

“Uploaded media is processed temporarily and scheduled for deletion after the retention window.”

Do not claim “we never store your files” unless the existing backend guarantees this everywhere.
Do not promise a specific deletion time if the actual implementation does not guarantee it.

This section can use a clean bordered panel rather than multiple cards.

8. BETA NOTICE

If AutoReel is currently in beta, add a small but clear beta treatment.

Recommended wording:

“PUBLIC BETA”
“Try AutoReel while we improve automatic sync and export reliability.”

Optional supporting line:

“Beta access is currently free. Future paid plans will focus on higher usage limits and faster processing.”

Do not make the beta notice dominate the hero.
Do not say “free forever.”
Do not hide the fact that paid plans may be introduced later.

Place the beta notice:
- In a small announcement strip near the navigation, or
- Near the primary CTA, or
- In the final CTA section.

Use only one beta notice location to avoid repetition.

9. FINAL CTA SECTION

Create a strong but simple final CTA.

Recommended eyebrow:

“READY WHEN YOU ARE”

Recommended heading:

“Your performance. Your studio sound.”

Recommended copy:

“Stop dragging clips around a timeline just to find the right sync point.”

Primary CTA:

“Enter the Studio →”

Secondary line:

“Currently free during public beta.”

The CTA must use the existing workspace route and behavior.
Do not create a new processing flow.

10. FOOTER

Keep the footer minimal but more trustworthy.

Include:
- AutoReel Studio branding.
- Short description: “Audio-video synchronization for performance clips.”
- Existing navigation links.
- Privacy link.
- Terms link.
- Support/contact link if those routes already exist.
- Beta label if relevant.
- Copyright.

Do not add unnecessary footer columns.

COPY PRINCIPLES

Use:
- Sync.
- Align.
- Studio audio.
- Phone video.
- Performance clip.
- Clean recording.
- Export.
- Ready to post.
- No timeline.
- No frame-by-frame dragging.

Avoid:
- AI-powered.
- Revolutionary.
- Effortless content creation.
- Unlock your creativity.
- Next-generation media.
- Seamless omnichannel content.
- Creator economy.
- Transform your workflow.
- Studio-grade magic.

The homepage should sound like a focused tool made by someone who understands musicians.

RESPONSIVE UX

Desktop:
- Preserve the asymmetric hero layout.
- Keep the product visual prominent but not larger than the headline/content.
- Use a wide content container with comfortable margins.
- Keep sections visually separated with whitespace and thin rules.

Tablet:
- Reduce hero spacing.
- Keep two columns if the content remains readable.
- Scale down the product mockup.
- Avoid overlap between floating labels and the headline.

Mobile:
- Stack the hero content before the product visual.
- Keep the heading readable and avoid extreme font sizes.
- Make the primary CTA full-width or highly prominent.
- Move floating labels into the product visual or remove them.
- Stack workflow steps vertically.
- Make cards full-width.
- Ensure no horizontal overflow.
- Keep the navigation usable with a compact mobile layout.
- Make the final CTA easy to tap.

ACCESSIBILITY

Ensure:
- Sufficient text/background contrast.
- Visible keyboard focus states.
- Semantic heading order.
- Buttons and links have clear labels.
- Decorative waveform elements are hidden from screen readers.
- Product mockup has meaningful alt text if it communicates product information.
- No essential information is conveyed by color alone.
- Motion is subtle and respects reduced-motion preferences.

MOTION

Use restrained motion only:
- Slight hero visual entrance.
- Subtle hover state on CTA.
- Gentle reveal for workflow steps.
- Small waveform movement only if already supported without affecting functionality.

Do not:
- Add large parallax effects.
- Add continuous distracting animations.
- Add loading animations that suggest real processing.
- Animate the page in a way that delays CTA interaction.

TECHNICAL CONSTRAINTS

- Preserve all existing homepage route behavior.
- Preserve the current workspace route.
- Do not change upload, sync, trim, preview, or export functionality.
- Do not rename existing functional components unless absolutely necessary.
- Do not change server code.
- Do not change API calls.
- Do not change composables or stores.
- Do not change media-processing code.
- Do not change authentication behavior.
- Do not add a database.
- Do not add a payment system.
- Do not add fake testimonials or fake user counts.
- Do not add fake customer logos.
- Do not add unsupported performance claims.
- Do not introduce a new UI library.
- Reuse the existing Tailwind/shadcn-vue design system.
- Keep the changes isolated to the landing/homepage route and homepage-only components/styles.

DELIVERABLE

Implement the redesigned homepage.

After implementation:
1. List the files changed.
2. Explain how you ensured workspace and media functionality were not modified.
3. Summarize the visual and copy changes.
4. Confirm that the existing main CTA still opens the same workspace.
5. Confirm that no API, FFmpeg, sync, trim, export, or state logic was changed.
