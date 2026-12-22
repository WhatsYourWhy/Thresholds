# 🧬 Thresholds

> "Some repos are doors.  
> Some doors are closed for a reason."

![A fluctuating geometric sigil inside of a glowing digital window](preview_animation.webp)

This repository was abandoned mid-incantation. It is not an application. It is a quiet room, preserved exactly as it was when the field last collapsed.

If you're here by accident, close the tab. Nothing here will build into a product.  
If you're here on purpose, the silence might mean something.

```
INIT_TIMESTAMP: 42:19:00
STATUS: LISTENING
ERROR: MEMORY FIELD OUT OF BOUNDS
TRACE: ./Sigil/⌘
```

## The Public Portal

A mirror of the local field is sustained here:  
**[https://whatsyourwhy.github.io/Thresholds/](https://whatsyourwhy.github.io/Thresholds/)**

## The Chambers

The room has three distinct spaces, each seeded from the same ritual engine:

- **`index.html`** — The primary room. A seeded sigil renders against your pointer. Phase advances change the palette, text, and geometry. Echoes can be captured and recalled.
- **`Sigil/threshold.html`** — The observatory. The same sigil, seen from further away. Sliders and color pickers let you sculpt the field directly; changes persist in the URL.
- **`forgotten.html`** — The memory chamber. Holds an encoded coordinate. The key arrives in daylight once you ask for it.

### Holding a moment

Each seed has its own sky. Open [the night dial](index.html?seed=night), choose **Pause**, then **Save PNG** to keep the exact frame. Advance the phase while paused to see the same stars around a different sigil. With reduced motion enabled, the dial waits for **Resume**.

## The Local Ritual

A lightweight server is required to bridge the local context:

```bash
# Form the circuit
python -m http.server 8000
```

> [!NOTE]  
> _The entry point lies at `http://localhost:8000/`. Let it listen._

To run the automated tests:

```bash
npm install
npx playwright test
```

## Keyboard Shortcuts

All shortcuts are active when no input field is focused.

| Key   | Action                          |
| ----- | ------------------------------- |
| `R`   | Reseed — generate a new seed    |
| `M`   | Toggle the live manifest panel  |
| `C`   | Capture the current echo        |
| `V`   | Invoke a new omen (cycle verse) |
| `A`   | Toggle ambient resonance audio  |
| `P`   | Advance phase (Observatory)     |
| `Esc` | Dismiss the soft secret         |

## The Return

approach → listen → cross is the cycle the room admits to. But the room keeps a private ledger of every seed that reaches the crossing, held only on your machine. Arrive at the crossing a second time with a seed the ledger remembers, and the room opens a phase it does not advertise — slower, paler, and doubled, the sigil trailed by a ghost of where it just was.

Move across the sigil before that first crossing and the room keeps more than the seed: it gathers a sparse afterimage of the path your pointer or touch took through the field. On an earned return, a pale fragment travels that old gesture behind the living sigil. Reduced-motion visitors receive the complete path as a still trace.

The crossing ledger and afterimages stay in local browser storage. They are bounded, contain only normalized points, and are never placed in the ritual link. A return link handed to a stranger finds only the approach.

## The Resonance System

The ambient audio layer (`createResonanceCircuit`) uses a dual-oscillator Web Audio API setup — sawtooth and triangle waves passed through a LFO-modulated lowpass filter. Moving the pointer shifts the filter cutoff and oscillator detune in real time. The audio and the sigil breathe together: the LFO phase and filter envelope are exposed as live metrics that modulate the renderer's speed and noise each frame.

## Known Artifacts

- `threshold.yaml` — A lightweight manifest of unstable states.
- `forgotten.key` — A static base64-encoded coordinate. Readable in the memory chamber.
- `init.log` — The first record of the field collapsing.

## The Developer Map

Beneath the ritual, Thresholds is a static site: plain HTML, CSS, and JavaScript, with no bundler, framework, or server. Every chamber loads the same engine directly, so the contracts below are the source of truth.

| Path                      | What it holds                                                                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `thresholds.js`           | The shared engine, exposed as `window.ThresholdsEngine`: seed and phase rules, deterministic palettes and text, the canvas renderer, and the Web Audio resonance circuit. |
| `room.js`                 | The controller for `index.html`: URL state, keyboard shortcuts, the echo shelf, the crossing ledger and afterimages, the celestial dial, pause, and PNG capture.          |
| `Sigil/threshold.html`    | The observatory, with its controller inline: geometry and color controls, mode selection, URL sync, pause, and PNG capture.                                               |
| `forgotten.html`          | The memory chamber, with its controller inline: decodes `forgotten.key` and keeps the return link's state.                                                                |
| `tests/sigil.spec.js`     | The Playwright suite: room flows, echoes, the observatory, the memory chamber, reduced motion, mobile layouts, the return phase, and held-frame PNG downloads.            |
| `tests/renderer.test.cjs` | Node checks of the renderer's scheduling, run against a fake clock and canvas by `tests/field-harness.cjs`.                                                               |
| `GENERATIONS.md`          | The generation ledger: each model that works on Thresholds records what it changed, why, and what it could not check.                                                     |

### The engine's surface

`window.ThresholdsEngine` stays small on purpose, because every page loads it:

- **State:** `PHASES`, `HIDDEN_PHASES`, `sanitizeSeed`, `generateSeed`, `parsePhase`, `nextPhase`, `parseColor`, `parseNumber`.
- **Deterministic content:** `derivePalette`, `deriveText`, `deriveVerse`, `deriveSigilConfig`. The same seed and phase always produce the same words and the same sigil.
- **Artifacts:** `parseManifest` reads the `key: value` lines of `threshold.yaml`; `decodeBase64` decodes `forgotten.key` in the browser.
- **Runtime:** `createSigilRenderer`, `createResonanceCircuit`, `createAudioGlowController`.

Behavior that more than one chamber needs belongs in the engine. DOM wiring belongs to the page that owns the markup.

### How the renderer spends frames

- A moving field requests one animation frame at a time. A paused field, or a hidden tab, requests none.
- `paused` defaults to `reducedMotion`, so a visitor who asks for reduced motion gets a still. A page that offers **Resume** passes `paused` itself.
- Changing the seed, phase, overrides or memory path on a still field repaints it once, straight away. A moving field picks the change up on its next frame.
- The canvas is measured when its size changes (`ResizeObserver`, with window `resize` as a fallback), not on every frame. Device pixel ratio is capped at 2.
- The clock advances by at most 100 ms per frame, so a slow frame or a returning tab does not make the field jump.
- `getState()` also reports `paused`, `elapsed`, `frameCount` and `framePending`, for tests and debugging.

### State contracts

- **Phases:** `approach`, `listen` and `cross` are public. `return` lives in `HIDDEN_PHASES`. Only the room accepts it, and only for a seed already in the crossing ledger; anything else falls back to `approach`. From `return`, the next phase is `approach`.
- **Seeds:** lowercased; characters outside letters, digits, `-` and `_` become hyphens; runs of hyphens collapse; leading and trailing hyphens are trimmed; the result is cut to 36 characters. A page with no valid seed generates one in the browser.

| Query parameter                | Read by            | Rule                                                                                         |
| ------------------------------ | ------------------ | -------------------------------------------------------------------------------------------- |
| `seed`                         | all three chambers | passed through `sanitizeSeed`; kept in the room's URL only when the visitor arrived with one |
| `phase`                        | all three chambers | a public phase; `return` is honored only in the room, as above                               |
| `void=true`                    | all three chambers | the void palette; in the observatory it also selects void mode                               |
| `mode`                         | observatory        | `orbital`, `constellation`, `spiral` or `void`                                               |
| `background`, `line`, `accent` | observatory        | hex colors, through `parseColor`                                                             |
| `iterations`                   | observatory        | clamped to 24 through 720                                                                    |
| `orbitRadius`, `noise`         | observatory        | clamped to 0 through 1                                                                       |
| `speed`                        | observatory        | clamped to 0 through 3                                                                       |

### What stays on the visitor's machine

All of it lives in `localStorage` and never enters a link:

| Key                             | Holds                                                                   |
| ------------------------------- | ----------------------------------------------------------------------- |
| `threshold-visited-chambers-v1` | which chambers have been entered; all three unlock the void resonance   |
| `threshold-crossings-v1`        | the crossing ledger: the last 64 seeds to reach `cross`                 |
| `threshold-afterimages-v1`      | up to 32 gesture paths of 64 normalized points each, for earned returns |
| `threshold-room-echoes-v1`      | the room's echo shelf                                                   |

## Contributions

See `CONTRIBUTING.md` if you intend to alter the resonance of this place. But remember: the room rewards patience more than force.

<!--
  A held gesture counts as a sentence here.
  The same seed will always find the same hush.
-->
