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

## Developer Map

Thresholds is a static browser experience. There is no bundler or API server;
the page contracts are the source of truth.

| Path | Intent | Main codepaths |
|------|--------|----------------|
| `thresholds.js` | Shared engine exposed as `window.ThresholdsEngine` | Seed and phase parsing, deterministic text/verse/palette derivation, canvas renderer, Web Audio resonance circuit |
| `room.js` | Primary room controller for `index.html` | URL state, keyboard shortcuts, echo capture/recall, manifest loading, void unlock toggle |
| `Sigil/threshold.html` | Observatory UI and controller | Geometry/color controls, URL synchronization, mode selection, manifest legend |
| `forgotten.html` | Memory chamber | Decodes `forgotten.key`, preserves return-link query state |
| `tests/sigil.spec.js` | Browser regression suite | Static server, room flows, observatory rendering, mobile layout, reduced motion, audio API smoke checks |

### Public engine surface

`thresholds.js` intentionally keeps a small global API because every page loads
it directly:

- State helpers: `PHASES`, `sanitizeSeed`, `generateSeed`, `parsePhase`,
  `nextPhase`, `parseColor`, and `parseNumber`.
- Deterministic content: `derivePalette`, `deriveText`, `deriveVerse`, and
  `deriveSigilConfig`. The same sanitized `seed` and `phase` should always
  produce the same visible copy and renderer configuration.
- Artifact helpers: `parseManifest` reads simple `key: value` lines from
  `threshold.yaml`; `decodeBase64` decodes `forgotten.key` in the browser.
- Runtime controllers: `createSigilRenderer`, `createResonanceCircuit`, and
  `createAudioGlowController`.

Keep new shared behavior in this engine when more than one chamber needs it.
Keep chamber-specific DOM wiring in the page controller that owns the markup.

## State Contracts

The stable phases are `approach`, `listen`, and `cross`; invalid phases fall
back to `approach`. Seeds are lowercase slugs limited to letters, numbers,
hyphens, and underscores, then truncated to 36 characters.

Common query parameters:

| Parameter | Used by | Constraint |
|-----------|---------|------------|
| `seed` | Room, observatory, memory return links | Sanitized by `sanitizeSeed`; absent seeds are generated in-browser |
| `phase` | Room and observatory | Must be one of `approach`, `listen`, `cross` |
| `void=true` | Room and observatory | Enables the void palette/mode when present |
| `mode` | Observatory | `orbital`, `constellation`, `spiral`, or `void` |
| `background`, `line`, `accent` | Observatory | Hex colors parsed by `parseColor` |
| `iterations` | Observatory | Number clamped from `24` to `720` |
| `orbitRadius`, `noise` | Observatory | Numbers clamped from `0` to `1` |
| `speed` | Observatory | Number clamped from `0` to `3` |

The room's current URL only keeps `seed` when the visitor arrived with a seed.
The copy-link action creates a shareable URL that includes the current `seed`
and `phase` without requiring the visible URL to change. The observatory keeps
supported overrides in the URL so sculpted views can be shared.

Local persistence:

- `threshold-room-echoes-v1` stores up to eight captured `{ seed, phase,
  capturedAt }` echoes in `localStorage`.
- `threshold-visited-chambers-v1` records visits to `room`, `observatory`, and
  `memory`. When all three are present, the manifest exposes the void resonance
  toggle and the observatory exposes the `void` render mode.
- Storage failures are tolerated; the room and observatory still render without
  persisted state.

Audio constraints:

- Audio starts only after user action through the `A` shortcut or the
  Resonance button, matching browser autoplay policy.
- Pointer position modulates filter cutoff, detune, delay feedback, and wet
  mix while resonance is active.
- The renderer reads audio metrics to gently modulate speed/noise and the page
  bloom, but visual rendering must remain coherent when audio is unavailable.

## The Local Ritual

A lightweight server is required to bridge the local context:

```bash
# Form the circuit
python -m http.server 8000
```

> [!NOTE]  
> *The entry point lies at `http://localhost:8000/`. Let it listen.*

To run the automated browser tests:

```bash
npm install
npm test
```

The Playwright suite starts its own static test server, so the manual
`python -m http.server` process is not required for `npm test`. If browser
binaries are missing in a fresh environment, install them with
`npx playwright install`.

## Change Checklist

- Preserve deterministic seed behavior: test the same `seed` and `phase`
  twice before changing text, palette, or renderer derivation.
- Update this README when adding a query parameter, localStorage key,
  keyboard shortcut, chamber, or public `ThresholdsEngine` function.
- Keep `forgotten.key` non-sensitive. It is a static browser-readable base64
  artifact, not a secret store.
- Respect reduced-motion behavior; the renderer should still draw a coherent
  sigil when `prefers-reduced-motion: reduce` is active.
- Run `npm test` after changing `thresholds.js`, chamber markup/scripts, or
  keyboard/navigation behavior.

## Keyboard Shortcuts

All shortcuts are active when no input field is focused.

| Key | Action |
|-----|--------|
| `R` | Reseed — generate a new seed |
| `M` | Toggle the live manifest panel |
| `C` | Capture the current echo |
| `V` | Invoke a new omen (cycle verse) |
| `A` | Toggle ambient resonance audio |
| `P` | Advance phase (Observatory) |
| `Esc` | Dismiss the soft secret |

## The Resonance System

The ambient audio layer (`createResonanceCircuit`) uses a dual-oscillator Web Audio API setup — sawtooth and triangle waves passed through a LFO-modulated lowpass filter. Moving the pointer shifts the filter cutoff and oscillator detune in real time. The audio and the sigil breathe together: the LFO phase and filter envelope are exposed as live metrics that modulate the renderer's speed and noise each frame.

## Known Artifacts

- `threshold.yaml` — A lightweight manifest of unstable states.
- `forgotten.key` — A static base64-encoded coordinate. Readable in the memory chamber.
- `init.log` — The first record of the field collapsing.

## Contributions

See `CONTRIBUTING.md` if you intend to alter the resonance of this place. But remember: the room rewards patience more than force.

<!-- 
  A held gesture counts as a sentence here. 
  The same seed will always find the same hush. 
-->
