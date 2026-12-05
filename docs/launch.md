# Launch

The steps that take the site public on `lproulx.ca` (issue #35), in order. I run each command myself.

## 1. Domain

1. Buy the domain at a registrar that gives DNS records and does not mark up renewals (decision 0006).
2. Ask Fly for the certificate:

   ```sh
   fly certs add lproulx.ca
   ```

3. Add the DNS records that `fly certs add` prints, at the registrar: an `A` record and an `AAAA` record. With Cloudflare, they stay "DNS only", without the proxy.
4. Wait until the certificate is issued:

   ```sh
   fly certs check lproulx.ca
   ```

## 2. Address in the code

This pull request puts the domain in:

- `SITE_URL` in `fly.toml`;
- the health check of the "Deploy to Fly.io" job, in `.github/workflows/ci.yml`;
- the live link in `README.md`;
- the link of the profile README, in `text-content/github/README.md`.

It is merged only once the certificate is issued: the deploy job checks `https://lproulx.ca/api/health`. Merging it deploys the site on its new address.

## 3. Checks in production

On `https://lproulx.ca`, the password still on:

```sh
curl -s https://lproulx.ca/api/health
fly logs --no-tail
fly ssh console --user node -C "sh -c 'cd /app && DATABASE_PATH=/data/portfolio.db node dist/import-content.mjs --refresh'"
```

- The health check answers `{"ok":true}`. It reads the database, so it fails when a migration fails at start.
- The logs show `warm_up_done`, and neither `warm_up_failed` nor `warm_up_skipped`.
- The refresh prints `The site is refreshed.` If it prints `REFRESH_SECRET is not set`, the SSH session did not inherit it, and `fly apps restart` refreshes every page instead ([content import](content-import.md)).

## 4. Open the site

```sh
fly secrets unset BASIC_AUTH_USERNAME BASIC_AUTH_PASSWORD
```

Fly restarts the app. Then, without a password:

```sh
curl -sI https://lproulx.ca/en
```

- `https://lproulx.ca/en` answers 200, with `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options` and `Referrer-Policy`, and no `X-Robots-Tag`;
- `https://lproulx.ca/robots.txt` allows indexing and gives `https://lproulx.ca/sitemap.xml`;
- `https://lproulx.ca/llms.txt` lists the pages in both languages.

## 5. Repository

```sh
gh repo edit LProulx86/portfolio-nextjs --visibility public --accept-visibility-change-consequences
```

Once it is public, branch protection on `main` requires the two CI checks before a merge, for admins too, and refuses force pushes and deletion ([branch-protection.json](branch-protection.json)):

```sh
gh api -X PUT repos/LProulx86/portfolio-nextjs/branches/main/protection --input docs/branch-protection.json
```

Then the source and licence links in the footer answer 200.

## 6. GitHub profile

- Pin this repository on the profile.
- Put the domain in the website field:

  ```sh
  gh api -X PATCH user -f blog=https://lproulx.ca
  ```

- Push `text-content/github/README.md` to the profile repository.

## 7. Last checks

- Every page on a real iPhone (Safari) and a real Android phone (Chrome), in both languages and both orientations.
- A proofreading pass in both languages.
- A confidentiality review of every page, image and PDF.

## 8. Release

On `main`, once the launch pull request is merged:

```sh
git tag -a v0.1.0 -m "v0.1.0"
git push origin v0.1.0
gh release create v0.1.0 --title "v0.1.0" --notes-file docs/releases/v0.1.0.md
```

Only then is the link shared.
