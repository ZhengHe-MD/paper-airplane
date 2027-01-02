# Fold Check-in, On-Device Photo Check, and a Badge Passport

To give visitors a reason to come back every day *and* to fold real paper, `/daily/` (`折纸打卡`) is a daily Fold Check-in: pick a Plane you have not folded (search, difficulty filter, or `🎲 手气不错` among unfolded Planes), fold it with Fold-Along Mode, then take or choose a photo. If the on-device Fold Check recognises a folded paper airplane, the Plane's Badge (a red `已折` seal over your own photo) goes into your Passport (`/passport/`). The goal is to collect all Badges; any day with a new Badge extends the streak.

This replaces a first iteration (never merged) in which `/daily/` was a simulator landing mini-game ("Daily Flight"): aiming a simulated throw at a landing strip did not feel rewarding and did not get anyone folding.

## Decisions

- **Free choice, not a global plane of the day.** Visitors pick any unfolded Plane; `🎲 手气不错` draws uniformly from unfolded Planes that match the current filters. Streaks count days with at least one Badge.
- **Photo check runs on the device, with no backend.** The site stays static (ADR-0001) and photos never leave the browser. The Fold Check is zero-shot MobileCLIP-S0 (Apple, redistributed under its license in `public/models/mobileclip_s0/LICENSE`):
  - Only the vision tower ships (`vision_model_fp16.onnx`, ~23 MB, fetched on first check with a progress bar, then browser-cached). Prompt text embeddings are precomputed by `npm run fold-check:labels` from `src/lib/fold-check/prompts.ts` into `labels.json`.
  - A photo passes when ≥ 60 % of the softmax mass (logit scale 100) falls on the "paper airplane" prompts. Negative prompts cover flat or crumpled paper, other origami (crane, boat, animal), screens/diagrams/folding instructions, real and toy aircraft, people, animals and rooms, and the failure message explains which one it looked like.
  - The int8 vision tower was rejected: it misclassified every calibration photo, whereas fp16 matched fp32 exactly.
  - ONNX Runtime Web runs single-threaded WASM (no cross-origin isolation needed); model and WASM are served from this site because Hugging Face and some CDNs are unreachable from mainland China. The labelling tool downloads from ModelScope by default.
- **Deliberately lenient about *which* Plane.** A general vision model cannot reliably tell apart ~40 near-identical darts in a phone photo, so the check confirms "a folded paper airplane", not the specific design. A cheap anti-reuse guard rejects a photo whose embedding has cosine ≥ 0.95 with another Badge's photo (distinct photos measured ≤ 0.92; re-encoded/cropped copies ≥ 0.97).
- **Calibration is a test.** `tests/fixtures/fold-check/` holds 18 small calibration photos (9 folded paper airplanes in varied paper/light/poses, 9+ hard negatives including a photo of a laptop showing folding instructions). Vitest runs the real model via `onnxruntime-node` and requires every positive to pass, every negative to fail, and no two positives to be flagged as duplicates. A second, held-out set of 18 generated photos also scored 18/18 (positives ≥ 0.97, negatives ≤ 0.21).
- **Local-only Passport.** Badge metadata lives in `localStorage` (`paper-airplane:passport:v1`); photos and image embeddings live in IndexedDB. `/passport/` offers export/import of Badge metadata (photos excluded) and a two-click reset.
- **Entry points.** `折纸打卡` is a top-level tab after `馆藏`; every Plane page has the same check-in box below its folding steps; `#fold` opens Fold-Along Mode directly; homepage cards show earned seals; a one-line homepage strip shows today's status, streak and Badge count.

## Consequences

- The site ships a ~23 MB model file and the ONNX Runtime WASM (~15 MB, compresses well); both load only when a visitor checks in.
- Changing prompts requires re-running `npm run fold-check:labels` (a test fails if `labels.json` drifts from `prompts.ts`) and keeping the calibration test green.
- The check can be fooled (e.g. a photo of someone else's paper plane). That is acceptable for a personal collection with no leaderboard; a server-side check can be added later without changing the Passport format.
