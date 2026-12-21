# Operations

- Canonical application: `https://snhu-tools.vercel.app`.
- Runtime data is served from committed, checksum-verified static JSON snapshots in `src/data/snapshots/`. The Vercel runtime does not require `POSTGRES_URL` or live database connections.
- Upstream catalog data is stored in the consolidated Neon `snhu_tools` PostgreSQL database. CircleCI runs weekly writer jobs using short-lived direct `pg.Client` connections: Courses Sunday 03:00 UTC, Transfers Sunday 04:00 UTC, and Programs Sunday 05:00 UTC.
- **Sunday ~06:30 UTC** (and **Monday 07:00 UTC** backup), `.github/workflows/weekly-snapshots.yml` exports Neon into `src/data/snapshots/`, runs acceptance gates, opens `automation/snapshot-update` if needed, and **auto-merge**s to `main` after CI passes. Successful **program catalog sync** on CircleCI can also dispatch `post-catalog-sync` (set `GITHUB_SNAPSHOT_DISPATCH_TOKEN` in the CircleCI context; optional matching `SNAPSHOT_DISPATCH_TOKEN` in GitHub for `client_payload.token`). **CircleCI sync alone does not refresh the site** if export or merge fails — watch failed **Weekly Snapshot Update** runs.
- Honeybadger reports application and sync faults. Verify `/`, `/programs`, `/courses`, `/transfers`, `/search?q=CS210`, `/sitemap.xml`, and `/robots.txt` after operational changes.
- `snhu-degreemap`, `snhu-courses`, and `snhu-transfers` remain permanent HTTP 308 redirect hosts and must stay deployed.
