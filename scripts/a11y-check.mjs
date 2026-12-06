import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ORIGIN = `http://127.0.0.1:${process.env.PORT || 3000}`;
const MISSING_PAGES = ["/en/missing-page", "/fr/page-absente"];
const VIEWPORTS = [
  { name: "phone", width: 375, height: 812, mobile: true },
  { name: "desktop", width: 1280, height: 800, mobile: false },
];
const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];
const BLOCKING_IMPACTS = new Set(["serious", "critical"]);
const BROWSER_PATHS = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

const AXE_SOURCE = readFileSync(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8",
);

/**
 * Finds an installed Chrome or Edge.
 * @returns The path of the browser.
 */
function findBrowser() {
  const path = BROWSER_PATHS.find(
    (candidate) => candidate && existsSync(candidate),
  );
  if (!path) throw new Error("No Chrome or Edge found. Set CHROME_PATH.");
  return path;
}

/**
 * Starts a headless browser with its DevTools protocol open.
 * @returns The browser process, its DevTools address and its profile folder.
 */
function startBrowser() {
  const profile = mkdtempSync(join(tmpdir(), "a11y-check-"));
  const browser = spawn(findBrowser(), [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "about:blank",
  ]);
  const address = new Promise((resolve, reject) => {
    let output = "";
    browser.stderr.on("data", (chunk) => {
      output += chunk;
      const match = output.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolve(match[1]);
    });
    browser.on("exit", () =>
      reject(new Error(`The browser stopped:\n${output}`)),
    );
  });
  return { browser, address, profile };
}

/**
 * Opens a DevTools protocol connection.
 * @param address The DevTools address of the browser.
 * @returns A function that sends a command and waits for its result, and a
 * function that waits for an event.
 */
async function connect(address) {
  const socket = new WebSocket(address);
  await new Promise((resolve) => socket.addEventListener("open", resolve));
  const pending = new Map();
  const listeners = new Set();
  let nextId = 1;
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    const request = pending.get(message.id);
    if (request) {
      pending.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    }
    for (const listener of listeners) listener(message);
  });
  return {
    socket,
    /**
     * Sends a command.
     * @param method The command.
     * @param params Its parameters.
     * @param sessionId The page it is for.
     * @returns The result of the command.
     */
    send(method, params = {}, sessionId) {
      const id = nextId++;
      socket.send(JSON.stringify({ id, method, params, sessionId }));
      return new Promise((resolve, reject) =>
        pending.set(id, { resolve, reject }),
      );
    },
    /**
     * Waits for an event.
     * @param method The event.
     * @param sessionId The page it comes from.
     * @returns The parameters of the event.
     */
    nextEvent(method, sessionId) {
      return new Promise((resolve) => {
        /**
         * Resolves on the event, then stops listening.
         * @param message A message from the browser.
         */
        function listener(message) {
          if (message.method !== method || message.sessionId !== sessionId)
            return;
          listeners.delete(listener);
          resolve(message.params);
        }
        listeners.add(listener);
      });
    },
  };
}

/**
 * Lists the pages to check: the sitemap, plus a missing page in each language.
 * @returns The page paths.
 */
async function pagePaths() {
  const response = await fetch(`${ORIGIN}/sitemap.xml`);
  if (!response.ok) {
    throw new Error(`The sitemap answered ${response.status}.`);
  }
  const sitemap = await response.text();
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    ([, address]) => new URL(address).pathname,
  );
  if (paths.length === 0) throw new Error("The sitemap lists no page.");
  return [...paths, ...MISSING_PAGES];
}

/**
 * Runs JavaScript in the page.
 * @param devtools The DevTools connection.
 * @param sessionId The page.
 * @param expression The JavaScript.
 * @returns The value of the expression.
 * @throws {Error} When the JavaScript throws.
 */
async function evaluate(devtools, sessionId, expression) {
  const { result, exceptionDetails } = await devtools.send(
    "Runtime.evaluate",
    { expression, awaitPromise: true, returnByValue: true },
    sessionId,
  );
  if (exceptionDetails) {
    const reason = exceptionDetails.exception?.description;
    throw new Error(`The page threw: ${reason ?? exceptionDetails.text}`);
  }
  return result.value;
}

/** Waits until the page stops moving, so axe reads the final colours. */
const ANIMATIONS_FINISHED =
  "Promise.allSettled(document.getAnimations().map((animation) => animation.finished))";

/**
 * Runs axe on one page at one viewport.
 * @param devtools The DevTools connection.
 * @param sessionId The page.
 * @param path The path of the page.
 * @param viewport The viewport.
 * @returns The violations axe found.
 */
async function checkPage(devtools, sessionId, path, viewport) {
  await devtools.send(
    "Emulation.setDeviceMetricsOverride",
    { ...viewport, deviceScaleFactor: 1 },
    sessionId,
  );
  const loaded = devtools.nextEvent("Page.loadEventFired", sessionId);
  const { errorText } = await devtools.send(
    "Page.navigate",
    { url: `${ORIGIN}${path}` },
    sessionId,
  );
  if (errorText) throw new Error(`${path} did not load: ${errorText}`);
  await loaded;
  await evaluate(devtools, sessionId, ANIMATIONS_FINISHED);
  await evaluate(devtools, sessionId, AXE_SOURCE);
  return evaluate(
    devtools,
    sessionId,
    `axe.run(document, { runOnly: ${JSON.stringify(AXE_TAGS)} }).then((results) => results.violations.map(({ id, impact, help, nodes }) => ({ id, impact, help, targets: nodes.map((node) => node.target.join(" ")) })))`,
  );
}

/**
 * Prints the violations of one page.
 * @param path The path of the page.
 * @param viewport The name of the viewport.
 * @param violations The violations.
 */
function report(path, viewport, violations) {
  if (violations.length === 0) {
    console.log(`ok    ${viewport.padEnd(7)} ${path}`);
    return;
  }
  console.log(`issue ${viewport.padEnd(7)} ${path}`);
  for (const { id, impact, help, targets } of violations) {
    console.log(`      ${impact}: ${id}, ${help}`);
    for (const target of targets) console.log(`        ${target}`);
  }
}

/**
 * Checks every page at every viewport in the browser.
 * @param address The DevTools address of the browser.
 * @returns The number of serious or critical violations.
 */
async function checkAllPages(address) {
  const devtools = await connect(address);
  try {
    const { targetId } = await devtools.send("Target.createTarget", {
      url: "about:blank",
    });
    const { sessionId } = await devtools.send("Target.attachToTarget", {
      targetId,
      flatten: true,
    });
    await devtools.send("Page.enable", {}, sessionId);
    await devtools.send("Page.setBypassCSP", { enabled: true }, sessionId);
    let blocking = 0;
    for (const path of await pagePaths()) {
      for (const viewport of VIEWPORTS) {
        const violations = await checkPage(devtools, sessionId, path, viewport);
        report(path, viewport.name, violations);
        blocking += violations.filter(({ impact }) =>
          BLOCKING_IMPACTS.has(impact),
        ).length;
      }
    }
    return blocking;
  } finally {
    devtools.socket.close();
  }
}

/**
 * Stops the browser and removes its profile folder.
 * @param browser The browser process.
 * @param profile The profile folder.
 */
async function stopBrowser(browser, profile) {
  if (browser.exitCode === null) {
    const exited = new Promise((resolve) => browser.on("exit", resolve));
    browser.kill();
    await exited;
  }
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}

/**
 * Checks every page at every viewport, and fails on a serious or critical
 * violation.
 */
async function main() {
  const { browser, address, profile } = startBrowser();
  let blocking;
  try {
    blocking = await checkAllPages(await address);
  } finally {
    await stopBrowser(browser, profile);
  }
  if (blocking > 0) {
    console.error(`${blocking} serious or critical violations.`);
    process.exit(1);
  }
  console.log("No serious or critical violations.");
}

await main();
