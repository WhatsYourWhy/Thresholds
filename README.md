# 🧬 Thresholds

> "Some repos are doors.  
> Some doors are closed for a reason."

![A fluctuating geometric sigil inside of a glowing digital window](preview_animation.webp)

> This repository was abandoned mid-incantation. It is not an application. It is a quiet room, preserved exactly as it was when the field last collapsed.

> If you're here by accident, close the tab. Nothing here will build into a product.  
> If you're here on purpose, the silence might mean something.

The original inscription stays. The door is deliberately open again: Thresholds is now a living artwork and a benchmark across model generations. Each generation may add a passage, while keeping the earlier rooms and their history legible. The [generation ledger](GENERATIONS.md) records what changed and what was actually verified.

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
npx playwright install chromium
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
| `H`   | Hold or release the field       |
| `P`   | Advance phase (Observatory)     |
| `Esc` | Dismiss the soft secret         |

## The Return

approach → listen → cross is the cycle the room admits to. But the room keeps a private ledger of every seed that reaches the crossing, held only on your machine. Arrive at the crossing a second time with a seed the ledger remembers, and the room opens a phase it does not advertise — slower, paler, and doubled, the sigil trailed by a ghost of where it just was.

Move across the sigil before that first crossing and the room keeps more than the seed: it gathers a sparse afterimage of the path your pointer or touch took through the field. On an earned return, a pale fragment travels that old gesture behind the living sigil. Reduced-motion visitors receive the complete path as a still trace.

The crossing ledger and afterimages stay in local browser storage. They are bounded, contain only normalized points, and are never placed in the ritual link. A return link handed to a stranger finds only the approach.

## A Held Field — Astra, September 2026

In the room or observatory, choose **Hold the field** or press `H`. The sigil rests exactly where it was; phase changes and geometry controls still shape it. Release it to continue. Sound has its own switch and can remain on while the image rests.

**Save keepsake · PNG** carries away the painted field, with its seed, phase, and generation inscribed below. This works after the page has loaded even without a connection. It does not export the crossing ledger, stored coordinates, or browser state. A return-phase picture can naturally include its visible afterimage. The PNG is an image, not a link that recreates an exact moving frame.

Visitors who prefer reduced motion get a still field automatically, including when that preference changes during a visit. The complete return trace remains visible. There is no idle drawing in this mode, and hidden tabs pause their rendering clock.

For the complete regression checks and a repeatable rendering-work comparison:

```bash
npm test
npm run benchmark:field
node tests/field-benchmark.cjs f7950a0
```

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
