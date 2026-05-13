## Goal

Replace the current "Live selfie" step in `/verify` with a mobile-first, full-screen facial verification flow that mimics OPay/PalmPay: a circular camera viewport, animated progress ring, and guided liveness actions (center face, blink, turn head, smile).

## UX flow (mobile, full-screen)

1. **Permission screen** — full-bleed dark background, illustrated face icon, "Allow camera access" CTA. Tap → request `getUserMedia`.

2. **Detection screen** — full-screen camera, mirrored. Overlay:
   - Dark semi-transparent mask with a circular cutout (~80% of screen width)
   - Animated SVG progress ring around the circle (fills as steps complete)
   - Top: step counter "Step 2 of 4"
   - Bottom: large instruction text + small subtext ("Blink your eyes once")
   - Subtle haptic-style pulse when face enters circle

3. **Liveness sequence** (auto-advances as MediaPipe detects each):
   - **Center face** — face landmarks must sit within the circle for ~1s. Ring turns green tick.
   - **Blink** — detect EAR (eye-aspect-ratio) drop then recover.
   - **Turn head left then right** — detect yaw angle crossing ±20° both ways.
   - **Smile** — detect mouth-aspect-ratio increase.
   - Between steps: brief checkmark animation + next instruction fades in.

4. **Auto-capture** at the end of step 4: freeze frame from video, crop to circle, save as JPEG.

5. **Preview screen** — captured photo in circle, "Use this photo" / "Retake" buttons. On confirm → existing upload + insert flow runs.

## Technical implementation

**Dependencies**
- `@mediapipe/tasks-vision` (FaceLandmarker with blendshapes — gives blink, smile, head pose out of the box, ~1.5MB WASM loaded from CDN).

**New files**
- `src/components/verify/FaceVerification.tsx` — full-screen flow, owns video element, MediaPipe `FaceLandmarker`, step state machine, capture canvas. Props: `onCapture(blob, dataUrl)`, `onCancel()`.
- `src/components/verify/FaceCircleOverlay.tsx` — SVG mask + animated progress ring + step indicator.
- `src/hooks/useFaceLandmarker.ts` — initializes MediaPipe FaceLandmarker (loads model from CDN), exposes `detect(video)` returning landmarks + blendshapes.

**Liveness detection logic** (using FaceLandmarker blendshapes)
- Center: bounding box of landmarks fits inside circle radius for 30 frames.
- Blink: `eyeBlinkLeft` + `eyeBlinkRight` blendshape > 0.5 then back < 0.2.
- Head turn: facial transformation matrix yaw < -20° then > 20° (or vice versa).
- Smile: `mouthSmileLeft` + `mouthSmileRight` > 0.5.
- Each step has a 15s timeout → show "Try again" prompt.

**Integration with `Verify.tsx`**
- Step 2 currently renders inline camera + capture button. Replace with `<FaceVerification onCapture={...} />` rendered as a fixed full-screen overlay (`fixed inset-0 z-50 bg-background`) so it feels native on mobile.
- On `onCapture(blob, dataUrl)`: store `selfieDataUrl` (existing state), close overlay, return user to existing review/submit step.
- Existing upload code in `submit()` is unchanged — it already turns `selfieDataUrl` into a blob and uploads to `verification-docs/{user.id}/selfie-*.jpg`.

**Mobile-only design**
- Container: `fixed inset-0` with `max-w-md mx-auto` and dark backdrop on larger screens so it stays phone-shaped.
- All sizing in `vh`/`vw` and `rem`. Buttons full-width, large tap targets (min 56px).
- Camera constraint: `facingMode: "user"`, `aspectRatio: 3/4`, mirror with `transform: scaleX(-1)`.
- Reuse existing semantic tokens (`bg-background`, `text-foreground`, `text-primary`).

**Error handling**
- Camera denied → screen with "Open settings" instructions.
- No face detected for 10s → "Move closer to the light" hint.
- MediaPipe load failure → fallback to current simple capture button.

## Out of scope

- No DB migrations needed — same `verification-docs` bucket and `verifications.selfie_url` column.
- No changes to the personal-details step (step 1) or the admin review flow.
- Desktop layout for `/verify` step 2 stays usable but is centered in a phone-shaped frame; the user requested mobile-only design.

## Files touched

- `src/pages/Verify.tsx` — swap step 2 inline camera UI for `<FaceVerification />` overlay
- `src/components/verify/FaceVerification.tsx` (new)
- `src/components/verify/FaceCircleOverlay.tsx` (new)
- `src/hooks/useFaceLandmarker.ts` (new)
- `package.json` — add `@mediapipe/tasks-vision`
