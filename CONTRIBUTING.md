# Contributing

Thanks for your interest in EduPath AI. This project is a showcase, so small,
focused improvements are preferred over large rewrites.

## Workflow

1. Fork the repository and create a branch from `main`:
   ```bash
   git checkout -b feat/short-description
   ```
2. Make your change and keep it scoped to one concern.
3. Run the full validation suite locally:
   ```bash
   npm ci
   npm run lint
   npm run typecheck
   npm run build
   ```
4. Commit using a conventional prefix, for example:
   ```text
   feat: add keyboard shortcut for the roadmap filter
   fix: keep the assessment timer stable on refresh
   docs: clarify the PHP sidecar setup
   ```
5. Open a pull request against `main` with a short description and screenshots
   for UI changes.

## Guidelines

- Keep the core experience deterministic and offline-capable; do not add required
  API keys or network calls.
- Preserve the existing design tokens and accessibility behaviour. Test keyboard
  navigation, focus states, reduced motion, and mobile widths.
- The optional PHP sidecar must stay optional: the Next.js app should degrade
  gracefully when it is absent or unreachable.
- Never commit `.env.local`, database files, build output, or generated reports.
- Add no secrets, tokens, or personal data.

## Reporting issues

Include the route you were on, the expected behaviour, and the actual behaviour.
If the problem involves the PHP sidecar, note whether `NEXT_PUBLIC_PHP_API_URL`
was set. Screenshots or a short screen recording help a lot.
