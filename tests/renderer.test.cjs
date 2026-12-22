// Scheduling checks for the sigil renderer. Run with `npm run test:renderer`.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { fieldHarness } = require("./field-harness.cjs");

test("reduced motion opens as a still and queues no idle work", () => {
  const field = fieldHarness();
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "still",
    reducedMotion: true,
  });
  assert.equal(field.paints, 1);
  assert.equal(field.pending, 0);
  assert.equal(renderer.getState().paused, true);
  for (let frame = 1; frame <= 60; frame++) {
    renderer.setPointer({ x: frame / 60, y: 0.8 });
    field.step(frame * 16);
  }
  assert.equal(field.paints, 1);
  assert.equal(field.pending, 0);
});

test("a still field repaints once, at once, when its state changes", () => {
  const field = fieldHarness();
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "still",
    paused: true,
  });
  const paints = field.paints;
  renderer.setState({ phase: "listen" });
  assert.equal(field.paints, paints + 1);
  renderer.setMemoryPath([
    { x: 0.1, y: 0.2 },
    { x: 0.8, y: 0.9 },
  ]);
  assert.equal(field.paints, paints + 2);
  assert.equal(field.pending, 0);
});

test("an explicit paused option wins over reduced motion", () => {
  const field = fieldHarness();
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "chosen",
    reducedMotion: true,
    paused: false,
  });
  assert.equal(renderer.getState().paused, false);
  assert.equal(field.pending, 1);
});

test("a held field keeps its clock and pixels; release does not jump", () => {
  const field = fieldHarness();
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "held",
  });
  field.step(100);
  field.step(116);
  renderer.setPaused(true);
  const time = renderer.getState().elapsed;
  const paints = field.paints;
  assert.equal(field.pending, 0);
  field.step(60000);
  assert.equal(field.paints, paints);
  renderer.setPaused(false);
  field.step(60016);
  assert.equal(renderer.getState().elapsed, time);
  field.step(60032);
  assert.equal(renderer.getState().elapsed, time + 16);
});

test("a held field ignores the live synth so a repaint matches the hold", () => {
  const field = fieldHarness();
  let reads = 0;
  const audioSource = {
    getMetrics() {
      reads += 1;
      return { lfoPhase: 0.5, filterEnvelope: 0.5 };
    },
  };
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "listening",
    audioSource,
  });
  field.step(16);
  assert.ok(reads > 0);
  renderer.setPaused(true);
  reads = 0;
  renderer.setState({ phase: "cross" });
  assert.equal(reads, 0);
});

test("hidden pages queue no work, resume without a jump, and dispose cleanly", () => {
  const field = fieldHarness();
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "sleep",
  });
  field.step(0);
  field.step(16);
  const time = renderer.getState().elapsed;
  field.window.document.hidden = true;
  field.emit("visibilitychange");
  renderer.setState({ phase: "cross" });
  assert.equal(field.pending, 0);
  field.window.document.hidden = false;
  field.emit("visibilitychange");
  field.step(60000);
  assert.equal(renderer.getState().elapsed, time);
  renderer.destroy();
  assert.equal(field.pending, 0);
  assert.equal(field.listeners, 0);
  renderer.resize();
  renderer.setState({ seed: "after-disposal" });
  assert.equal(field.pending, 0);
});

test("a slow frame moves the clock by one short step at most", () => {
  const field = fieldHarness();
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "slow",
  });
  field.step(0);
  field.step(5000);
  assert.equal(renderer.getState().elapsed, 100);
});

test("moving scenes read layout once, not every frame, and cap density", () => {
  const field = fieldHarness();
  field.engine.createSigilRenderer({ canvas: field.canvas, seed: "density" });
  const measurements = field.measurements;
  for (let frame = 1; frame <= 60; frame++) field.step(frame * 16);
  assert.equal(measurements, 1);
  assert.equal(field.measurements, measurements);
  // 640 x 480 CSS pixels at device pixel ratio 3, capped to 2.
  assert.equal(field.canvas.width, 1280);
  assert.equal(field.canvas.height, 960);
  assert.equal(field.paints, 61);
});

test("a resize measures again on the next paint", () => {
  const field = fieldHarness();
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "resize",
  });
  field.step(16);
  const measurements = field.measurements;
  renderer.resize();
  field.step(32);
  field.step(48);
  assert.equal(field.measurements, measurements + 1);
});

test("the audio glow loop runs only while the resonance is on", () => {
  const field = fieldHarness();
  let active = false;
  const audio = {
    isActive: () => active,
    getMetrics: () => ({ lfoPhase: 0.5, filterEnvelope: 0.5 }),
  };
  const glow = field.engine.createAudioGlowController(audio, {
    style: { setProperty() {} },
  });
  glow.sync();
  assert.equal(field.pending, 0);
  active = true;
  glow.sync();
  field.step(16);
  assert.equal(field.pending, 1);
  active = false;
  glow.sync();
  assert.equal(field.pending, 0);
});
