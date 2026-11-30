# Security

See `docs/security-model.md` for the full design. Summary:

- Row Level Security enforces authorization at the database layer on every
  private-data table — not the frontend.
- No one can self-elevate to platform administrator; that table has no
  client-facing policies at all.
- Invitations are single-use, expiring, and store only a token hash.
- No service-role credentials ever ship in frontend code or `VITE_*` env
  vars.
- Highly sensitive identifiers (passport numbers, SSNs, full dates of
  birth, document scans, DS-160 answers, card numbers, full USCIS receipt
  numbers) are never collected — there is no column for them.

## Reporting a vulnerability

This is a demonstration/educational build. If you find a security issue,
open an issue in the repository describing it (without including real
personal data) so it can be triaged before any production deployment.
