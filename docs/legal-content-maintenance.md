# Legal Content Maintenance

How to keep `src/data/roadmap.js`, `src/data/faq.js`, `src/data/forms.js`,
and `src/data/sources.js` from going stale.

## Cadence

Review at minimum:

- **Quarterly**: fee amounts (I-907, I-129H2B, DOL fees), cap announcements,
  processing-time figures.
- **Before each H-2B filing season** (roughly January and July, given the
  two ordinary filing windows): the full roadmap content, especially
  recruitment requirements and form editions.
- **Immediately on any Federal Register notice** affecting H-2B (cap
  adjustments, fee rules, regulatory changes).

## Process

1. Open each `officialSources` entry in `src/data/sources.js` and visit its
   `url` directly.
2. If the content matches, update `lastVerifiedAt` to today and set
   `verificationStatus: 'verified'`.
3. If the content has changed, update the corresponding `roadmap.js` /
   `faq.js` / `forms.js` entries, bump `lastVerifiedDate`, and write a short
   note in the entry's `verificationNote` explaining what changed and when.
4. If a source cannot be reached or its content cannot be confirmed, leave
   (or set) `verificationStatus: 'review_required'` or `'stale'` — never
   leave stale content marked `verified`.
5. In the full product (once the admin CMS described in the master spec is
   built out), this process happens through `legal_content` draft/publish
   states with a revision history, so a reviewer can see exactly what
   changed between versions before publishing. In this build, it is a
   manual process against the source files.

## Non-negotiable rule

Never change a `verificationStatus` to `'verified'` or set a
`lastVerifiedAt` date without having actually re-read the live source on
that date. A fabricated verification date is worse than an honest
`'review_required'` — see `AGENTS.md`.
