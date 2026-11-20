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
   `SIGN_IN_RATE_LIMIT`), keyed by `clientAddress(headers)`.
4. **Return refusals without the values received.** `parseInput` gives the
   field and the zod code only, which the page translates.
5. **Log with `logger`** from `@/server/logger`, with the request ID read from
   the `x-request-id` header. Never log a secret, a form value or a message,
   even if the logger hides the usual keys.
6. **Let unexpected errors throw.** The visitor sees the generic error page,
   and `onRequestError` logs the error with its digest and the request ID.
7. **Add tests for rejected input**: missing fields, wrong types, unknown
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
origin. The risk of `'unsafe-inline'` stays low because the site renders no
HTML written by visitors and no raw HTML from Markdown, and loads no third
party script. Adding an outside service (analytics, fonts, embeds) means
adding its origin here.

When the domain is bought (issue #35), HSTS gets `includeSubDomains`, and
`preload` once the domain is sure to stay on HTTPS.

### Size limits

- Server Actions accept 100 KB bodies (`serverActions.bodySizeLimit` in
  `next.config.ts`). Raise it for the admin uploads (v0.2), leaving 10 to
  20 KB for multipart overhead.
- Each schema sets the `max` of its texts and lists.

### Rate limits

`createRateLimiter` counts attempts per key in fixed windows, in memory. That
suits the single Fly machine: a restart resets the counts. With several
machines, the counts would move to a SQLite table. The key is the address in
`Fly-Client-IP`, which the Fly proxy sets. `X-Forwarded-For` is never read,
since a visitor can write it. Outside Fly, every request shares the key
`unknown`.

### Errors

`src/app/error.tsx` and `src/app/global-error.tsx` show a generic message and
the error digest. In production, Next.js replaces the message of a server
error with that digest, so no stack trace or database message reaches the
visitor. Route handlers return a generic body, such as `{ "ok": false }` for
the health check.

### Logs and request IDs

- The proxy gives each request an ID: `Fly-Request-Id` on Fly, which the Fly
  logs show too, or a new UUID. An ID sent by the visitor is ignored. It is
  passed to the app in `x-request-id` and returned in the response. The
  health check, which the proxy skips, reads `Fly-Request-Id` itself.
- `logger` writes one JSON line per event to the console, which Fly
  collects. It replaces the values of keys that hold secrets (`password`,
  `secret`, `token`, `authorization`, `cookie`, `apikey`) or visitor text
  (`body`, `message`, `content`, `text`, `email`), and cuts long texts.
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
