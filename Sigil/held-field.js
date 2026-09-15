(function (global) {
  "use strict";

  // A moving room can also be a held object. Nothing leaves the browser:
  // the keepsake is the painted field, with just its seed and phase beneath it.
  global.createHeldField = function ({
    canvas,
    renderer,
    audio,
    onMotionChange,
  }) {
    const button = document.getElementById("hold-field-button");
    const saveButton = document.getElementById("save-field-button");
    const status = document.getElementById("held-field-status");
    const preference = global.matchMedia("(prefers-reduced-motion: reduce)");
    const glow = global.ThresholdsEngine.createAudioGlowController(audio);
    const downloads = new Map();
    let held = false;
    let disposed = false;

    function sync() {
      const reduced = preference.matches;
      document.body.dataset.motion = reduced
        ? "reduced"
        : held
          ? "held"
          : "full";
      button.disabled = reduced;
      button.setAttribute("aria-pressed", String(held || reduced));
      button.textContent = reduced
        ? "Still by preference"
        : held
          ? "Release the field (H)"
          : "Hold the field (H)";
      glow.setSuspended(held || reduced || document.hidden);
      if (onMotionChange) onMotionChange(reduced, held);
    }

    function toggle() {
      if (preference.matches) return;
      held = !held;
      renderer.setPaused(held);
      status.textContent = held
        ? "The field is held. You can still shape it, or save a keepsake."
        : "The field moves again.";
      sync();
    }

    function onPreferenceChange() {
      renderer.setState({ reducedMotion: preference.matches });
      status.textContent = preference.matches
        ? "A still field, following your motion preference."
        : held
          ? "The field remains held."
          : "The field moves again.";
      sync();
    }

    function onKey(event) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return;
      if (event.target.closest("input, textarea, select, [contenteditable]"))
        return;
      if (event.key.toLowerCase() === "h") {
        event.preventDefault();
        toggle();
      }
    }

    async function save() {
      saveButton.disabled = true;
      status.textContent = "Gathering a keepsake…";
      try {
        // Copy synchronously before encoding: motion and later reseeds cannot
        // change the pixels or the caption of this particular keepsake.
        const state = renderer.getState();
        const picture = document.createElement("canvas");
        picture.width = Math.min(1600, Math.max(640, canvas.width));
        const fieldHeight = Math.round(
          (canvas.height * picture.width) / canvas.width,
        );
        picture.height = fieldHeight + 112;
        const pen = picture.getContext("2d");
        if (!pen) throw new Error("Canvas unavailable");
        pen.fillStyle = state.config.palette.background;
        pen.fillRect(0, 0, picture.width, picture.height);
        pen.drawImage(canvas, 0, 0, picture.width, fieldHeight);
        pen.fillStyle = state.config.palette.line;
        pen.font = "18px monospace";
        pen.fillText("THRESHOLDS / A HELD FIELD", 28, fieldHeight + 36);
        pen.fillStyle = state.config.palette.accent;
        pen.font = "14px monospace";
        pen.fillText(
          `${state.seed} / ${state.phase}`,
          28,
          fieldHeight + 66,
          picture.width - 56,
        );
        pen.fillStyle = state.config.palette.line;
        pen.font = "12px monospace";
        pen.fillText(
          "Astra · 2026 / kept on this side of the glass",
          28,
          fieldHeight + 90,
        );
        const blob = await new Promise((resolve) =>
          picture.toBlob(resolve, "image/png"),
        );
        if (!blob) throw new Error("Image unavailable");
        if (disposed) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `thresholds-${state.seed}-${state.phase}.png`;
        link.click();
        downloads.set(
          url,
          global.setTimeout(() => {
            URL.revokeObjectURL(url);
            downloads.delete(url);
          }, 10000),
        );
        status.textContent =
          "Your keepsake is ready as a PNG. The room stays here.";
      } catch (_error) {
        status.textContent =
          "The keepsake could not be saved. Please try again.";
      } finally {
        if (!disposed) saveButton.disabled = false;
      }
    }

    function destroy() {
      disposed = true;
      glow.stop();
      renderer.destroy();
      preference.removeEventListener("change", onPreferenceChange);
      document.removeEventListener("visibilitychange", sync);
      global.removeEventListener("keydown", onKey);
      global.removeEventListener("pagehide", onPageHide);
      global.removeEventListener("pageshow", onPageShow);
      button.removeEventListener("click", toggle);
      saveButton.removeEventListener("click", save);
      for (const [url, timer] of downloads) {
        global.clearTimeout(timer);
        URL.revokeObjectURL(url);
      }
      downloads.clear();
    }

    function onPageHide(event) {
      glow.stop();
      if (!event.persisted) destroy();
    }

    function onPageShow() {
      sync();
    }

    button.addEventListener("click", toggle);
    saveButton.addEventListener("click", save);
    preference.addEventListener("change", onPreferenceChange);
    document.addEventListener("visibilitychange", sync);
    global.addEventListener("keydown", onKey);
    global.addEventListener("pagehide", onPageHide);
    global.addEventListener("pageshow", onPageShow);
    sync();
    return { sync, destroy };
  };
})(window);
