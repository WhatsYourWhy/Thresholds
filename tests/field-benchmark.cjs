const { execFileSync } = require("node:child_process");
const { fieldHarness } = require("./field-harness.cjs");
const reference = process.argv[2];
const source = reference
  ? execFileSync("git", ["show", `${reference}:thresholds.js`], {
      encoding: "utf8",
    })
  : undefined;
const report = {
  reference: reference || "working-tree",
  method:
    "60 synthetic frame opportunities after warm-up; not a wall-clock or battery benchmark",
};
for (const reducedMotion of [false, true]) {
  const field = fieldHarness(source);
  const renderer = field.engine.createSigilRenderer({
    canvas: field.canvas,
    seed: "astra-held-field",
    reducedMotion,
  });
  field.step(0);
  const warmPaints = field.paints;
  const warmMeasurements = field.measurements;
  for (let frame = 1; frame <= 60; frame++) field.step(frame * (1000 / 60));
  report[reducedMotion ? "reducedMotion" : "animated"] = {
    paints: field.paints - warmPaints,
    layoutReads: field.measurements - warmMeasurements,
    pendingFrames: field.pending,
    backingPixelsAtDpr3: field.canvas.width * field.canvas.height,
  };
  renderer.destroy();
}
console.log(JSON.stringify(report, null, 2));
