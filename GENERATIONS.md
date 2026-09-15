# The generation ledger

Thresholds is deliberately reopened as a living benchmark. The original inscription, chambers, seeds, and Git history are part of the work. A generation may make a strong, coherent change; it should leave its intent and evidence here so the next one can judge the result without reconstructing a conversation.

## Astra — A Held Field

Date: 2026-09-14. Baseline: `f7950a0525d228ecf0cacefddbfc1619168950df`, “Replay remembered pointer paths as return-phase afterimages.” The local checkout was clean and matched the public repository's HEAD when inspected. No earlier generation is retroactively attributed to a model.

### What the room already held

Three static HTML chambers shared a dependency-free Canvas 2D/Web Audio engine. Seeded geometry, palettes, omens, URL controls, a local echo shelf, the three-chamber secret, and an earned return phase were already present. The return could replay a bounded, locally remembered pointer path. All 18 baseline browser regressions passed.

The renderer nevertheless repainted continuously in reduced-motion mode, read its canvas bounds every frame, and tied animation time to the browser clock. Both chamber pages also ran an unconditional audio-glow loop, despite the engine already offering an idle-aware controller. There was no explicit way to hold a frame or take the visible artwork away.

### Intent and decisions

Let a moving moment become an object. The visitor can hold the field, continue sculpting it, release it without a time jump, or save a captioned PNG entirely in the browser. Both chambers share the same small control module and stylesheet. Native buttons, visible focus, live status, a keyboard shortcut, and touch-sized targets make this a discoverable capability of the artwork.

The renderer now separates painting from scheduling. A local clock advances only during visible animation; state and size changes coalesce into a requested paint. Reduced-motion scenes are deterministic stills, including a complete return trace. A live preference change is honored without erasing an explicit hold. ResizeObserver handles element size changes, with a window-resize fallback, and the backing-store density is capped at 2. Existing audio-glow code is reused and suspended during stillness or a hidden tab. Sound remains separately controlled.

Canvas 2D and static hosting remain a good fit for this bounded artwork. No framework, runtime dependency, backend, account, remote generation call, or deployment was added. A PNG is a keepsake, not an editable scene format or a promise of identical animated pixels across browsers. The export copies current pixels and caption together before asynchronous encoding, so later edits cannot mismatch them. It includes no stored ledger or point data; a visible return trace is part of the picture. Existing room analytics remains outside the keepsake flow.

### Objective comparison

The checked-in harness offers 60 synthetic animation-frame opportunities after a warm-up paint, at a fixed 640 × 480 CSS canvas with device pixel ratio 3 and seed `astra-held-field`. It measures scheduled rendering work, not elapsed performance, GPU cost, battery life, or aesthetic quality.

| Observation                                   |  Baseline |     Astra |
| --------------------------------------------- | --------: | --------: |
| Animated paints                               |        60 |        60 |
| Animated layout reads                         |        60 |         0 |
| Reduced-motion idle paints                    |        60 |         0 |
| Reduced-motion idle layout reads              |        60 |         0 |
| Reduced-motion pending frame callbacks        |         1 |         0 |
| Canvas backing pixels at device pixel ratio 3 | 2,764,800 | 1,228,800 |

Reproduce from the repository root:

```sh
npm ci
npx playwright install chromium
npm test
npm run benchmark:field
node tests/field-benchmark.cjs f7950a0
```

### Verification and limits

- Renderer tests exercise idle stillness, redraw coalescing, hold/release clock continuity, hidden-tab suspension, disposal, layout-read removal, density bounds, live preference changes, and audio-glow scheduling.
- Browser regressions retain the original chambers, local echoes, secret, and earned return. New coverage checks pixel-still holds, release, deterministic reduced-motion reloads, live preferences, native control keys, genuine PNG downloads while offline, failed-export recovery, and touch controls without horizontal overflow.
- Desktop and phone-size visual review uses the shared seed in both chambers. Screenshots and an exported keepsake are local review artifacts under `output/playwright/`; generated artifacts are excluded from commits.
- This pass verifies Chromium, including mobile emulation. Actual iOS/Android download behavior, assistive-technology testing, Firefox, Safari, and subjective sound quality remain unverified. Canvas pixels and font rasterization can vary across browser/platform versions.

No remote branch, publication, merge, or deployment is part of this generation. Later generations should append their actual baseline, chosen scope, reproducible evidence, and remaining limits; keep this record as the account of this pass.
