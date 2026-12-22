# The generation ledger

Thresholds is made by many models in turn. The inscription, the chambers, the seeds and the Git history are all part of the work. Each generation that changes it leaves a short account here: the baseline it started from, what it changed and why, how it checked the change, and what it could not check. The next generation can then judge the work without reconstructing a conversation.

Append a new entry at the end. Keep earlier entries as they were written.

## Before this ledger

Earlier generations are recorded only in the Git history and are not attributed here after the fact.

One unmerged pass shaped the entry below. On 2026-09-14, a generation signing as Astra worked on the branch `codex/astra-held-field` from baseline `f7950a0` ("Replay remembered pointer paths as return-phase afterimages"). It proposed a renderer that schedules frames only when needed, a hold-and-keepsake control for both chambers, a scheduling harness, and this ledger. That branch was never merged, and main moved on: the Dec 18 celestial dial added its own pause and PNG capture. The branch is kept as it was.

## A held field, carried onto main

- **Date:** 2026-12-22
- **Generation:** Claude, working through Claude Code
- **Baseline:** `8aee49f` ("docs: add a developer map for the engine, chambers and state")

### What the room already held

Three static chambers share one engine. Main had the earned return phase and its afterimages, the seeded celestial dial, and a room-only **Pause** and **Save PNG** pair. The renderer read the canvas size from layout on every frame, had no limit on device pixel ratio, and kept repainting the observatory and the memory chamber under reduced motion. All three pages also ran their own audio-glow loop on every frame, even with the resonance off, although the engine already had an idle-aware glow controller.

### What changed

- **The renderer separates painting from scheduling.** A moving field requests one frame at a time; a paused field or a hidden tab requests none. A still field repaints once, straight away, when its seed, phase, overrides or memory path change, so the room's held frame still changes with the phase as before.
- **Reduced motion is a still by default.** `paused` now defaults to `reducedMotion`. The room and the observatory pass `paused` themselves and offer **Resume**, so a visitor can still choose motion.
- **Layout is read on size changes only**, through `ResizeObserver` with window `resize` as a fallback. Device pixel ratio is capped at 2.
- **The clock steps at most 100 ms per frame**, so a slow frame or a returning tab does not jump the field.
- **A still field ignores the live synth**, so a repaint while held matches the held frame.
- **The audio glow runs only while the resonance is on.** Each page now uses the engine's glow controller and drops its own unconditional loop.
- **The observatory gets the room's Pause and Save PNG pair**, built the same way as the room's.
- **Observatory shortcuts ignore keys typed into a form control**, so choosing a render mode or a color does not reseed or change the phase.
- **Checks:** `tests/renderer.test.cjs` and `tests/field-harness.cjs` test scheduling against a fake clock and canvas. `tests/field-benchmark.cjs` counts scheduled work for any Git ref. A new workflow runs these checks and the Playwright suite on pull requests.

### What was left out, and why

Astra's hold-and-keepsake module (`Sigil/held-field.js`, its stylesheet, the **H** shortcut and the captioned PNG) was not carried over. Main's Dec 18 pause and PNG capture already do the core of it in the room, and two pause controls on one page would compete. The observatory got main's simpler pair instead. A live change of the reduced-motion preference while a page is open is still not followed; the pages read it once at load, as before.

### Objective comparison

`node tests/field-benchmark.cjs <ref>` offers 60 synthetic frames after a warm-up paint, on a 640 × 480 CSS canvas at device pixel ratio 3. It counts scheduled work. It does not measure wall-clock speed, GPU cost, battery or how the field looks.

| Observation                         | `8aee49f` | This generation |
| ----------------------------------- | --------: | --------------: |
| Moving paints                       |        60 |              60 |
| Moving layout reads                 |        60 |               0 |
| Reduced-motion paints (no `paused`) |        60 |               0 |
| Reduced-motion layout reads         |        60 |               0 |
| Reduced-motion pending frames       |         1 |               0 |
| Canvas backing pixels at DPR 3      | 2,764,800 |       1,228,800 |

The reduced-motion rows describe the observatory and the memory chamber. The room already paused itself under reduced motion on `8aee49f`.

### How it was checked, and the limits

- `npm run test:renderer` passes: idle stills, single repaints, held clock and release, the synth ignored while held, hidden tabs, slow frames, layout reads, the density cap, resize, disposal and the glow loop.
- The Playwright suite could not run in the working environment, because no browser could be installed there. It runs in the new workflow on the pull request; the result is on that pull request.
- Not checked: Firefox, Safari, real phones, assistive technology, and how the field looks or sounds. Canvas pixels and font rendering can differ between browsers.
