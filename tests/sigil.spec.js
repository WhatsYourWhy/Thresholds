const { test, expect } = require("@playwright/test");
const fs = require("fs");
const http = require("http");
const path = require("path");
const { URL } = require("url");

const root = path.resolve(__dirname, "..");

const mimeByExtension = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".key": "text/plain",
  ".md": "text/plain",
  ".txt": "text/plain",
  ".yaml": "text/plain",
};

function summonStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((request, response) => {
      const requested = new URL(request.url, "http://localhost");
      const requestedPath = decodeURIComponent(requested.pathname);
      const safePath = requestedPath.endsWith("/")
        ? `${requestedPath}index.html`
        : requestedPath;
      const relativePath = safePath.replace(/^\/+/, "");
      const absolute = path.normalize(path.join(root, relativePath));

      if (!absolute.startsWith(root)) {
        response.statusCode = 403;
        response.end("threshold denied");
        return;
      }

      fs.stat(absolute, (statError, stats) => {
        if (statError || !stats.isFile()) {
          response.statusCode = 404;
          response.end("lost in the corridor");
          return;
        }

        const ext = path.extname(absolute).toLowerCase();
        response.setHeader(
          "Content-Type",
          mimeByExtension[ext] || "application/octet-stream",
        );
        fs.createReadStream(absolute).pipe(response);
      });
    });

    server.listen(0, () => {
      const address = server.address();
      resolve({ server, port: address.port });
    });
  });
}

test.describe("threshold room", () => {
  let listening;

  test.beforeAll(async () => {
    listening = await summonStaticServer();
  });

  test.afterAll(async () => {
    await new Promise((resolve) => listening.server.close(resolve));
  });

  for (const chamber of ["index.html", "Sigil/threshold.html"]) {
    const field = chamber === "index.html" ? "#room-canvas" : "#sigil";

    test(`${chamber}: a held field stays pixel-still and releases`, async ({ page }) => {
      await page.addInitScript(() => {
        const schedule = window.requestAnimationFrame;
        window.fieldFrames = 0;
        window.requestAnimationFrame = (callback) => schedule.call(window, (time) => {
          window.fieldFrames += 1;
          callback(time);
        });
      });
      await page.goto(`http://localhost:${listening.port}/${chamber}?seed=held-lantern`);
      await page.locator("#hold-field-button").click();
      await expect(page.locator("body")).toHaveAttribute("data-motion", "held");
      await expect(page.locator("#hold-field-button")).toHaveAttribute("aria-pressed", "true");
      const before = await page.locator(field).evaluate((canvas) => canvas.toDataURL());
      const frames = await page.evaluate(() => window.fieldFrames);
      await page.mouse.move(500, 400);
      await page.waitForTimeout(250);
      expect(await page.locator(field).evaluate((canvas) => canvas.toDataURL())).toBe(before);
      expect(await page.evaluate(() => window.fieldFrames)).toBe(frames);
      await page.keyboard.press("h");
      await expect(page.locator("body")).toHaveAttribute("data-motion", "full");
      await expect.poll(() => page.locator(field).evaluate((canvas) => canvas.toDataURL())).not.toBe(before);
    });

    test(`${chamber}: motion preference changes live, still scenes redraw on edits`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`http://localhost:${listening.port}/${chamber}?seed=still-lantern`);
      await expect(page.locator("#hold-field-button")).toBeDisabled();
      const before = await page.locator(field).evaluate((canvas) => canvas.toDataURL());
      await page.waitForTimeout(200);
      expect(await page.locator(field).evaluate((canvas) => canvas.toDataURL())).toBe(before);
      await page.reload();
      await expect.poll(() => page.locator(field).evaluate((canvas) => canvas.toDataURL())).toBe(before);
      await page.locator("#phase-button").click();
      await expect.poll(() => page.locator(field).evaluate((canvas) => canvas.toDataURL())).not.toBe(before);
      const edited = await page.locator(field).evaluate((canvas) => canvas.toDataURL());
      await page.waitForTimeout(200);
      expect(await page.locator(field).evaluate((canvas) => canvas.toDataURL())).toBe(edited);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await expect(page.locator("#hold-field-button")).toBeEnabled();
      await expect(page.locator("body")).toHaveAttribute("data-motion", "full");
      await expect.poll(() => page.locator(field).evaluate((canvas) => canvas.toDataURL())).not.toBe(edited);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(page.locator("body")).toHaveAttribute("data-motion", "reduced");
    });

    test(`${chamber}: a keepsake downloads as a real PNG without network access`, async ({ page }) => {
      await page.goto(`http://localhost:${listening.port}/${chamber}?seed=kept-lantern&phase=listen`);
      await page.locator("#hold-field-button").click();
      await page.context().setOffline(true);
      const downloadReady = page.waitForEvent("download");
      await page.locator("#save-field-button").click();
      const download = await downloadReady;
      expect(download.suggestedFilename()).toBe("thresholds-kept-lantern-listen.png");
      const bytes = fs.readFileSync(await download.path());
      expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(bytes.readUInt32BE(16)).toBeGreaterThanOrEqual(640);
      expect(bytes.readUInt32BE(20)).toBeGreaterThan(112);
      expect(bytes.length).toBeGreaterThan(10000);
      await expect(page.locator("#held-field-status")).toContainText("ready as a PNG");
      await expect(page.locator("#save-field-button")).toBeEnabled();
      await expect(page.locator("body")).toHaveAttribute("data-motion", "held");
    });
  }

  test("a failed keepsake can be retried without leaving the field", async ({ page }) => {
    await page.goto(`http://localhost:${listening.port}/index.html?seed=retry-lantern`);
    await page.evaluate(() => {
      window.originalToBlob = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (callback) { callback(null); };
    });
    await page.locator("#save-field-button").click();
    await expect(page.locator("#held-field-status")).toContainText("could not be saved");
    await expect(page.locator("#save-field-button")).toBeEnabled();
    await page.evaluate(() => { HTMLCanvasElement.prototype.toBlob = window.originalToBlob; });
    const downloadReady = page.waitForEvent("download");
    await page.locator("#save-field-button").click();
    await downloadReady;
    await expect(page.locator("#held-field-status")).toContainText("ready as a PNG");
  });

  test("observatory controls keep native keyboard behavior while the field is held", async ({ page }) => {
    await page.goto(`http://localhost:${listening.port}/Sigil/threshold.html?seed=keyboard-lantern`);
    await page.locator("#hold-field-button").click();
    const selector = page.locator("#select-mode");
    await selector.focus();
    await page.keyboard.press("h");
    await page.keyboard.press("r");
    await expect(page).toHaveURL(/seed=keyboard-lantern/);
    await expect(page.locator("body")).toHaveAttribute("data-motion", "held");
    await selector.selectOption("spiral");
    await expect(page).toHaveURL(/mode=spiral/);
    await expect(page.locator("body")).toHaveAttribute("data-motion", "held");
  });

  test("renders the room and keyboard shortcuts stay active", async ({
    page,
  }) => {
    const url = `http://localhost:${listening.port}/index.html?seed=door-salt&phase=approach`;
    await page.goto(url);

    await expect(page.locator("[data-testid='room-canvas']")).toBeVisible();
    await expect(page.locator("body")).toHaveAttribute(
      "data-phase",
      "approach",
    );

    const title = page.locator("[data-testid='room-title']");
    const firstTitle = await title.textContent();
    const firstSeed = await page.locator("#seed-value").textContent();

    await page.locator("#phase-button").click();
    await expect(page.locator("body")).toHaveAttribute("data-phase", "listen");
    await expect(title).not.toHaveText(firstTitle || "");
    await expect(page.locator("#observatory-link")).toHaveAttribute(
      "href",
      /seed=door-salt/,
    );
    await expect(page.locator("#observatory-link")).toHaveAttribute(
      "href",
      /phase=listen/,
    );
    await expect(page.locator("#memory-link")).toHaveAttribute(
      "href",
      /seed=door-salt/,
    );

    const panel = page.locator("[data-testid='manifest-panel']");
    const before = await panel.getAttribute("data-open");
    await page.keyboard.press("KeyM");
    await expect(panel).toHaveAttribute(
      "data-open",
      before === "true" ? "false" : "true",
    );

    await page.keyboard.press("KeyR");
    await expect(page.locator("#seed-value")).not.toHaveText(firstSeed || "");
  });

  test("soft secret can be dismissed without blocking the room", async ({
    page,
  }) => {
    const url = `http://localhost:${listening.port}/index.html?seed=door-salt&phase=approach`;
    await page.goto(url);

    await page.evaluate(() => {
      window.__thresholdRoomTest.revealSecret("test");
    });

    const secret = page.locator("#secret-panel");
    await expect(secret).toHaveClass(/is-visible/);

    await page.locator("#phase-button").click();
    await expect(page.locator("body")).toHaveAttribute("data-phase", "listen");
    await expect(secret).not.toHaveClass(/is-visible/);

    await page.evaluate(() => {
      window.__thresholdRoomTest.revealSecret("test");
    });
    await expect(secret).toHaveClass(/is-visible/);
    await page.keyboard.press("Escape");
    await expect(secret).not.toHaveClass(/is-visible/);
  });

  test("echo shelf captures and recalls seeded moments", async ({ page }) => {
    const url = `http://localhost:${listening.port}/index.html?seed=first-echo&phase=approach`;
    await page.goto(url);

    await page.locator("#capture-button").click();
    await expect(
      page.locator("#echo-list button[data-echo-index='0']"),
    ).toContainText("first-echo");
    await expect(
      page.locator("#echo-list button[data-echo-index='0']"),
    ).toContainText("approach");

    await page.keyboard.press("KeyR");
    const newSeed = await page.locator("#seed-value").textContent();
    expect(newSeed).not.toEqual("first-echo");

    await page.locator("#phase-button").click();
    await expect(page.locator("body")).toHaveAttribute("data-phase", "listen");

    await page.locator("#echo-list button[data-echo-index='0']").click();
    await expect(page.locator("#seed-value")).toHaveText("first-echo");
  });

  test("echo shelf can be cleared after captures", async ({ page }) => {
    const url = `http://localhost:${listening.port}/index.html?seed=clear-echo&phase=listen`;
    await page.goto(url);

    await page.locator("#capture-button").click();
    await expect(
      page.locator("#echo-list button[data-echo-index='0']"),
    ).toBeVisible();

    await page.locator("#clear-echoes-button").click();
    await expect(page.locator("#echo-list")).toContainText("No echoes yet");
  });

  test("same seed and phase produce the same text fragments", async ({
    page,
  }) => {
    const url = `http://localhost:${listening.port}/index.html?seed=ashen-window&phase=cross`;

    await page.goto(url);
    await expect(page.locator("[data-testid='room-title']")).toBeVisible();

    const firstSnapshot = await page.evaluate(() => ({
      title: document.querySelector("[data-testid='room-title']")?.textContent,
      whisper: document.getElementById("room-whisper")?.textContent,
      dreamline: document.getElementById("room-dreamline")?.textContent,
      drift: Array.from(document.querySelectorAll("#drift-grid span")).map(
        (node) => node.textContent,
      ),
    }));

    await page.goto(url);

    const secondSnapshot = await page.evaluate(() => ({
      title: document.querySelector("[data-testid='room-title']")?.textContent,
      whisper: document.getElementById("room-whisper")?.textContent,
      dreamline: document.getElementById("room-dreamline")?.textContent,
      drift: Array.from(document.querySelectorAll("#drift-grid span")).map(
        (node) => node.textContent,
      ),
    }));

    expect(secondSnapshot).toEqual(firstSnapshot);
  });

  test("observatory still renders non-background pixels with legacy params", async ({
    page,
  }) => {
    const background = "#10131d";
    const url = `http://localhost:${listening.port}/Sigil/threshold.html?background=${background.slice(1)}&line=7fffd4&accent=ff6bcb&iterations=96&noise=0.42&speed=0.65`;

    await page.goto(url);

    const canvas = page.locator("[data-testid='sigil-canvas']");
    await expect(canvas).toBeVisible();
    await page.waitForFunction(() => {
      const node = document.getElementById("sigil");
      return node && node.width > 0 && node.height > 0;
    });

    const render = await canvas.evaluate((node, bgHex) => {
      const ctx = node.getContext("2d");
      const width = node.width;
      const height = node.height;
      const snapshot = ctx.getImageData(0, 0, width, height).data;

      const cleanHex = bgHex.startsWith("#") ? bgHex.slice(1) : bgHex;
      const backgroundColor = [
        parseInt(cleanHex.slice(0, 2), 16),
        parseInt(cleanHex.slice(2, 4), 16),
        parseInt(cleanHex.slice(4, 6), 16),
      ];

      let nonBackground = 0;
      for (let i = 0; i < snapshot.length; i += 4) {
        const matchesBackground =
          snapshot[i] === backgroundColor[0] &&
          snapshot[i + 1] === backgroundColor[1] &&
          snapshot[i + 2] === backgroundColor[2];

        if (!matchesBackground) {
          nonBackground += 1;
          if (nonBackground > 400) break;
        }
      }

      return { width, height, nonBackground };
    }, background);

    expect(render.width).toBeGreaterThan(0);
    expect(render.height).toBeGreaterThan(0);
    expect(render.nonBackground).toBeGreaterThan(120);
  });

  test("memory chamber reveals the decoded key with keyboard input", async ({
    page,
  }) => {
    const url = `http://localhost:${listening.port}/forgotten.html?seed=amber-latch`;
    await page.goto(url);

    const button = page.locator("[data-testid='reveal-key']");
    await expect(page.locator("#return-link")).toHaveAttribute(
      "href",
      /seed=amber-latch/,
    );
    await button.focus();
    await page.keyboard.press("Enter");

    await expect(page.locator("[data-testid='memory-output']")).toContainText(
      "https://whatsyourwhy.github.io/",
    );
  });

  test("reduced-motion mode still renders a coherent room", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(
      `http://localhost:${listening.port}/index.html?seed=slow-lantern`,
    );

    await expect(page.locator("body")).toHaveAttribute(
      "data-motion",
      "reduced",
    );
    await expect(page.locator("[data-testid='room-canvas']")).toBeVisible();
  });

  test("observatory supports mode selection and url synchronization", async ({
    page,
  }) => {
    const url = `http://localhost:${listening.port}/Sigil/threshold.html?seed=door-salt&mode=spiral`;
    await page.goto(url);

    const select = page.locator("#select-mode");
    await expect(select).toBeVisible();
    await expect(select).toHaveValue("spiral");

    await select.selectOption("constellation");
    await expect(page).toHaveURL(/mode=constellation/);

    const manifest = page.locator("#manifest-list");
    await expect(manifest).toContainText("mode");
    await expect(manifest).toContainText("constellation");
  });

  test("threefold corridors unlocks void resonance toggle and void mode", async ({
    page,
  }) => {
    const url = `http://localhost:${listening.port}/index.html?seed=unlocked-void&phase=cross`;
    await page.goto(url);

    await page.evaluate(() => {
      localStorage.setItem(
        "threshold-visited-chambers-v1",
        JSON.stringify(["room", "observatory", "memory"]),
      );
    });
    await page.goto(url);

    const toggle = page.locator("#manifest-toggle-void");
    await expect(toggle).toBeVisible();
    await expect(toggle).toContainText("threefold");

    await toggle.click();
    await expect(page.locator("body")).toHaveClass(/is-void/);
    await expect(page).toHaveURL(/void=true/);

    const obsLink = page.locator("#observatory-link");
    await expect(obsLink).toHaveAttribute("href", /void=true/);

    const memLink = page.locator("#memory-link");
    await expect(memLink).toHaveAttribute("href", /void=true/);
  });

  test("observatory mode select includes void option when threefold", async ({
    page,
  }) => {
    const url = `http://localhost:${listening.port}/Sigil/threshold.html?seed=obs-void&phase=approach`;
    await page.goto(url);

    await page.evaluate(() => {
      localStorage.setItem(
        "threshold-visited-chambers-v1",
        JSON.stringify(["room", "observatory", "memory"]),
      );
    });
    await page.goto(url);

    const select = page.locator("#select-mode");
    await expect(select).toBeVisible();

    const voidOpt = select.locator("option[value='void']");
    await expect(voidOpt).toBeAttached();
    await expect(voidOpt).toContainText("void (unlocked)");

    await select.selectOption("void");
    await expect(page.locator("body")).toHaveClass(/is-void/);
    await expect(page).toHaveURL(/mode=void/);
    await expect(page).toHaveURL(/void=true/);
  });

  test("resonance circuit exposes setPalette and handles palette updates", async ({
    page,
  }) => {
    const url = `http://localhost:${listening.port}/index.html?seed=audio-palettes&phase=approach`;
    await page.goto(url);

    const checkAudioPalette = await page.evaluate(() => {
      const Engine = window.ThresholdsEngine;
      if (!Engine || typeof Engine.createResonanceCircuit !== "function") {
        return "missing engine or circuit builder";
      }
      const audio = Engine.createResonanceCircuit();
      if (typeof audio.setPalette !== "function") {
        return "missing setPalette method";
      }
      try {
        audio.setPalette("glass");
        audio.setPalette("ember");
        audio.setPalette("tidal");
        audio.setPalette("ash");
        audio.setPalette("void");
        audio.setPalette("invalid-palette");
        return "ok";
      } catch (e) {
        return e.message;
      }
    });

    expect(checkAudioPalette).toBe("ok");
  });

  test("the room opens a return phase to those it remembers", async ({
    page,
  }) => {
    const url = `http://localhost:${listening.port}/index.html?seed=twice-crossed&phase=cross`;
    await page.goto(url);
    await expect(page.locator("body")).toHaveAttribute("data-phase", "cross");

    // First crossing: the ledger records it, but the room offers nothing yet.
    await expect(page.locator("#manifest-list")).toContainText("just written");
    await page.locator("#phase-button").click();
    await expect(page.locator("body")).toHaveAttribute(
      "data-phase",
      "approach",
    );

    // Second arrival at the crossing with the same seed: the room remembers.
    await page.goto(url);
    await expect(page.locator("#phase-button")).toContainText("return");
    await page.locator("#phase-button").click();
    await expect(page.locator("body")).toHaveAttribute("data-phase", "return");
    await expect(page.locator("#phase-chip")).toHaveText("return");
    await expect(page.locator("#manifest-list")).toContainText("remembered");

    // Advancing out of the return begins the cycle anew.
    await page.locator("#phase-button").click();
    await expect(page.locator("body")).toHaveAttribute(
      "data-phase",
      "approach",
    );
  });

  test("a forged return link finds only the approach", async ({ page }) => {
    const url = `http://localhost:${listening.port}/index.html?seed=stranger-here&phase=return`;
    await page.goto(url);
    await expect(page.locator("body")).toHaveAttribute(
      "data-phase",
      "approach",
    );
  });

  test("an earned return replays the pointer path from the prior crossing", async ({
    page,
  }) => {
    const seed = "hand-in-the-field";
    const approachUrl = `http://localhost:${listening.port}/index.html?seed=${seed}&phase=approach`;
    await page.goto(approachUrl);

    const canvas = page.locator("#room-canvas");
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    const oldPath = [
      [0.18, 0.72],
      [0.28, 0.42],
      [0.46, 0.26],
      [0.66, 0.38],
      [0.78, 0.64],
      [0.58, 0.78],
    ];
    for (const [x, y] of oldPath) {
      await page.mouse.move(box.x + box.width * x, box.y + box.height * y);
    }

    const gathered = await page.evaluate(
      () => window.__thresholdRoomTest.getState().gesturePoints,
    );
    expect(gathered).toBeGreaterThanOrEqual(oldPath.length - 1);

    await page.locator("#phase-button").click();
    await page.locator("#phase-button").click();
    await expect(page.locator("body")).toHaveAttribute("data-phase", "cross");

    const stored = await page.evaluate((activeSeed) => {
      const ledger = JSON.parse(
        localStorage.getItem("threshold-afterimages-v1") || "[]",
      );
      return ledger.find((entry) => entry.seed === activeSeed);
    }, seed);
    expect(stored.points.length).toBeGreaterThanOrEqual(oldPath.length - 1);
    expect(page.url()).not.toContain("afterimage");

    // The first crossing writes the path. The second crossing earns its replay.
    await page.locator("#phase-button").click();
    await page.goto(
      `http://localhost:${listening.port}/index.html?seed=${seed}&phase=cross`,
    );
    await expect(page.locator("#phase-button")).toContainText("return");
    await page.locator("#phase-button").click();

    await expect(page.locator("body")).toHaveAttribute("data-phase", "return");
    await expect(page.locator("#manifest-list")).toContainText("replaying");
    await expect(page.locator("#room-canvas-desc")).toContainText(
      "replaying the path",
    );
    const replayed = await page.evaluate(
      () => window.__thresholdRoomTest.getState().afterimagePoints,
    );
    expect(replayed).toBe(stored.points.length);
  });
});

test.describe("mobile thresholds", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  let listening;

  test.beforeAll(async () => {
    listening = await summonStaticServer();
  });

  test.afterAll(async () => {
    await new Promise((resolve) => listening.server.close(resolve));
  });

  for (const chamber of ["index.html", "Sigil/threshold.html"]) {
    test(`${chamber}: keepsake controls work by touch without horizontal overflow`, async ({ page }) => {
      await page.goto(`http://localhost:${listening.port}/${chamber}?seed=touch-keepsake`);
      await page.locator("#hold-field-button").tap();
      await expect(page.locator("body")).toHaveAttribute("data-motion", "held");
      const downloadReady = page.waitForEvent("download");
      await page.locator("#save-field-button").tap();
      const download = await downloadReady;
      expect(download.suggestedFilename()).toBe("thresholds-touch-keepsake-approach.png");
      const geometry = await page.evaluate(() => ({
        viewport: window.innerWidth,
        page: document.documentElement.scrollWidth,
      }));
      expect(geometry.page).toBeLessThanOrEqual(geometry.viewport);
      const box = await page.locator("#hold-field-button").boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
    });
  }

  test("room controls remain visible on mobile", async ({ page }) => {
    await page.goto(
      `http://localhost:${listening.port}/index.html?seed=mobile-veil`,
    );

    const phaseButton = page.locator("#phase-button");
    await expect(phaseButton).toBeVisible();
    const box = await phaseButton.boundingBox();

    expect(box).not.toBeNull();
    expect(box.y + box.height).toBeLessThanOrEqual(844);
  });

  test("memory chamber reveal works by touch", async ({ page }) => {
    await page.goto(
      `http://localhost:${listening.port}/forgotten.html?seed=touch-echo`,
    );

    await page.locator("[data-testid='reveal-key']").tap();
    await expect(page.locator("[data-testid='memory-output']")).toContainText(
      "https://whatsyourwhy.github.io/",
    );
  });

  test("observatory geometry section collapses on mobile viewports", async ({
    page,
  }) => {
    await page.goto(
      `http://localhost:${listening.port}/Sigil/threshold.html?seed=mobile-collapse`,
    );

    const details = page.locator("details.sliders-section");
    await expect(details).toBeVisible();
    const open = await details.getAttribute("open");
    expect(open).toBeNull();
  });
});
