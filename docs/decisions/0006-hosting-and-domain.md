# 0006. Hosting and domain

- **Status:** Accepted
- **Date:** 2026-11-13
- **Issue:** #7

## Context

Decision [0002](0002-architecture-and-stack.md) makes the site one Next.js app reading a local SQLite file. The host therefore has to run a Node.js server with a persistent disk that survives deploys and restarts. Serverless hosts with an ephemeral filesystem cannot keep the file.

The traffic is small, the content is read from a cache, and there is one writer. The audience is mostly in Canada and the United States. The prices below were checked on 2026-11-13 and are in US dollars.

## Options

### A. Fly.io

- **Cost:** a shared-cpu-1x machine with 512 MB costs $3.69 a month, and a 1 GB volume $0.15. A personal organization's bill under $5 a month is waived.
- **Region:** Toronto (`yyz`).
- **Backups:** volume snapshots, with the first 10 GB free.
- **How it runs:** a Docker image, so the Node.js version is mine to choose.
- **Previews:** no built-in previews per pull request. They are built with GitHub Actions.

### B. Railway

- **Cost:** the Hobby plan is $5 a month, with $5 of usage included. Expect about $5 to $7 a month for this app.
- **Region:** US East is the closest.
- **Previews:** built in, one environment per pull request.
- **Setup:** the least configuration to write.

### C. Render

- **Cost:** $7 a month for 512 MB, and $0.25 per GB of disk.
- **Region:** US East (Ohio or Virginia) is the closest.
- **Backups:** one disk snapshot a day, kept 7 days.
- **Previews:** full previews only on the $25 Pro plan.
- **Deploys:** a disk turns off zero-downtime deploys.

### D. Vercel with a hosted database

- **Previews:** the best Next.js integration, and free previews.
- **Database:** there is no persistent disk, so the database would move to a hosted SQLite service such as Turso. That means a second service, a network hop on every uncached read, a driver change, and an update to decision 0002.
- **Terms:** the Hobby plan is for personal, non-commercial use only.

## Decision

Option A, Fly.io.

- **Region:** Toronto (`yyz`), the only option with a region in Canada.
- **Machine:** one `shared-cpu-1x` with 512 MB. It moves to 1 GB ($6.70 a month) if the app needs the memory.
- **Always on:** the machine never stops for being idle (`auto_stop_machines = "off"`, `min_machines_running = 1`), so no visitor waits for a cold start.
- **Volume:** one 1 GB volume, mounted at `/data`, holds the SQLite file. Fly's daily volume snapshots are kept, but they are not the backup. Issue #34 adds a copy outside Fly with a tested restore.
- **Migrations:** they run when the app starts, before the server accepts requests. Fly's release command runs in a temporary machine without the volume, so it cannot migrate the file.
- **Node.js:** the Docker image pins Node.js 26, as decided in 0002, whatever the host supports natively.
- **Previews:** replaced by one password-protected site, see [0007](0007-single-site-until-public.md). The original plan: a GitHub Actions workflow creates a Fly app for each pull request and deletes it when the pull request closes. Each preview gets its own throwaway database, built from the migrations and the fake sample content, and may stop when idle. If this proves too fragile or too costly, a single staging app replaces it, and this record is updated (issue #12).
- **Expected cost:** about $4 a month for production, plus a few cents for previews. Today that is under the $5 waiver, so it may cost nothing, but the budget assumes it does not.

**Domain**

- A domain of my own is bought before going public, so the shared link stays valid for a long time.
- The name and the registrar are chosen then. The registrar must offer DNS that can point to Fly, and must not charge a markup on renewals.
- Until then, the app lives on its `fly.dev` address, with `noindex` everywhere, and that address is never shared (issue #12). The going public checklist (issue #35) includes buying the domain, pointing it to Fly, and adding its certificate.

## Consequences

- There is a Dockerfile and a `fly.toml` to write and maintain, and they are part of what the repository shows.
- One machine and one volume mean a short interruption on each deploy, a few seconds while the new version starts. This is acceptable for a portfolio.
- The app cannot scale to more than one machine while it writes to a local SQLite file. That fits decision 0002.
- Previews have to be built and maintained, unlike on Railway or Vercel.
- I would revisit this if Fly.io changed its pricing or its Toronto region, if previews took too much upkeep, in which case Railway is the next choice, or if decision 0002 moved the database off the local disk.

## Accounts

- [ ] A Fly.io account, in a personal organization, with a payment method.
- [ ] A deploy token for GitHub Actions, stored as a repository secret, never in the code.
- [ ] A domain registrar account, before going public.
