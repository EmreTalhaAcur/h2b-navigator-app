# Privacy (developer-facing summary)

The user-facing Privacy Policy is at `src/pages/public/misc-static-pages.js`
(`renderPrivacyPage`) / `#/privacy` once the app is running. This file is
the developer-facing companion: what the schema and code actually enforce.

## Never collected (no column exists for these)

Passport numbers, Social Security numbers, full dates of birth, passport or
identity document scans, government login credentials, DS-160 answers,
payment card details, sensitive immigration documents, full USCIS receipt
numbers by default.

## Pilot case data

The real pilot case (employer contact name, prospective worker's name and
history, the 2026 message history described in the master spec) must
**never** appear in:

- any file committed to this repository,
- any public page or public JS/JSON bundle,
- demo accounts or seed data,
- test fixtures.

It enters the system, if at all, only through an authenticated admin-run
workspace-initialization flow performed by a human operator after
deployment — see `docs/pilot-workspace-initialization.md`. Public demo data
uses clearly fictional names (e.g. "Sunrise Diner", "Jordan Smith").

## Demo mode

When the app runs without configured Supabase credentials, all data stays
in the browser's LocalStorage and is never transmitted anywhere. This is
labeled in the UI; the app never silently falls back to LocalStorage from
an authenticated session without telling the user.

## No compliance claim

This project does not claim GDPR, KVKK, or any other specific legal
compliance certification. A real compliance assessment by qualified counsel
is required before this platform handles real personal data in production.
