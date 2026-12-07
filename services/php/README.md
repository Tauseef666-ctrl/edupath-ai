# EduPath AI PHP Sidecar

This small PHP service adds server-side functionality to EduPath AI:
- progress report snapshots + printable report
- feedback/contact inbox (SQLite)
- resource catalog API (SQLite, seeded from defaults)
- simple admin view

## Run locally

```bash
php -S localhost:8080 -t services/php/public
```

Then set in the Next.js app:

```bash
NEXT_PUBLIC_PHP_API_URL=http://localhost:8080
```

## Endpoints

- `GET /api/health.php`
- `POST /api/report.php` – save a learner snapshot, returns `{ id, reportUrl }`
- `GET /api/report.php?id=...` – printable HTML report
- `POST /api/feedback.php` – save feedback
- `GET /api/resources.php?skillId=` – list resources (seeds DB on first run)
- `GET /admin/index.php` – simple admin dashboard (Basic auth)

## Config (environment variables)

- `EDUPATH_ADMIN_USER` (default: `admin`)
- `EDUPATH_ADMIN_PASS` (default: `edupath2026`)
- `EDUPATH_ALLOWED_ORIGINS` (comma-separated, default allows localhost:3000)

Data is stored in `services/php/data/edupath.sqlite`.
