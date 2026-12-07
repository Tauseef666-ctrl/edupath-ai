# Security

## Reporting a vulnerability

Please do not open a public issue for security problems. Report them privately
through GitHub's [private vulnerability reporting](https://github.com/Tauseef666-ctrl/edupath-ai/security/advisories/new)
or by emailing the maintainer listed on the GitHub profile. Include the affected
route or endpoint, reproduction steps, and the impact you expect.

You can expect an acknowledgement within a few days. This is a personal showcase
project, so fixes are handled on a best-effort basis.

## Scope

The deployed demo at <https://edupath-ai-alpha.vercel.app> runs entirely in the
browser: learner state lives in `localStorage` and no secrets are required or
shipped.

The optional PHP sidecar in `services/php/` is **not** part of the public
deployment. If you host it yourself:

- Change `EDUPATH_ADMIN_USER` and `EDUPATH_ADMIN_PASS` before exposing
  `/admin/index.php` — the defaults are for local development only.
- Restrict `EDUPATH_ALLOWED_ORIGINS` to your own domains.
- Keep the SQLite data directory outside the web root and back it up.
- Serve the sidecar over HTTPS.

## Supported versions

The `main` branch is the only supported version. Fixes land there and are
deployed automatically.
