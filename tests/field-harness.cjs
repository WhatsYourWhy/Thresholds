const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// A controlled browser clock for the sigil renderer. It counts scheduled
// work (frames, paints, layout reads), not GPU speed or pixels; pixels and
// downloads are covered by the browser checks in sigil.spec.js.
function fieldHarness(
  source = fs.readFileSync(path.join(__dirname, "../thresholds.js"), "utf8"),
) {
  const frames = new Map();
  const listeners = new Map();
  const gradient = { addColorStop() {} };
  let frameId = 0;
  let paints = 0;
  let measurements = 0;
  const context = new Proxy(
    {},
    {
      get(_target, name) {
        if (name === "createRadialGradient" || name === "createLinearGradient")
          return () => gradient;
        if (name === "clearRect")
          return () => {
            paints += 1;
          };
        return () => {};
      },
      set() {
        return true;
      },
    },
  );
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => context,
    getBoundingClientRect() {
      measurements += 1;
      return { width: 640, height: 480 };
    },
  };
  function eventTarget() {
    return {
      addEventListener(name, handler) {
        if (!listeners.has(name)) listeners.set(name, new Set());
        listeners.get(name).add(handler);
      },
      removeEventListener(name, handler) {
        if (listeners.has(name)) listeners.get(name).delete(handler);
      },
    };
  }
  const window = {
    ...eventTarget(),
    devicePixelRatio: 3,
    requestAnimationFrame(callback) {
      frames.set(++frameId, callback);
      return frameId;
    },
    cancelAnimationFrame(id) {
      frames.delete(id);
    },
    document: { ...eventTarget(), hidden: false },
  };
  // `performance` lets older versions of the engine run here for comparison.
  const performance = { now: () => 0 };
  vm.runInNewContext(source, { window, performance });
  return {
    engine: window.ThresholdsEngine,
    window,
    canvas,
    step(timestamp) {
      const callbacks = Array.from(frames.values());
      frames.clear();
      callbacks.forEach((callback) => callback(timestamp));
    },
    emit(name) {
      for (const handler of listeners.get(name) || []) handler();
    },
    get pending() {
      return frames.size;
    },
    get paints() {
      return paints;
    },
    get measurements() {
      return measurements;
    },
    get listeners() {
      return Array.from(listeners.values()).reduce(
        (sum, group) => sum + group.size,
        0,
      );
    },
  };
}

module.exports = { fieldHarness };
