import { describe, expect, it } from "vitest";
import {
  isRobot,
  kindOfPath,
  messageFromBeacon,
  previewerOf,
  referrerHostOf,
  visitFrom,
} from "./visit";

const BROWSER =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";

/**
 * Builds a request for the counter.
 * @param path The path, with its query string if any.
 * @param headers The request headers.
 * @param method The method.
 * @returns The request.
 */
function request(
  path: string,
  headers: Record<string, string> = { "user-agent": BROWSER },
  method = "GET",
): Request {
  return new Request(`https://lproulx.ca${path}`, { headers, method });
}

describe("kindOfPath", () => {
  it.each([
    ["/en", "page"],
    ["/fr/work", "page"],
    ["/en/about", "page"],
    ["/fr/how-its-built", "page"],
    ["/en/privacy", "page"],
    ["/en/work/brio", "page"],
    ["/fr/cv.pdf", "cv"],
    ["/en/share.png", "preview"],
    ["/en/work/share.png", "preview"],
    ["/fr/work/brio/share.png", "preview"],
  ])("reads %s as %s", (path, kind) => {
    expect(kindOfPath(path)).toBe(kind);
  });

  it.each([
    "/",
    "/de",
    "/en/",
    "/en/wp-admin",
    "/en/work/brio/extra",
    "/en/work/Brio",
    "/media/abc/figure.webp",
    "/api/health",
    "/en/cv.pdf/x",
  ])("skips %s", (path) => {
    expect(kindOfPath(path)).toBeNull();
  });
});

describe("previewerOf", () => {
  it.each([
    ["LinkedInBot/1.0 (compatible; Mozilla/5.0)", "linkedin"],
    ["Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)", "slack"],
    ["Slack-ImgProxy (+https://api.slack.com/robots)", "slack"],
    ["Mozilla/5.0 (compatible; Discordbot/2.0)", "discord"],
    ["WhatsApp/2.23.20.0", "whatsapp"],
  ])("names %s", (userAgent, name) => {
    expect(previewerOf(userAgent)).toBe(name);
  });

  it("names nothing for a browser or a search engine", () => {
    expect(previewerOf(BROWSER)).toBeNull();
    expect(previewerOf("Googlebot/2.1")).toBeNull();
  });
});

describe("isRobot", () => {
  it.each([
    "",
    "Googlebot/2.1",
    "Mozilla/5.0 (compatible; bingbot/2.0)",
    "curl/8.4.0",
    "Chrome-Lighthouse",
    "HeadlessChrome/142.0",
  ])("calls %j a robot", (userAgent) => {
    expect(isRobot(userAgent)).toBe(true);
  });

  it("lets a browser through", () => {
    expect(isRobot(BROWSER)).toBe(false);
  });
});

describe("referrerHostOf", () => {
  it("keeps only the host name", () => {
    expect(referrerHostOf("https://www.linkedin.com/in/someone?x=1")).toBe(
      "www.linkedin.com",
    );
  });

  it("gives null for no referrer or a broken one", () => {
    expect(referrerHostOf(null)).toBeNull();
    expect(referrerHostOf("not a url")).toBeNull();
  });
});

describe("visitFrom", () => {
  it("counts the CV opened from outside the site, with the host it came from", () => {
    const visit = visitFrom(
      request("/fr/cv.pdf?from=email", {
        "user-agent": BROWSER,
        "sec-fetch-site": "cross-site",
        referer: "https://jobs.ashbyhq.com/company/123",
      }),
    );
    expect(visit).toEqual({
      kind: "cv",
      path: "/fr/cv.pdf",
      referrerHost: "jobs.ashbyhq.com",
      previewer: null,
      tabId: null,
      timeZone: null,
    });
  });

  it("leaves the CV opened from the site to the script", () => {
    expect(
      visitFrom(
        request("/en/cv.pdf", {
          "user-agent": BROWSER,
          "sec-fetch-site": "same-origin",
        }),
      ),
    ).toBeNull();
  });

  it("leaves the pages to the script", () => {
    expect(visitFrom(request("/en/about"))).toBeNull();
  });

  it("counts a share image read by a previewer, with its name", () => {
    const visit = visitFrom(
      request("/en/about/share.png", { "user-agent": "LinkedInBot/1.0" }),
    );
    expect(visit).toEqual({
      kind: "preview",
      path: "/en/about/share.png",
      referrerHost: null,
      previewer: "linkedin",
      tabId: null,
      timeZone: null,
    });
  });

  it("skips a share image opened in a browser", () => {
    expect(visitFrom(request("/en/share.png"))).toBeNull();
  });

  it.each<Record<string, string>>([
    { purpose: "prefetch" },
    { "sec-purpose": "prefetch;prerender" },
  ])("skips a prefetch marked by %j", (prefetch) => {
    expect(
      visitFrom(request("/en/cv.pdf", { "user-agent": BROWSER, ...prefetch })),
    ).toBeNull();
  });

  it("skips a robot, a part of the CV and a request other than GET", () => {
    expect(
      visitFrom(request("/en/cv.pdf", { "user-agent": "Googlebot/2.1" })),
    ).toBeNull();
    expect(
      visitFrom(
        request("/en/cv.pdf", { "user-agent": BROWSER, range: "bytes=0-" }),
      ),
    ).toBeNull();
    expect(
      visitFrom(request("/en/cv.pdf", { "user-agent": BROWSER }, "HEAD")),
    ).toBeNull();
  });
});

describe("messageFromBeacon", () => {
  const TAB_ID = "0123456789abcdef";
  const HEADERS = new Headers({ "user-agent": BROWSER });
  const ROBOT = new Headers({ "user-agent": "Googlebot/2.1" });

  it("counts a page with the tab, the host it came from and the time zone", () => {
    const body = JSON.stringify({
      path: "/en",
      tabId: TAB_ID,
      referrer: "https://www.linkedin.com/feed/",
      timeZone: "America/Toronto",
    });
    expect(messageFromBeacon(body, HEADERS)).toEqual({
      kind: "visit",
      visit: {
        kind: "page",
        path: "/en",
        referrerHost: "www.linkedin.com",
        previewer: null,
        tabId: TAB_ID,
        timeZone: "America/Toronto",
      },
    });
  });

  it("keeps the visit but drops a time zone that is not a name", () => {
    const body = JSON.stringify({
      path: "/en",
      tabId: TAB_ID,
      timeZone: "<script>",
    });
    expect(messageFromBeacon(body, HEADERS)).toMatchObject({
      visit: { timeZone: null },
    });
  });

  it("counts a click on the CV", () => {
    const body = JSON.stringify({ path: "/fr/cv.pdf", tabId: TAB_ID });
    expect(messageFromBeacon(body, HEADERS)).toMatchObject({
      visit: { kind: "cv" },
    });
  });

  it("gives the tab and the page the visitor interacted with", () => {
    const body = JSON.stringify({
      path: "/fr/about",
      tabId: TAB_ID,
      engaged: true,
    });
    expect(messageFromBeacon(body, HEADERS)).toEqual({
      kind: "engagement",
      engagement: { tabId: TAB_ID, path: "/fr/about" },
    });
  });

  it.each([
    "{",
    "null",
    JSON.stringify({ path: "/en" }),
    JSON.stringify({ path: "/en", tabId: "0123456789ABCDEF" }),
    JSON.stringify({ path: "/en/missing", tabId: TAB_ID }),
    JSON.stringify({ path: "/en/share.png", tabId: TAB_ID }),
    JSON.stringify({ path: "/en", tabId: TAB_ID, engaged: false }),
    JSON.stringify({ path: "/en/cv.pdf", tabId: TAB_ID, engaged: true }),
    JSON.stringify({ path: "/en/missing", tabId: TAB_ID, engaged: true }),
  ])("skips %s", (body) => {
    expect(messageFromBeacon(body, HEADERS)).toBeNull();
  });

  it.each([
    JSON.stringify({ path: "/en", tabId: TAB_ID }),
    JSON.stringify({ path: "/en", tabId: TAB_ID, engaged: true }),
  ])("skips %s from a robot", (body) => {
    expect(messageFromBeacon(body, ROBOT)).toBeNull();
  });
});
