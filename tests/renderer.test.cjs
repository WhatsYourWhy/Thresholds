const { test } = require("node:test");
const assert = require("node:assert/strict");
const { fieldHarness } = require("./field-harness.cjs");

test("reduced motion paints once, then queues no idle or pointer work", () => {
  const field = fieldHarness();
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "still",
    reducedMotion: true,
  });
  field.step(0);
  const paints = field.paints;
  for (let frame = 1; frame <= 60; frame++) {
    renderer.setPointer({ x: frame / 60, y: 0.8 });
    field.step(frame * 16);
  }
  assert.equal(field.paints, paints);
  assert.equal(field.pending, 0);
  renderer.setState({ phase: "listen" });
  renderer.setMemoryPath([
    { x: 0.1, y: 0.2 },
    { x: 0.8, y: 0.9 },
  ]);
  assert.equal(field.pending, 1);
  field.step(1000);
  assert.equal(field.paints, paints + 1);
  assert.equal(field.pending, 0);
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

test("hidden scenes queue no work, resume without jumps, and dispose cleanly", () => {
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

test("animated scenes avoid per-frame layout reads and cap dense backing stores", () => {
  const field = fieldHarness();
  field.engine.createSigilRenderer({ canvas: field.canvas, seed: "density" });
  const measurements = field.measurements;
  for (let frame = 0; frame < 60; frame++) field.step(frame * 16);
  assert.equal(field.measurements, measurements);
  assert.equal(field.canvas.width, 1280);
  assert.equal(field.canvas.height, 960);
  assert.equal(field.paints, 60);
});

test("reduced motion can change live without reviving an explicit hold", () => {
  const field = fieldHarness();
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "preference",
  });
  field.step(0);
  renderer.setPaused(true);
  renderer.setState({ reducedMotion: true });
  field.step(16);
  assert.equal(field.pending, 0);
  renderer.setState({ reducedMotion: false });
  field.step(32);
  assert.equal(field.pending, 0);
  assert.equal(renderer.getState().paused, true);
});

test("audio glow is idle without sound and can be suspended while sound stays on", () => {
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
  glow.setSuspended(true);
  assert.equal(field.pending, 0);
  assert.equal(active, true);
  glow.setSuspended(false);
  assert.equal(field.pending, 1);
  active = false;
  glow.sync();
  assert.equal(field.pending, 0);
});
