(function (global) {
  const PHASES = ["approach", "listen", "cross"];
  // Phases the room never advertises. "return" only opens where a crossing
  // has already been recorded — the room keeps its own ledger.
  const HIDDEN_PHASES = ["return"];
  const TAU = Math.PI * 2;

  const PALETTE_FAMILIES = [
    {
      name: "glass",
      approach: {
        background: "#08111f",
        line: "#95f2ff",
        accent: "#ffd089",
        glow: "#224a7c",
        mist: "rgba(149, 242, 255, 0.12)",
        panel: "rgba(8, 15, 28, 0.74)",
      },
      listen: {
        background: "#0d1023",
        line: "#d7c8ff",
        accent: "#7fffd4",
        glow: "#483d8b",
        mist: "rgba(215, 200, 255, 0.14)",
        panel: "rgba(12, 10, 30, 0.76)",
      },
      cross: {
        background: "#150d16",
        line: "#ffb3e6",
        accent: "#ffd36f",
        glow: "#6f335b",
        mist: "rgba(255, 179, 230, 0.16)",
        panel: "rgba(28, 11, 26, 0.78)",
      },
      return: {
        background: "#0a1219",
        line: "#9fb6c4",
        accent: "#e8d9b0",
        glow: "#31465c",
        mist: "rgba(159, 182, 196, 0.10)",
        panel: "rgba(10, 16, 24, 0.78)",
      },
    },
    {
      name: "ember",
      approach: {
        background: "#120f16",
        line: "#f1d7b8",
        accent: "#89c2ff",
        glow: "#49312c",
        mist: "rgba(241, 215, 184, 0.12)",
        panel: "rgba(19, 13, 18, 0.74)",
      },
      listen: {
        background: "#11111e",
        line: "#8ce9ff",
        accent: "#ffbd7a",
        glow: "#2a4966",
        mist: "rgba(140, 233, 255, 0.14)",
        panel: "rgba(9, 14, 24, 0.76)",
      },
      cross: {
        background: "#170f12",
        line: "#ff9ec4",
        accent: "#f2e1a8",
        glow: "#693040",
        mist: "rgba(255, 158, 196, 0.14)",
        panel: "rgba(27, 10, 18, 0.78)",
      },
      return: {
        background: "#141013",
        line: "#d8c2b0",
        accent: "#a9c0d8",
        glow: "#3e3230",
        mist: "rgba(216, 194, 176, 0.10)",
        panel: "rgba(18, 14, 16, 0.78)",
      },
    },
    {
      name: "tidal",
      approach: {
        background: "#08131a",
        line: "#b7ffe5",
        accent: "#8fb9ff",
        glow: "#1f5060",
        mist: "rgba(183, 255, 229, 0.12)",
        panel: "rgba(6, 19, 24, 0.74)",
      },
      listen: {
        background: "#0b1120",
        line: "#c6d0ff",
        accent: "#8ff5ff",
        glow: "#32568f",
        mist: "rgba(198, 208, 255, 0.14)",
        panel: "rgba(9, 15, 34, 0.76)",
      },
      cross: {
        background: "#101118",
        line: "#ffd8f7",
        accent: "#8ee0b5",
        glow: "#534371",
        mist: "rgba(255, 216, 247, 0.15)",
        panel: "rgba(19, 13, 31, 0.78)",
      },
      return: {
        background: "#0a1116",
        line: "#a8c8bc",
        accent: "#b0c0e0",
        glow: "#2a4248",
        mist: "rgba(168, 200, 188, 0.10)",
        panel: "rgba(8, 16, 20, 0.78)",
      },
    },
    {
      name: "ash",
      approach: {
        background: "#0e0e12",
        line: "#c8c4d4",
        accent: "#e8c97a",
        glow: "#2a2830",
        mist: "rgba(200, 196, 212, 0.10)",
        panel: "rgba(14, 14, 20, 0.78)",
      },
      listen: {
        background: "#0c0d14",
        line: "#a3b8d8",
        accent: "#c4f0c4",
        glow: "#1e2c40",
        mist: "rgba(163, 184, 216, 0.12)",
        panel: "rgba(10, 13, 22, 0.80)",
      },
      cross: {
        background: "#100e14",
        line: "#d4b8e8",
        accent: "#f0d4a0",
        glow: "#302040",
        mist: "rgba(212, 184, 232, 0.14)",
        panel: "rgba(18, 12, 24, 0.80)",
      },
      return: {
        background: "#0f0e11",
        line: "#b0aeba",
        accent: "#d0c090",
        glow: "#26242c",
        mist: "rgba(176, 174, 186, 0.09)",
        panel: "rgba(15, 14, 18, 0.80)",
      },
    },
  ];

  const TEXT_LIBRARY = {
    approach: {
      titles: [
        "The room remembers your outline",
        "A quiet threshold takes your measure",
        "The first door is made of weather",
        "You arrive where the light hesitates",
        "Something here was waiting before you named it",
        "The field opens when you stop explaining yourself",
        "An old hush adjusts to your presence",
        "The approach is already the answer",
      ],
      whispers: [
        "Stand still long enough and the field begins to answer.",
        "The chamber is not locked. It is only listening first.",
        "Touch the surface lightly. The pattern bends toward notice.",
        "Everything here is unfinished on purpose.",
        "Attention without demand is the only key that fits.",
        "The room does not reward speed. It rewards return.",
        "What you brought in with you will settle. Give it a moment.",
        "The threshold has already decided to open. You are catching up.",
      ],
      mantras: [
        "Click, tap, or wait for the room to continue.",
        "Approach is the phase where the walls decide to soften.",
        "The sigil is not centered. It is gathering itself.",
        "The room is not asking you to understand. Only to stay.",
        "Your seed determines the palette. Your patience determines the rest.",
      ],
      secrets: [
        "A key can be hidden in plain text and still feel ceremonial.",
        "The room rewards patience more than force.",
        "Some passages open when attention stops demanding proof.",
        "The approach phase is where the room takes a breath. You are sharing it.",
        "Every threshold is a frequency. You are tuning without knowing it.",
      ],
    },
    listen: {
      titles: [
        "The walls begin to answer back",
        "Now the field leans closer",
        "The middle distance starts to speak",
        "The threshold hums between syllables",
        "Something under the geometry has learned your rhythm",
        "The room has memorized three things about you already",
        "A low frequency decides to become audible",
        "The listening is mutual now",
      ],
      whispers: [
        "The manifest shifts from file to omen once it is read aloud.",
        "Seed and phase are enough for the room to repeat itself.",
        "What looks random is only private.",
        "The observatory keeps the same pulse, only further away.",
        "You have been in this phase before. The room recalls the shape of your attention.",
        "Listening here is not passive. The sigil curves toward you.",
        "The field is not displaying itself. It is asking a question with no words.",
        "A hum without a source is still a hum. Follow it anyway.",
      ],
      mantras: [
        "Press M for the manifest. Press R if you want a different omen.",
        "Listening is where the geometry becomes personal.",
        "Hover near the center and watch the threads bow toward you.",
        "The room speaks in repetition. Return to the same seed and it remembers.",
        "This phase does not end. It graduates.",
      ],
      secrets: [
        "The forgotten key is less hidden than delayed.",
        "A held gesture counts as a sentence here.",
        "The same seed will always find the same hush.",
        "You are not decoding the sigil. The sigil is decoding you.",
        "The observatory holds the same seed from farther away. Distance clarifies.",
      ],
    },
    cross: {
      titles: [
        "The room agrees to open",
        "The crossing is softer than expected",
        "The threshold lets go without warning",
        "You have reached the side that looks back",
        "The room is now a memory of itself",
        "Something finished without you noticing the moment",
        "The crossing was never the hard part",
        "You arrived before you decided to",
      ],
      whispers: [
        "Nothing dramatic happens. The air simply decides to include you.",
        "Crossing does not end the ritual. It clarifies the edges.",
        "The hidden chamber was present from the start.",
        "Beauty is the only proof the room intends to offer.",
        "The room did not open for you. It opened with you.",
        "What you crossed was not a boundary. It was a tempo.",
        "The sigil does not celebrate. It continues, which is the same thing.",
        "You are in the part of the room that knows it is being remembered.",
      ],
      mantras: [
        "Stay a moment longer. The afterimage is part of it.",
        "A new seed changes the story without changing the rules.",
        "The memory chamber keeps the oldest clue in daylight.",
        "The cross phase is where the room exhales. You are inside that breath.",
        "Capture an echo before you leave. The shelf holds up to eight.",
      ],
      secrets: [
        "Crossing reveals that the room was an instrument all along.",
        "The secret is gentle because the threshold already trusts you.",
        "Every ending here is designed to be revisited.",
        "The room does not mark the crossing. You carry that yourself.",
        "A seed shared is a crossing shared. The ritual link holds the full state.",
      ],
    },
    return: {
      titles: [
        "The room already knows this shape",
        "You have stood here before",
        "The threshold repeats itself for you",
        "A door opens on its own memory",
        "The field greets you by outline",
        "Nothing here is surprised",
        "The second crossing is a recognition",
        "The room kept your silhouette warm",
      ],
      whispers: [
        "This phase does not exist for strangers. The room built it from your last visit.",
        "The sigil is following the path your hand left in the field. Watch the pale fragment travel.",
        "You crossed here once. The room has been rehearsing your return since.",
        "The afterimage is not decoration. It is your last gesture, normalized into light.",
        "Familiarity is a kind of light. The walls are dimmer and warmer for it.",
        "The room does not say welcome back. It simply stops introducing itself.",
        "What you left here was not a trace. It was a tuning.",
        "Every return is quieter than the crossing that earned it.",
      ],
      mantras: [
        "The return only opens where a crossing has been recorded.",
        "Advance again and the cycle begins new. The memory stays.",
        "The ghost ring lags the sigil on purpose. Memory is never on time.",
        "A forged return link finds only the approach. The room keeps its own ledger.",
        "You cannot be shown a return. You can only be owed one.",
      ],
      secrets: [
        "The room's ledger of crossings never leaves this machine.",
        "A return shared is only an approach for the one who follows.",
        "The pale wake follows coordinates kept only on this machine.",
        "Some phases are not on the map because they belong to you.",
        "The fourth phase was always here. It was waiting to recognize someone.",
      ],
    },
  };

  const DRIFT_LIBRARY = [
    "salt static",
    "half-open loop",
    "doorlight",
    "soft witness",
    "memory weather",
    "slow voltage",
    "echo ash",
    "glass breath",
    "hollow bloom",
    "field hush",
    "patient signal",
    "veiled index",
    "lantern math",
    "aftertone",
    "night pollen",
    "threshold rain",
    "quiet corridor",
    "borrowed resonance",
    "held frequency",
    "dim cartography",
    "interval fog",
    "tender static",
    "unnamed approach",
    "slow crossing",
    "open recursion",
    "light delay",
    "attentive hush",
    "field memory",
    "dissolved signal",
    "pale instrument",
    "corridor breath",
    "fractured calm",
  ];

  const VERSE_LIBRARY = {
    openings: [
      "Between glass and ember,",
      "At the lip of the quiet room,",
      "Under a patient signal,",
      "Where the doorlight hesitates,",
      "Inside the half-open loop,",
      "Beneath the corridor breath,",
      "Along the borrowed resonance,",
      "Through the interval fog,",
      "Past the unnamed approach,",
      "Within the attentive hush,",
    ],
    middles: [
      "your name becomes weather",
      "the sigil leans toward memory",
      "the field hums in borrowed gold",
      "attention turns the lock silently",
      "the corridor writes in soft static",
      "the room holds its breath around you",
      "something decides to include you",
      "the threshold adjusts its frequency",
      "light delays itself on purpose",
      "the crossing was always this quiet",
    ],
    endings: [
      "and the threshold keeps listening.",
      "until the walls answer back.",
      "while the hidden key stays warm.",
      "before the room remembers you first.",
      "as if crossing were a form of prayer.",
      "while the echo shelf fills slowly.",
      "until the field becomes familiar.",
      "as the sigil gathers its next shape.",
      "before the corridor decides to open.",
      "while patience does its invisible work.",
    ],
  };

  function sanitizeSeed(input) {
    if (typeof input !== "string") return "";
    return input
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 36);
  }

  function generateSeed() {
    const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
    const values = [];

    if (global.crypto && typeof global.crypto.getRandomValues === "function") {
      const buffer = new Uint32Array(4);
      global.crypto.getRandomValues(buffer);
      for (let i = 0; i < buffer.length; i += 1) {
        values.push(buffer[i]);
      }
    } else {
      for (let i = 0; i < 4; i += 1) {
        values.push(Math.floor(Math.random() * 0xffffffff));
      }
    }

    return values
      .map((value) => {
        let chunk = "";
        let working = value;
        for (let i = 0; i < 3; i += 1) {
          chunk += alphabet[working % alphabet.length];
          working = Math.floor(working / alphabet.length);
        }
        return chunk;
      })
      .join("-");
  }

  function parsePhase(input, allowHidden) {
    if (allowHidden && HIDDEN_PHASES.includes(input)) return input;
    return PHASES.includes(input) ? input : PHASES[0];
  }

  function nextPhase(phase) {
    if (phase === "return") return PHASES[0];
    const index = PHASES.indexOf(parsePhase(phase));
    return PHASES[(index + 1) % PHASES.length];
  }

  function parseColor(input, fallback) {
    if (!input || typeof input !== "string") return fallback;
    const clean = input.trim().replace(/^#/, "");
    if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(clean)) {
      return fallback;
    }

    if (clean.length === 3) {
      return `#${clean
        .split("")
        .map((part) => `${part}${part}`)
        .join("")
        .toLowerCase()}`;
    }

    return `#${clean.toLowerCase()}`;
  }

  function parseNumber(input, fallback, bounds) {
    if (input === null || input === undefined || input === "") return fallback;
    const parsed = Number(input);
    if (!Number.isFinite(parsed)) return fallback;

    let clamped = parsed;
    if (bounds && typeof bounds.min === "number") {
      clamped = Math.max(bounds.min, clamped);
    }
    if (bounds && typeof bounds.max === "number") {
      clamped = Math.min(bounds.max, clamped);
    }

    return clamped;
  }

  function hashString(input) {
    const str = String(input || "");
    let hash = 2166136261;
    for (let index = 0; index < str.length; index += 1) {
      hash ^= str.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function mulberry32(seed) {
    let value = seed >>> 0;
    return function () {
      value += 0x6d2b79f5;
      let step = value;
      step = Math.imul(step ^ (step >>> 15), step | 1);
      step ^= step + Math.imul(step ^ (step >>> 7), step | 61);
      return ((step ^ (step >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rngFrom(seedText) {
    return mulberry32(hashString(seedText));
  }

  function takeSample(list, count, rng) {
    const pool = list.slice();
    for (let index = pool.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(rng() * (index + 1));
      const current = pool[index];
      pool[index] = pool[swapIndex];
      pool[swapIndex] = current;
    }
    return pool.slice(0, count);
  }

  function toRgba(hex, alpha) {
    const clean = parseColor(hex, "#ffffff").slice(1);
    const red = parseInt(clean.slice(0, 2), 16);
    const green = parseInt(clean.slice(2, 4), 16);
    const blue = parseInt(clean.slice(4, 6), 16);
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  }

  function derivePalette(seed, phase, overrides) {
    const cleanSeed = sanitizeSeed(seed) || "threshold";
    const activePhase = parsePhase(phase, true);
    const safeOverrides = overrides || {};

    if (safeOverrides.void) {
      const voidBg = parseColor(safeOverrides.background, "#020206");
      const voidLine = parseColor(safeOverrides.line, "#8a2be2");
      const voidAccent = parseColor(safeOverrides.accent, "#00ffff");
      return {
        name: "void",
        background: voidBg,
        line: voidLine,
        accent: voidAccent,
        glow: "#1a0033",
        mist: "rgba(138, 43, 226, 0.12)",
        panel: "rgba(2, 2, 6, 0.85)",
        halo: "rgba(0, 255, 255, 0.15)",
        lineSoft: toRgba(voidLine, 0.18),
        accentSoft: toRgba(voidAccent, 0.22),
      };
    }

    const family =
      PALETTE_FAMILIES[hashString(cleanSeed) % PALETTE_FAMILIES.length];
    const base = family[activePhase];

    return {
      name: family.name,
      background: parseColor(safeOverrides.background, base.background),
      line: parseColor(safeOverrides.line, base.line),
      accent: parseColor(safeOverrides.accent, base.accent),
      glow: base.glow,
      mist: base.mist,
      panel: base.panel,
      halo: toRgba(base.accent, 0.16),
      lineSoft: toRgba(parseColor(safeOverrides.line, base.line), 0.18),
      accentSoft: toRgba(parseColor(safeOverrides.accent, base.accent), 0.22),
    };
  }

  function deriveText(seed, phase) {
    const cleanSeed = sanitizeSeed(seed) || "threshold";
    const activePhase = parsePhase(phase, true);
    const library = TEXT_LIBRARY[activePhase];
    const rng = rngFrom(`${cleanSeed}:${activePhase}:text`);

    return {
      title: library.titles[Math.floor(rng() * library.titles.length)],
      whisper: library.whispers[Math.floor(rng() * library.whispers.length)],
      mantra: library.mantras[Math.floor(rng() * library.mantras.length)],
      secret: library.secrets[Math.floor(rng() * library.secrets.length)],
      drift: takeSample(DRIFT_LIBRARY, 5, rng),
      glyph: takeSample(["<><", "/\\/", "[]~", "{::}", "o-o"], 1, rng)[0],
    };
  }

  function deriveVerse(seed, phase, variant) {
    const cleanSeed = sanitizeSeed(seed) || "threshold";
    const activePhase = parsePhase(phase, true);
    const safeVariant = Number.isFinite(Number(variant)) ? Number(variant) : 0;
    const rng = rngFrom(`${cleanSeed}:${activePhase}:verse:${safeVariant}`);
    const opening =
      VERSE_LIBRARY.openings[Math.floor(rng() * VERSE_LIBRARY.openings.length)];
    const middle =
      VERSE_LIBRARY.middles[Math.floor(rng() * VERSE_LIBRARY.middles.length)];
    const ending =
      VERSE_LIBRARY.endings[Math.floor(rng() * VERSE_LIBRARY.endings.length)];

    return `${opening} ${middle}, ${ending}`;
  }

  function deriveSigilConfig(options) {
    const safeOptions = options || {};
    const cleanSeed = sanitizeSeed(safeOptions.seed) || "threshold";
    const activePhase = parsePhase(safeOptions.phase, true);
    const reducedMotion = Boolean(safeOptions.reducedMotion);
    const isReturn = activePhase === "return";
    const phaseIndex = isReturn ? 3 : PHASES.indexOf(activePhase);
    const rng = rngFrom(`${cleanSeed}:${activePhase}:sigil`);
    const overrides = safeOptions.overrides || {};
    const palette = derivePalette(cleanSeed, activePhase, overrides);

    const baseIterations = 128 + phaseIndex * 24 + Math.floor(rng() * 36);
    const baseOrbit = 0.28 + phaseIndex * 0.04 + rng() * 0.08;
    const baseNoise = 0.22 + rng() * 0.36;
    // The return moves at a memory's pace — slower than any living phase.
    const baseSpeed =
      (0.35 + rng() * 0.32 + phaseIndex * 0.08) * (isReturn ? 0.55 : 1);

    const MODES = ["orbital", "constellation", "spiral", "void"];
    const defaultMode = MODES[hashString(cleanSeed) % (MODES.length - 1)];
    const mode =
      overrides.mode && MODES.includes(overrides.mode)
        ? overrides.mode
        : defaultMode;

    return {
      seed: cleanSeed,
      phase: activePhase,
      phaseIndex,
      reducedMotion,
      palette,
      mode,
      iterations: Math.round(
        parseNumber(overrides.iterations, baseIterations, {
          min: 24,
          max: 720,
        }),
      ),
      orbitRadius: parseNumber(overrides.orbitRadius, baseOrbit, {
        min: 0,
        max: 1,
      }),
      noise: parseNumber(overrides.noise, baseNoise, {
        min: 0,
        max: 1,
      }),
      speed: parseNumber(overrides.speed, baseSpeed, {
        min: 0,
        max: 3,
      }),
    };
  }

  function parseManifest(text) {
    return String(text || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => {
        const divider = line.indexOf(":");
        if (divider === -1) {
          return { key: line, value: "" };
        }
        return {
          key: line.slice(0, divider).trim(),
          value: line.slice(divider + 1).trim(),
        };
      });
  }

  function decodeBase64(input) {
    const clean = String(input || "").trim();
    if (!clean) return "";

    try {
      if (typeof global.atob === "function") {
        return global.atob(clean);
      }
    } catch (error) {
      return "";
    }

    return "";
  }

  function createSigilRenderer(options) {
    const safeOptions = options || {};
    const canvas = safeOptions.canvas;
    const audioSource = safeOptions.audioSource || null;
    const context =
      canvas && typeof canvas.getContext === "function"
        ? canvas.getContext("2d")
        : null;

    if (!canvas || !context) {
      return {
        resize: function () {},
        setPaused: function () {},
        setPointer: function () {},
        clearPointer: function () {},
        setMemoryPath: function () {},
        setState: function () {},
        getState: function () {
          return {
            seed: sanitizeSeed(safeOptions.seed) || "threshold",
            phase: parsePhase(safeOptions.phase),
            memoryPathLength: 0,
          };
        },
        destroy: function () {},
      };
    }

    // Painting and scheduling are kept apart. A frame is requested only while
    // the field is moving, or once when something about it changes; a held or
    // reduced-motion field is a still that costs nothing between changes.
    const MAX_DPR = 2;
    const MAX_STEP_MS = 100;
    let dpr = 1;
    let frameHandle = null;
    let needsMeasure = true;
    // Reduced motion starts as a still unless the page says otherwise.
    let paused =
      typeof safeOptions.paused === "boolean"
        ? safeOptions.paused
        : Boolean(safeOptions.reducedMotion);
    let lastTime = null;
    let elapsed = 0;
    let frameCount = 0;
    let destroyed = false;
    let state = {
      seed: sanitizeSeed(safeOptions.seed) || generateSeed(),
      phase: parsePhase(safeOptions.phase, true),
      reducedMotion: Boolean(safeOptions.reducedMotion),
      overrides: safeOptions.overrides || {},
    };
    let pointer = {
      x: 0.5,
      y: 0.5,
      active: false,
    };
    let pointerEase = {
      x: 0.5,
      y: 0.5,
    };
    let memoryPath = normalizeMemoryPath(safeOptions.memoryPath);
    let memoryPathStartedAt = null;
    let spec = buildSpec();

    function normalizeMemoryPath(nextPath) {
      if (!Array.isArray(nextPath)) return [];
      return nextPath
        .filter(
          (point) =>
            point &&
            typeof point.x === "number" &&
            Number.isFinite(point.x) &&
            typeof point.y === "number" &&
            Number.isFinite(point.y),
        )
        .map((point) => ({
          x: Math.min(1, Math.max(0, point.x)),
          y: Math.min(1, Math.max(0, point.y)),
        }))
        .slice(-64);
    }

    function buildSpec() {
      const config = deriveSigilConfig(state);
      const rng = rngFrom(`${config.seed}:${config.phase}:dots`);
      const dots = [];

      const isSpiral = config.mode === "spiral";
      for (let index = 0; index < config.iterations; index += 1) {
        const theta =
          (index / config.iterations) * TAU * (isSpiral ? 3.0 : 1.0);
        const baseRadius = isSpiral
          ? 0.05 + (index / config.iterations) * (config.orbitRadius * 0.9)
          : config.orbitRadius;
        dots.push({
          theta,
          drift: rng() * TAU,
          radius:
            baseRadius +
            (rng() - 0.5) * (isSpiral ? 0.05 : 0.18) +
            Math.sin(theta * (2 + (index % 5))) * 0.06,
          weight: 0.55 + rng() * 1.35,
          band: Math.floor(rng() * 3),
          arc: 0.12 + rng() * 0.24,
        });
      }

      const sky = rngFrom(config.seed + ":sky");
      const stars = safeOptions.dial
        ? Array.from({ length: 240 }, () => [sky() - 0.5, sky() - 0.5, sky()])
        : [];
      return {
        config,
        stars,
        dots,
      };
    }

    // Reads layout once per size change, never once per frame. Density is
    // capped so very dense phone screens do not get a huge backing store.
    function measure() {
      needsMeasure = false;
      dpr = Math.min(MAX_DPR, Math.max(1, global.devicePixelRatio || 1));
      const bounds = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(bounds.width * dpr));
      const height = Math.max(1, Math.round(bounds.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function isHidden() {
      return Boolean(global.document && global.document.hidden);
    }

    function isMoving() {
      return !paused && !destroyed && !isHidden();
    }

    function requestFrame() {
      if (destroyed || isHidden() || frameHandle !== null) return;
      frameHandle = global.requestAnimationFrame(tick);
    }

    function cancelFrame() {
      if (frameHandle !== null) global.cancelAnimationFrame(frameHandle);
      frameHandle = null;
      lastTime = null;
    }

    function tick(now) {
      frameHandle = null;
      if (destroyed || isHidden()) return;
      if (isMoving()) {
        // A long gap (a slow frame or a tab coming back) moves the clock by at
        // most one short step, so the field resumes where it was.
        if (lastTime !== null) {
          elapsed += Math.min(MAX_STEP_MS, Math.max(0, now - lastTime));
        }
        lastTime = now;
      } else {
        lastTime = null;
      }
      drawFrame();
      if (isMoving()) requestFrame();
    }

    // Something about a still field changed: paint it now. A moving field
    // already has its next frame queued and will pick the change up there.
    function refresh() {
      if (destroyed || isHidden()) return;
      if (isMoving()) requestFrame();
      else drawFrame();
    }

    function resize() {
      if (destroyed) return;
      needsMeasure = true;
      refresh();
    }

    function onVisibilityChange() {
      cancelFrame();
      if (!isHidden()) refresh();
    }

    function clearSurface() {
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.restore();
    }

    function drawBackground(width, height, config) {
      context.fillStyle = config.palette.background;
      context.fillRect(0, 0, width, height);

      const glowX = width * (0.5 + (pointerEase.x - 0.5) * 0.18);
      const glowY = height * (0.48 + (pointerEase.y - 0.5) * 0.12);

      const bloom = context.createRadialGradient(
        glowX,
        glowY,
        width * 0.02,
        glowX,
        glowY,
        width * 0.55,
      );
      bloom.addColorStop(0, config.palette.halo);
      bloom.addColorStop(0.45, config.palette.mist);
      bloom.addColorStop(1, "rgba(0, 0, 0, 0)");
      context.fillStyle = bloom;
      context.fillRect(0, 0, width, height);

      const veil = context.createLinearGradient(0, 0, width, height);
      veil.addColorStop(0, "rgba(255, 255, 255, 0.015)");
      veil.addColorStop(0.5, "rgba(255, 255, 255, 0)");
      veil.addColorStop(1, "rgba(0, 0, 0, 0.22)");
      context.fillStyle = veil;
      context.fillRect(0, 0, width, height);
    }

    function drawMemoryPath(width, height, config, timestamp) {
      if (config.phase !== "return" || memoryPath.length < 2) return;

      const points = memoryPath.map((point) => ({
        x: point.x * width,
        y: point.y * height,
      }));
      const drawCurve = (path) => {
        if (path.length < 2) return;
        context.beginPath();
        context.moveTo(path[0].x, path[0].y);
        for (let index = 1; index < path.length - 1; index += 1) {
          const point = path[index];
          const next = path[index + 1];
          context.quadraticCurveTo(
            point.x,
            point.y,
            (point.x + next.x) / 2,
            (point.y + next.y) / 2,
          );
        }
        const last = path[path.length - 1];
        context.lineTo(last.x, last.y);
      };

      context.save();
      context.globalCompositeOperation = "lighter";
      context.lineCap = "round";
      context.lineJoin = "round";

      // The whole gesture remains barely present, like a crease in the field.
      drawCurve(points);
      context.strokeStyle = toRgba(config.palette.line, 0.1);
      context.lineWidth = 1;
      context.stroke();

      // A brighter fragment travels the old route. Reduced-motion visitors get
      // the complete afterimage without the replay.
      if (memoryPathStartedAt === null) memoryPathStartedAt = timestamp;
      const progress = state.reducedMotion
        ? 1
        : ((timestamp - memoryPathStartedAt) * 0.000075) % 1;
      const headIndex = Math.max(
        1,
        Math.min(points.length - 1, Math.floor(progress * points.length)),
      );
      const tailIndex = state.reducedMotion
        ? 0
        : Math.max(0, headIndex - Math.ceil(points.length * 0.28));
      const wake = points.slice(tailIndex, headIndex + 1);
      drawCurve(wake);
      context.shadowColor = config.palette.accent;
      context.shadowBlur = state.reducedMotion ? 5 : 9;
      context.strokeStyle = toRgba(config.palette.accent, 0.34);
      context.lineWidth = 1.35;
      context.stroke();

      const head = points[headIndex];
      context.beginPath();
      context.arc(head.x, head.y, state.reducedMotion ? 2.2 : 2.8, 0, TAU);
      context.fillStyle = toRgba(config.palette.accent, 0.56);
      context.fill();
      context.restore();
    }

    // A seed keeps its sky as the room changes phase.
    function drawDial(size, palette, time) {
      context.save();
      context.scale(size, size);
      context.fillStyle = palette.line;
      for (const [x, y, light] of spec.stars) {
        const radius = 0.0009 + light ** 5 * 0.0025;
        context.globalAlpha = 0.2 + light * 0.65;
        context.fillRect(x, y, radius, radius);
      }
      context.strokeStyle = palette.line;
      context.lineWidth = 0.75 / size;
      context.globalAlpha = 0.32;
      for (const radius of [0.308, 0.397, 0.436]) {
        context.beginPath();
        context.arc(0, 0, radius, 0, TAU);
        context.stroke();
      }
      context.beginPath();
      for (let i = 0; i < 120; i++) {
        context.moveTo(0, -0.425);
        context.lineTo(0, i % 10 === 0 ? -0.386 : i % 5 === 0 ? -0.405 : -0.416);
        context.rotate(TAU / 120);
      }
      context.globalAlpha = 0.7;
      context.stroke();
      context.rotate(time / 24000);
      context.fillStyle = palette.accent;
      context.globalAlpha = 1;
      for (let i = 0; i < 4; i++) {
        context.beginPath();
        context.moveTo(0, -0.462);
        context.lineTo(0.009, -0.436);
        context.lineTo(0, -0.41);
        context.lineTo(-0.009, -0.436);
        context.fill();
        context.rotate(TAU / 4);
      }
      for (const [angle, speed, weight] of spec.stars.slice(0, 7)) {
        context.beginPath();
        context.arc(0.308 * Math.cos(angle * TAU + speed * time / 4000),
          0.308 * Math.sin(angle * TAU + speed * time / 4000),
          0.004 + weight * 0.006, 0, TAU);
        context.fill();
      }
      context.restore();
    }

    function setPaused(value) {
      const next = Boolean(value);
      if (paused === next || destroyed) return;
      paused = next;
      // Holding keeps the exact painted frame; releasing picks up the clock
      // where it stopped.
      cancelFrame();
      if (!paused) requestFrame();
    }

    function drawFrame() {
      if (destroyed) return;
      const timestamp = elapsed;
      if (needsMeasure) measure();
      clearSurface();
      frameCount += 1;

      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      const config = spec.config;

      // Audio-visual coupling: read live synth metrics and breathe them into the frame
      let audioSpeedMod = 1.0;
      let audioNoiseMod = 1.0;
      // A still field ignores the live synth, so a repaint matches what was held.
      if (
        isMoving() &&
        audioSource &&
        typeof audioSource.getMetrics === "function"
      ) {
        const metrics = audioSource.getMetrics();
        // LFO phase oscillates -1..1 at ~0.18Hz; map to a gentle speed breath ±6%
        audioSpeedMod = 1.0 + metrics.lfoPhase * 0.06;
        // Filter envelope (0..1) maps to a gentle noise swell ±4%
        audioNoiseMod = 1.0 + (metrics.filterEnvelope - 0.5) * 0.08;
      }

      const pulse =
        timestamp * 0.001 * Math.max(0.12, config.speed * audioSpeedMod);
      const scale =
        Math.min(width, height) * (state.reducedMotion ? 0.31 : 0.36);
      const pointerAttract = pointer.active ? 0.12 : 0.05;

      if (!paused) {
        pointerEase.x += (pointer.x - pointerEase.x) * 0.08;
        pointerEase.y += (pointer.y - pointerEase.y) * 0.08;
      }

      drawBackground(width, height, config);
      drawMemoryPath(width, height, config, timestamp);

      context.save();
      context.translate(width / 2, height / 2);
      if (safeOptions.dial) drawDial(Math.min(width, height), config.palette, timestamp);

      const rotation = state.reducedMotion
        ? Math.sin(pulse * 0.2) * 0.02
        : Math.sin(pulse * 0.5) * 0.08;
      context.rotate(rotation);

      const points = [];
      for (let index = 0; index < spec.dots.length; index += 1) {
        const dot = spec.dots[index];
        const wobble =
          Math.sin(pulse * 1.4 + dot.drift) *
          (config.noise * audioNoiseMod) *
          (state.reducedMotion ? 0.08 : 0.18);
        const angle =
          dot.theta +
          Math.sin(pulse + dot.drift * 0.7) * config.noise * 0.14 +
          dot.arc * Math.sin(pulse * 0.7 + index * 0.015);
        const radius = Math.max(0.08, dot.radius + wobble) * scale;

        let x = Math.cos(angle) * radius;
        let y = Math.sin(angle) * radius;

        const pointerX = (pointerEase.x - 0.5) * width * 0.42;
        const pointerY = (pointerEase.y - 0.5) * height * 0.32;
        const distance = Math.hypot(pointerX - x, pointerY - y);
        const influence =
          Math.max(0, 1 - distance / (scale * 1.1)) * pointerAttract;

        x += (pointerX - x) * influence * dot.weight;
        y += (pointerY - y) * influence * dot.weight;

        points.push({ x, y, angle, dot });
      }

      if (config.mode === "constellation") {
        const step = Math.max(2, Math.floor(points.length / 6));
        for (let i = 0; i < points.length; i++) {
          const p1 = points[i];
          const p2 = points[(i + 1) % points.length];
          const p3 = points[(i + step) % points.length];

          context.beginPath();
          context.moveTo(p1.x, p1.y);
          context.lineTo(p2.x, p2.y);
          context.strokeStyle = toRgba(
            config.palette.line,
            0.28 + p1.dot.weight * 0.05,
          );
          context.lineWidth = 0.8;
          context.stroke();

          if (i % 2 === 0) {
            context.beginPath();
            context.moveTo(p1.x, p1.y);
            context.lineTo(p3.x, p3.y);
            context.strokeStyle = toRgba(config.palette.accent, 0.15);
            context.lineWidth = 0.6;
            context.stroke();
          }
        }
      } else if (config.mode === "spiral") {
        context.beginPath();
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          if (i === 0) {
            context.moveTo(p.x, p.y);
          } else {
            const prev = points[i - 1];
            const cx = (prev.x + p.x) / 2;
            const cy = (prev.y + p.y) / 2;
            context.quadraticCurveTo(prev.x, prev.y, cx, cy);
          }
        }
        context.strokeStyle = toRgba(config.palette.line, 0.4);
        context.lineWidth = 1.0;
        context.stroke();

        for (let i = 0; i < points.length; i += 4) {
          const p = points[i];
          context.beginPath();
          context.moveTo(p.x, p.y);
          context.lineTo(p.x * 0.2, p.y * 0.2);
          context.strokeStyle = toRgba(config.palette.accent, 0.12);
          context.lineWidth = 0.5;
          context.stroke();
        }
      } else if (config.mode === "void") {
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          context.beginPath();
          context.moveTo(p.x, p.y);
          const midX = p.x * 0.5;
          const midY = p.y * 0.5;
          const perpX = -p.y * 0.15;
          const perpY = p.x * 0.15;
          const controlX = midX + perpX + (pointerEase.x - 0.5) * 15;
          const controlY = midY + perpY + (pointerEase.y - 0.5) * 15;
          context.quadraticCurveTo(controlX, controlY, 0, 0);
          context.strokeStyle = toRgba(
            config.palette.line,
            0.18 + p.dot.weight * 0.04,
          );
          context.lineWidth = 0.5 + p.dot.weight * 0.15;
          context.stroke();
        }
      } else {
        // orbital (default)
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          const innerRadius = scale * (0.15 + p.dot.weight * 0.015);
          const innerAngle = p.angle - 0.12;
          const innerX = Math.cos(innerAngle) * innerRadius;
          const innerY = Math.sin(innerAngle) * innerRadius;
          const bendX = (innerX + p.x) / 2 + Math.sin(pulse + p.dot.drift) * 10;
          const bendY =
            (innerY + p.y) / 2 + Math.cos(pulse * 0.8 + p.dot.drift) * 10;

          context.beginPath();
          context.moveTo(innerX, innerY);
          context.quadraticCurveTo(bendX, bendY, p.x, p.y);
          context.strokeStyle =
            p.dot.band === 0
              ? toRgba(config.palette.accent, 0.62)
              : toRgba(config.palette.line, 0.42 + p.dot.weight * 0.08);
          context.lineWidth =
            p.dot.band === 0 ? 1.7 : 0.9 + p.dot.weight * 0.35;
          context.stroke();
        }
      }

      // Draw dots for all modes
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        context.beginPath();
        context.arc(p.x, p.y, p.dot.band === 0 ? 2.1 : 1.45, 0, TAU);
        context.fillStyle =
          p.dot.band === 0
            ? toRgba(config.palette.accent, 0.9)
            : toRgba(config.palette.line, 0.82);
        context.fill();
      }

      if (config.phase === "return") {
        // The ghost ring: the sigil remembering where it just was.
        // It lags the living pattern by a slowly breathing angle.
        const lag = state.reducedMotion
          ? 0.2
          : 0.24 + Math.sin(pulse * 0.35) * 0.07;
        const cosL = Math.cos(-lag);
        const sinL = Math.sin(-lag);
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          const gx = p.x * cosL - p.y * sinL;
          const gy = p.x * sinL + p.y * cosL;

          context.beginPath();
          context.moveTo(gx, gy);
          context.lineTo(p.x, p.y);
          context.strokeStyle = toRgba(config.palette.line, 0.07);
          context.lineWidth = 0.5;
          context.stroke();

          context.beginPath();
          context.arc(gx, gy, p.dot.band === 0 ? 1.6 : 1.05, 0, TAU);
          context.fillStyle =
            p.dot.band === 0
              ? toRgba(config.palette.accent, 0.3)
              : toRgba(config.palette.line, 0.24);
          context.fill();
        }
      }

      if (config.mode === "void") {
        context.beginPath();
        context.arc(0, 0, scale * 0.28, 0, TAU);
        context.fillStyle = config.palette.background;
        context.fill();

        for (let r = 1; r <= 4; r++) {
          context.beginPath();
          context.arc(0, 0, scale * (0.28 + r * 0.015), 0, TAU);
          context.strokeStyle = toRgba(config.palette.accent, 0.3 / r);
          context.lineWidth = 1.6;
          context.stroke();
        }
      } else {
        context.beginPath();
        context.arc(0, 0, scale * 0.18, 0, TAU);
        context.fillStyle = toRgba(config.palette.accent, 0.12);
        context.fill();

        context.beginPath();
        context.arc(0, 0, scale * 0.12, 0, TAU);
        context.strokeStyle = toRgba(config.palette.line, 0.48);
        context.lineWidth = 1.4;
        context.stroke();
      }

      context.restore();
    }

    function setPointer(next) {
      if (!next || typeof next.x !== "number" || typeof next.y !== "number") {
        pointer.active = false;
        return;
      }

      pointer.x = Math.min(1, Math.max(0, next.x));
      pointer.y = Math.min(1, Math.max(0, next.y));
      pointer.active = next.active !== false;
    }

    function clearPointer() {
      pointer.active = false;
      pointer.x = 0.5;
      pointer.y = 0.5;
    }

    function setMemoryPath(nextPath) {
      memoryPath = normalizeMemoryPath(nextPath);
      memoryPathStartedAt = null;
      refresh();
    }

    function setState(nextState) {
      const incoming = nextState || {};
      state = {
        seed: sanitizeSeed(incoming.seed) || state.seed,
        phase: parsePhase(incoming.phase || state.phase, true),
        reducedMotion:
          typeof incoming.reducedMotion === "boolean"
            ? incoming.reducedMotion
            : state.reducedMotion,
        overrides: incoming.overrides || state.overrides,
      };
      spec = buildSpec();
      refresh();
    }

    function getState() {
      return {
        seed: state.seed,
        phase: state.phase,
        reducedMotion: state.reducedMotion,
        overrides: state.overrides,
        config: spec.config,
        memoryPathLength: memoryPath.length,
        paused,
        elapsed,
        frameCount,
        framePending: frameHandle !== null,
      };
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelFrame();
      if (resizeObserver) resizeObserver.disconnect();
      global.removeEventListener("resize", resize);
      if (global.document && global.document.removeEventListener) {
        global.document.removeEventListener(
          "visibilitychange",
          onVisibilityChange,
        );
      }
    }

    // Element size changes (panels opening, the mobile layout) arrive through
    // ResizeObserver; window resize also covers zoom and density changes.
    const resizeObserver =
      typeof global.ResizeObserver === "function"
        ? new global.ResizeObserver(resize)
        : null;
    if (resizeObserver) resizeObserver.observe(canvas);
    global.addEventListener("resize", resize);
    if (global.document && global.document.addEventListener) {
      global.document.addEventListener("visibilitychange", onVisibilityChange);
    }
    // The first frame is painted at once, so a page never opens on a blank field.
    if (!isHidden()) {
      drawFrame();
      if (isMoving()) requestFrame();
    }

    return {
      resize,
      setPaused,
      setPointer,
      clearPointer,
      setMemoryPath,
      setState,
      getState,
      destroy,
    };
  }

  function createResonanceCircuit() {
    let ctx = null;
    let osc1 = null;
    let osc2 = null;
    let filter = null;
    let gainNode = null;
    let lfo = null;
    let lfoGain = null;
    let delayNode = null;
    let feedbackGain = null;
    let wetGain = null;
    let active = false;
    let lfoPhaseOffset = 0;
    let filterEnvelopeValue = 0.5;
    let pendingSeed = null;
    let isVoidModeActive = false;
    let lastSeed = "threshold";
    let currentPaletteName = "glass";
    let hasExplicitPalette = false;

    const PALETTE_AUDIO_CONFIGS = {
      glass: {
        osc1Type: "triangle",
        osc2Type: "sine",
        baseDelayTime: 0.35,
        baseFeedback: 0.45,
        baseWet: 0.22,
        Q: 5.5,
      },
      ember: {
        osc1Type: "sawtooth",
        osc2Type: "triangle",
        baseDelayTime: 0.5,
        baseFeedback: 0.35,
        baseWet: 0.15,
        Q: 3.5,
      },
      tidal: {
        osc1Type: "sine",
        osc2Type: "triangle",
        baseDelayTime: 0.8,
        baseFeedback: 0.4,
        baseWet: 0.18,
        Q: 2.0,
      },
      ash: {
        osc1Type: "sawtooth",
        osc2Type: "sawtooth",
        baseDelayTime: 0.6,
        baseFeedback: 0.2,
        baseWet: 0.12,
        Q: 1.5,
      },
      void: {
        osc1Type: "sawtooth",
        osc2Type: "triangle",
        baseDelayTime: 1.2,
        baseFeedback: 0.55,
        baseWet: 0.26,
        Q: 2.5,
      },
    };

    function init() {
      if (ctx) return;
      const AudioContextClass =
        global.AudioContext || global.webkitAudioContext;
      if (!AudioContextClass) return;

      ctx = new AudioContextClass();
      osc1 = ctx.createOscillator();
      osc2 = ctx.createOscillator();
      filter = ctx.createBiquadFilter();
      gainNode = ctx.createGain();
      delayNode = ctx.createDelay(2.0);
      feedbackGain = ctx.createGain();
      wetGain = ctx.createGain();

      // Initialise delay gains from the active palette so the feedback loop
      // never runs at the createGain() default of 1.0 before setPointer fires.
      {
        const _isVoid = isVoidModeActive || currentPaletteName === "void";
        const _key = _isVoid ? "void" : currentPaletteName;
        const _cfg = PALETTE_AUDIO_CONFIGS[_key] || PALETTE_AUDIO_CONFIGS.glass;
        feedbackGain.gain.value = _cfg.baseFeedback;
        wetGain.gain.value = _cfg.baseWet;
      }

      osc1.type = "sawtooth";
      osc1.frequency.value = 55.0;

      osc2.type = "triangle";
      osc2.frequency.value = 55.3;

      filter.type = "lowpass";
      filter.frequency.value = 220;
      filter.Q.value = 4.5;

      lfo = ctx.createOscillator();
      lfoGain = ctx.createGain();
      lfo.frequency.value = 0.18;
      lfoGain.gain.value = 45;

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      osc1.connect(filter);
      osc2.connect(filter);

      // Dry path
      filter.connect(gainNode);

      // Wet path (delay loop)
      filter.connect(delayNode);
      delayNode.connect(wetGain);
      wetGain.connect(gainNode);

      // Feedback loop
      delayNode.connect(feedbackGain);
      feedbackGain.connect(delayNode);

      gainNode.connect(ctx.destination);

      gainNode.gain.setValueAtTime(0, ctx.currentTime);

      osc1.start();
      osc2.start();
      lfo.start();

      // Apply any seed that arrived before init
      if (pendingSeed !== null) {
        applySeedToNodes(pendingSeed);
        pendingSeed = null;
      }
      applyPaletteSettings();
    }

    function applyPaletteSettings() {
      const isVoid = isVoidModeActive || currentPaletteName === "void";
      const configKey = isVoid ? "void" : currentPaletteName;
      const config =
        PALETTE_AUDIO_CONFIGS[configKey] || PALETTE_AUDIO_CONFIGS.glass;

      if (osc1 && osc2 && filter && delayNode) {
        osc1.type = config.osc1Type;
        osc2.type = config.osc2Type;
        filter.Q.setTargetAtTime(config.Q, ctx.currentTime, 0.4);
        delayNode.delayTime.setTargetAtTime(
          config.baseDelayTime,
          ctx.currentTime,
          0.6,
        );
        applySeedToNodes(lastSeed);
      }
    }

    function enable() {
      init();
      if (ctx && ctx.state === "suspended") {
        ctx.resume();
      }
      if (gainNode) {
        const currGain = gainNode.gain.value;
        gainNode.gain.setValueAtTime(currGain, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.2);
      }
      active = true;
    }

    function disable() {
      if (gainNode) {
        const currGain = gainNode.gain.value;
        gainNode.gain.setValueAtTime(currGain, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
      }
      active = false;
    }

    function setPointer(x, y, phase) {
      if (
        !active ||
        !filter ||
        !osc2 ||
        !ctx ||
        !delayNode ||
        !feedbackGain ||
        !wetGain
      )
        return;

      const height = 1 - y;
      const targetCutoff = 120 + height * 560;
      filter.frequency.setTargetAtTime(targetCutoff, ctx.currentTime, 0.2);
      // Track normalised filter envelope for renderer coupling
      filterEnvelopeValue = (targetCutoff - 120) / 560;

      const baseFreq = osc1.frequency.value;
      const detuneAmount = (x - 0.5) * (baseFreq * 0.08);
      osc2.frequency.setTargetAtTime(
        baseFreq + detuneAmount,
        ctx.currentTime,
        0.3,
      );

      const isVoid = isVoidModeActive || currentPaletteName === "void";
      const configKey = isVoid ? "void" : currentPaletteName;
      const config =
        PALETTE_AUDIO_CONFIGS[configKey] || PALETTE_AUDIO_CONFIGS.glass;

      // Modulate feedback based on X
      const targetFeedback = Math.max(
        0.05,
        Math.min(0.85, config.baseFeedback * (0.4 + x * 1.2)),
      );
      feedbackGain.gain.setTargetAtTime(targetFeedback, ctx.currentTime, 0.3);

      // Modulate wet mix based on Y (height = 1 - y)
      const targetWet = Math.max(
        0.01,
        Math.min(0.7, config.baseWet * (0.3 + height * 1.4)),
      );
      wetGain.gain.setTargetAtTime(targetWet, ctx.currentTime, 0.2);

      let volume = 0.08;
      if (phase === "approach") volume = 0.06;
      if (phase === "listen") volume = 0.09;
      if (phase === "cross") volume = 0.12;
      if (phase === "return") volume = 0.07;
      gainNode.gain.setTargetAtTime(volume, ctx.currentTime, 0.4);
    }

    function applySeedToNodes(seed) {
      if (!osc1 || !osc2 || !ctx) return;
      const hash = hashString(seed || "threshold");
      const baseNotes = [41.2, 43.65, 49.0, 55.0, 65.41];
      let rootNote = baseNotes[hash % baseNotes.length];
      const isVoid = isVoidModeActive || currentPaletteName === "void";
      if (isVoid) {
        rootNote = rootNote * 0.5;
      }
      osc1.frequency.setTargetAtTime(rootNote, ctx.currentTime, 0.8);
      osc2.frequency.setTargetAtTime(
        rootNote * (isVoid ? 1.003 : 1.006),
        ctx.currentTime,
        0.8,
      );
    }

    function setSeed(seed) {
      lastSeed = seed || "threshold";
      if (!hasExplicitPalette) {
        const hash = hashString(lastSeed);
        const derivedPaletteFamily =
          PALETTE_FAMILIES[hash % PALETTE_FAMILIES.length].name;
        currentPaletteName = derivedPaletteFamily;
      }
      // Always pre-warm pitch regardless of active state
      if (!ctx) {
        // Store for when init() is called
        pendingSeed = lastSeed;
        return;
      }
      if (!osc1 || !osc2) return;
      applyPaletteSettings();
    }

    function setVoidMode(enabled) {
      isVoidModeActive = !!enabled;
      if (ctx && (osc1 || osc2)) {
        applyPaletteSettings();
      }
    }

    function setPalette(paletteName) {
      if (paletteName && PALETTE_AUDIO_CONFIGS[paletteName]) {
        currentPaletteName = paletteName;
        hasExplicitPalette = true;
      }
      if (ctx && osc1 && osc2) {
        applyPaletteSettings();
      }
    }

    // Returns live metrics for audio-visual coupling
    function getMetrics() {
      if (!ctx) return { lfoPhase: 0, filterEnvelope: 0.5, active: false };
      // Approximate LFO phase from currentTime — 0.18Hz period = ~5.56s
      const lfoPhase = Math.sin(
        ctx.currentTime * 2 * Math.PI * 0.18 + lfoPhaseOffset,
      );
      return {
        lfoPhase,
        filterEnvelope: filterEnvelopeValue,
        active,
      };
    }

    return {
      toggle: function (shouldEnable) {
        if (shouldEnable) enable();
        else disable();
      },
      setPointer,
      setSeed,
      setVoidMode,
      setPalette,
      getMetrics,
      isActive: function () {
        return active;
      },
    };
  }

  function createAudioGlowController(audio, target) {
    const glowTarget = target || (global.document && global.document.body);
    const neutralGlow = "1.0";
    let frameHandle = null;
    let glowApplied = false;

    function applyGlow(value) {
      if (!glowTarget || !glowTarget.style) return;
      glowTarget.style.setProperty("--audio-bloom-glow", value);
      glowApplied = true;
    }

    function resetGlow() {
      if (!glowApplied || !glowTarget || !glowTarget.style) return;
      glowTarget.style.setProperty("--audio-bloom-glow", neutralGlow);
      glowApplied = false;
    }

    function queueFrame() {
      if (typeof global.requestAnimationFrame !== "function") return;
      frameHandle = global.requestAnimationFrame(update);
    }

    function update() {
      if (!audio || !audio.isActive()) {
        frameHandle = null;
        resetGlow();
        return;
      }

      const metrics = audio.getMetrics();
      const pulse = 1.0 + metrics.lfoPhase * 0.12;
      const envelope = 1.0 + (metrics.filterEnvelope - 0.5) * 0.08;
      applyGlow(`${pulse * envelope}`);
      queueFrame();
    }

    function start() {
      if (frameHandle !== null || !audio || !audio.isActive()) return;
      queueFrame();
    }

    function stop() {
      if (
        frameHandle !== null &&
        typeof global.cancelAnimationFrame === "function"
      ) {
        global.cancelAnimationFrame(frameHandle);
      }
      frameHandle = null;
      resetGlow();
    }

    function sync() {
      if (audio && audio.isActive()) {
        start();
      } else {
        stop();
      }
    }

    return {
      start,
      stop,
      sync,
    };
  }

  global.ThresholdsEngine = {
    PHASES,
    HIDDEN_PHASES,
    sanitizeSeed,
    generateSeed,
    parsePhase,
    nextPhase,
    parseColor,
    parseNumber,
    derivePalette,
    deriveText,
    deriveVerse,
    deriveSigilConfig,
    parseManifest,
    decodeBase64,
    createSigilRenderer,
    createResonanceCircuit,
    createAudioGlowController,
  };
})(window);
