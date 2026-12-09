# Server security

The rules every server action, route handler and server module follows, and
the protections the site already has. Response headers only protect visitors
whose browser applies them. Everything that protects the server is done by
the server, assuming the request was forged by hand.

## Checklist for a new server action or route handler

1. **Validate the input** with a zod schema and `parseInput` from
   `@/server/security/validate`. Use `z.strictObject`, give every text a
   `max`, and turn a form into an object with `formDataToObject`. Never trust
   a check done in the browser.
2. **Check permissions in the action itself.** A hidden button or a page that
   checks the session does not protect the action: it can be called directly.
3. **Rate-limit** what a visitor can repeat, such as the contact form and
   sign-in. Create one limiter per action, at module level, with
   `createRateLimiter` and its rule (`CONTACT_RATE_LIMIT`,
   `SIGN_IN_RATE_LIMIT`), keyed by `clientKey(headers)`.
4. **Return refusals without the values received.** `parseInput` gives the
   field and the zod code only, which the page translates. An empty field
   means the whole input, such as an unknown field.
5. **Limit the body of a route handler yourself.** The 100 KB limit only
   covers Server Actions, and the proxy silently cuts a body past 200 KB.
   Refuse a `Content-Length` over the expected size before reading the body.
6. **Log with `logger`** from `@/server/logger`, with the request ID read from
   the `x-request-id` header through `safeRequestId`. Never log a secret, a
   form value or a message.
7. **Let unexpected errors throw.** The visitor sees the generic error page,
   and `onRequestError` logs the error with its digest and the request ID.
8. **Add tests for rejected input**: missing fields, wrong types, unknown
   fields, texts that are too long, too many attempts.

## What is in place

### Server-only code

Every file in `src/server` starts with `import "server-only"`, so importing it
from a client component fails the build. A test checks it. Three files are
left out: `db/schema.ts` and `security/headers.ts`, which drizzle-kit and
`next.config.ts` load outside Next.js, and `content/schemas.ts`, which only
holds schemas and types. The import script's bundle replaces `server-only`
with its empty version, as Vitest does.

### Response headers

Set in `src/server/security/headers.ts` for every path.

| Header                      | Value                                    | Protects against                                                         |
| --------------------------- | ---------------------------------------- | ------------------------------------------------------------------------ |
| `Content-Security-Policy`   | Same origin only, see below              | Injected scripts loading or sending data elsewhere                       |
| `Strict-Transport-Security` | `max-age=31536000`                       | A first request over plain HTTP being intercepted                        |
| `X-Content-Type-Options`    | `nosniff`                                | A file served as an image or text being run as a script                  |
| `Referrer-Policy`           | `strict-origin-when-cross-origin`        | Full addresses leaking to other sites                                    |
| `Permissions-Policy`        | Camera, microphone, location and more off | A script asking for browser features the site never uses                 |
| `X-Frame-Options`           | `DENY`                                   | Clickjacking, in browsers that ignore `frame-ancestors`                  |
| `Cross-Origin-Opener-Policy` | `same-origin`                           | A page opened from the site, or opening it, reaching it through `window.opener` |

`X-Powered-By` is turned off.

The Content Security Policy has no nonce: a nonce makes every page dynamic,
which Cache Components cannot prerender. Next.js needs `'unsafe-inline'` for
its inline scripts and React needs `'unsafe-eval'` in development only.
Everything else is strict: `default-src 'self'`, `object-src 'none'`,
`base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, no other
origin. It has no `upgrade-insecure-requests`: every source is the page's own
origin, so HTTPS pages already load everything over HTTPS, and the directive
would break a production build served over plain HTTP, such as the Docker
image opened from another device. The risk of `'unsafe-inline'` stays low because the site renders no
HTML written by visitors, renders every text as plain text, and loads no third
party script. The visit counter is a script of the site that posts to
`/api/visit` on the same origin, so it needs no change here
(docs/analytics.md). Adding an outside service (fonts, embeds) means adding
its origin here.

The images under `/media` get a stricter policy, `default-src 'none'; style-src 'unsafe-inline'; sandbox`,
so an SVG opened on its own runs no script and loads nothing. A second rule in
`next.config.ts` sets it, and replaces the policy of the pages there.

When the domain is bought (issue #35), HSTS gets `includeSubDomains`, and
`preload` once the domain is sure to stay on HTTPS.

### Size limits

- Server Actions accept 100 KB bodies (`serverActions.bodySizeLimit` in
  `next.config.ts`). Raise it for the admin uploads (v0.2), leaving 10 to
  20 KB for multipart overhead, and raise `proxyClientMaxBodySize` with it.
- The proxy keeps up to 200 KB of each body in memory
  (`proxyClientMaxBodySize`) and silently cuts the rest. It stays above the
  action limit, so a larger body is refused rather than cut.
- Route handlers have no limit of their own: see the checklist.
- Each schema sets the `max` of its texts and lists.

### Rate limits

`createRateLimiter` counts attempts per key in fixed windows, in memory. That
suits the single Fly machine: a restart resets the counts. With several
machines, the counts would move to a SQLite table. Windows are timed with
`performance.now()`, which never goes back, unlike the system date.

- `clientKey` reads the address in `Fly-Client-IP`, which the Fly proxy sets.
  `X-Forwarded-For` is never read, since a visitor can write it.
- An IPv4 address is one key, written as IPv4 or mapped in IPv6. Any other
  IPv6 address counts with its whole /64 network, since one host usually owns
  it and could otherwise change address on every attempt.
- Outside Fly, every request shares the key `local`. On Fly, a missing address
  is logged and shares the key `unknown`.
- A live window is never forgotten. Past 10,000 live keys, a new key is
  refused until the oldest window ends, so a flood of new addresses cannot
  reset the count of a blocked one.

### Errors

`src/app/[locale]/error.tsx` and `src/app/global-error.tsx` show a generic message and
the error digest. In production, Next.js replaces the message of a server
error with that digest, so no stack trace or database message reaches the
visitor. Route handlers return a generic body, such as `{ "ok": false }` for
the health check.

### Health check

`/api/health` runs a query on the database, and answers 503 when it fails. Fly
calls it after each deploy and every 15 seconds, and sends no traffic to a
machine that fails it. The password does not cover it, so
Fly can call it.

The handler calls `await connection()` before its query. better-sqlite3 is
synchronous, so Next.js cannot tell that the handler reads data, and would
otherwise run it once at build and serve that answer forever. Any route
handler that reads the database without a request API (`headers()`,
`cookies()`, the request body) needs the same call.

### Refresh

`/api/refresh` is the other path the password does not cover. It answers 401
without `REFRESH_SECRET`, compared in constant time, and reads the body only
after that. See [caching](caching.md).

### Images

The password does not cover `/media/`. The image optimizer of `next/image`
requests the image from the app without the visitor's headers, so the
password would turn it away. An image address holds the sha256 of its file,
so it cannot be guessed from the pages, which stay behind the password.

### Logs and request IDs

- The proxy gives each request an ID: `Fly-Request-Id` on Fly, which the Fly
  logs show too, or a new UUID. An ID sent by the visitor is ignored. It is
  passed to the app in `x-request-id` and returned in the response. The proxy
  runs on every path, the health check included (without the password), so an
  `x-request-id` sent by the visitor never gets through. Static files are not
  skipped: they stay behind the password until the site goes public.
- `logger` writes one JSON line per event to the console, which Fly
  collects. It hides nothing by itself: each call names the fields it logs,
  and never passes a secret or something a visitor wrote.
- `onRequestError` in `src/instrumentation.ts` logs every server error with
  the request ID, the method, the path without its query string, the route
  and the error.

### Built into Next.js

- Server Actions check the `Origin` header against the host and refuse a
  request from another site (CSRF).
- Server Action IDs are encrypted and unused actions are left out of the
  build. An exported action is still a public endpoint, hence the checklist.
- Variables an inline action captures are encrypted with a key made at each
  build. With several machines, they would need a shared
  `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`.
