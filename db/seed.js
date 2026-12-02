#!/usr/bin/env node
/**
 * Seeds government_sources, workflow_steps (one per roadmap stage), and
 * form_versions with known-as-of-today data. Safe to re-run (uses
 * upserts). Contains ONLY public government-source metadata and the
 * repo's own roadmap stage keys — no personal/pilot data, consistent with
 * AGENTS.md.
 */
import pg from 'pg';
import { roadmapStages } from '../src/data/roadmap.js';

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!connectionString) {
  console.error('DATABASE_URL (or POSTGRES_URL) is not set. Aborting.');
  process.exit(1);
}

const client = new pg.Client({ connectionString });

const GOVERNMENT_SOURCES = [
  { id: 'flag-home', agency: 'DOL/OFLC', title: 'FLAG', url: 'https://flag.dol.gov/', category: 'dol_flag' },
  { id: 'flag-processing-times', agency: 'DOL/OFLC', title: 'FLAG Processing Times', url: 'https://flag.dol.gov/processingtimes', category: 'dol_flag' },
  { id: 'flag-announcements', agency: 'DOL/OFLC', title: 'FLAG Announcements', url: 'https://flag.dol.gov/announcements', category: 'dol_flag' },
  { id: 'flag-h2b-program', agency: 'DOL/OFLC', title: 'FLAG H-2B Program', url: 'https://flag.dol.gov/programs/h-2b', category: 'dol_flag' },
  { id: 'flag-pwd-program', agency: 'DOL/OFLC', title: 'FLAG Prevailing Wages', url: 'https://flag.dol.gov/programs/prevailingwages', category: 'dol_flag' },
  { id: 'flag-case-status', agency: 'DOL/OFLC', title: 'FLAG Case Status Search', url: 'https://flag.dol.gov/case-status-search', category: 'dol_flag' },
  { id: 'dol-eta-forms', agency: 'DOL/ETA', title: 'ETA Foreign Labor Forms', url: 'https://www.dol.gov/agencies/eta/foreign-labor/forms', category: 'dol_flag' },
  { id: 'reginfo-eta9141-history', agency: 'OMB/OIRA', title: 'ETA-9141 OMB History (1205-0508)', url: 'https://www.reginfo.gov/public/do/PRAOMBHistory?ombControlNumber=1205-0508', category: 'omb_reginfo' },
  { id: 'reginfo-eta9141-icr', agency: 'OMB/OIRA', title: 'ETA-9141 ICR View', url: 'https://www.reginfo.gov/public/do/PRAViewICR?ref_nbr=202602-1205-002', category: 'omb_reginfo' },
  // Tracks the whole OMB history for 1205-0509 (ETA-9142B's control number) rather than
  // one fixed ref_nbr, so a new ICR record appearing is detected on its own instead of
  // depending on us knowing its reference number in advance (per the monitoring spec's
  // "don't rely only on the current reference number" requirement).
  { id: 'reginfo-eta9142b-history', agency: 'OMB/OIRA', title: 'ETA-9142B OMB History (1205-0509)', url: 'https://www.reginfo.gov/public/do/PRAOMBHistory?ombControlNumber=1205-0509', category: 'omb_reginfo' },
  { id: 'uscis-h2b-overview', agency: 'USCIS', title: 'H-2B Non-Agricultural Workers', url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-non-agricultural-workers', category: 'uscis' },
  { id: 'uscis-cap-count', agency: 'USCIS', title: 'H-2B Cap Count', url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-non-agricultural-workers/cap-count-for-h-2b-nonimmigrants', category: 'uscis' },
  { id: 'uscis-i129', agency: 'USCIS', title: 'Form I-129', url: 'https://www.uscis.gov/i-129', category: 'uscis' },
  { id: 'uscis-g1055', agency: 'USCIS', title: 'G-1055 Fee Schedule', url: 'https://www.uscis.gov/g-1055', category: 'uscis' },
  { id: 'federal-register', agency: 'Federal Register', title: 'Federal Register', url: 'https://www.federalregister.gov/', category: 'federal_register' },
  { id: 'seasonaljobs-dol', agency: 'DOL', title: 'SeasonalJobs.dol.gov', url: 'https://seasonaljobs.dol.gov/', category: 'other' },
  { id: 'travel-state', agency: 'Dept. of State', title: 'Travel.State.Gov', url: 'https://travel.state.gov/', category: 'other' },
  { id: 'usembassy-tr', agency: 'U.S. Embassy Türkiye', title: 'U.S. Embassy in Türkiye', url: 'https://tr.usembassy.gov/', category: 'other' }
];

// Known as of 2026-12-02 research (see docs/source-verification.md). Every
// value here was found via a specific cited source during this session —
// fields left null are explicitly "not yet verified" rather than guessed.
const FORM_VERSIONS = [
  {
    form_number: 'ETA-9141',
    official_name: 'Application for Prevailing Wage Determination',
    omb_control_number: '1205-0508',
    // Printed expiration (2026-07-31) has passed, but DOL opened a renewal
    // ICR for this exact control number on 2026-03-24 (Federal Register
    // doc 2026-05683) — an active renewal in progress, not simply expired.
    printed_expiration_date: '2026-07-31',
    omb_approval_status: 'pending_renewal',
    pdf_url: 'https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Form%20ETA-9141%20-%20508%20Compliant%20-%20Expires%2007-31-2026.pdf',
    last_verified_at: '2026-12-02',
    source_id: 'reginfo-eta9141-history'
  },
  {
    form_number: 'ETA-9142B',
    official_name: 'H-2B Application for Temporary Employment Certification',
    omb_control_number: '1205-0509',
    // Same situation: printed expiration (2026-06-30) passed, but DOL
    // published a 60-day comment notice on 2026-03-17 (FR 2026-05204) and
    // an OMB-submission notice on 2026-06-25 (FR 2026-12759) requesting a
    // new 3-year approval — an active renewal, not an abandoned form.
    printed_expiration_date: '2026-06-30',
    omb_approval_status: 'pending_renewal',
    pdf_url: 'https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Form-ETA-9142B-1205-0509.pdf',
    last_verified_at: '2026-12-02',
    source_id: 'reginfo-eta9142b-history'
  },
  {
    form_number: 'ETA-9165',
    official_name: 'H-2B job offer / worksite detail addendum',
    // No OMB control number confirmed independently for this specific form
    // number as of this check — honestly left unknown rather than assumed
    // to share ETA-9142B's 1205-0509 bundle.
    omb_approval_status: 'unknown',
    edition_date: '2023-09-14',
    pdf_url: 'https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Form-ETA-9165_508-Compliant-09.14.2023-v1.pdf',
    last_verified_at: '2026-12-02',
    source_id: 'dol-eta-forms'
  },
  {
    form_number: 'I-129',
    official_name: 'Petition for a Nonimmigrant Worker',
    // Edition 09/09/26 became mandatory 2026-11-09; the prior 02/27/26
    // edition is now rejected. Tied to a DHS fee rule (9-11 Response and
    // Biometric Entry-Exit Fee, effective 2026-09-09) that is documented
    // as applying to H-1B/L-1 — no H-2B-specific fee change was found, so
    // that part is left unclaimed rather than assumed.
    edition_date: '2026-09-09',
    omb_approval_status: 'unknown',
    // USCIS blocks this platform's automated fetches (Akamai bot protection,
    // same as uscis-h2b-overview — see docs/security-model.md), so this URL
    // could not be fetch-verified live, but it is the real, current USCIS-
    // hosted path per multiple independent citations found 2026-12-02
    // (including USCIS's own search index).
    pdf_url: 'https://www.uscis.gov/sites/default/files/document/forms/i-129.pdf',
    last_verified_at: '2026-12-02',
    source_id: 'uscis-i129'
  },
  {
    form_number: 'I-907',
    official_name: 'Request for Premium Processing Service',
    edition_date: '2024-04-01',
    omb_approval_status: 'unknown',
    pdf_url: 'https://www.uscis.gov/sites/default/files/document/forms/i-907.pdf',
    last_verified_at: '2026-12-02',
    source_id: 'uscis-g1055'
  },
  {
    form_number: 'DS-160',
    official_name: 'Online Nonimmigrant Visa Application',
    // Web-based application, not a versioned PDF — there is no "edition
    // date" to track the way the other forms have one.
    source_id: null
  }
];

async function main() {
  await client.connect();

  for (const s of GOVERNMENT_SOURCES) {
    await client.query(
      `insert into government_sources (id, agency, title, url, category)
       values ($1, $2, $3, $4, $5)
       on conflict (id) do update set agency=$2, title=$3, url=$4, category=$5`,
      [s.id, s.agency, s.title, s.url, s.category]
    );
  }
  console.log(`Seeded ${GOVERNMENT_SOURCES.length} government_sources.`);

  for (const f of FORM_VERSIONS) {
    await client.query(
      `insert into form_versions (
         form_number, official_name, omb_control_number, omb_approval_status,
         edition_date, printed_expiration_date, pdf_url, last_verified_at, source_id
       )
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       on conflict (form_number) do update set
         official_name = excluded.official_name,
         omb_control_number = coalesce(excluded.omb_control_number, form_versions.omb_control_number),
         omb_approval_status = coalesce(excluded.omb_approval_status, form_versions.omb_approval_status),
         edition_date = coalesce(excluded.edition_date, form_versions.edition_date),
         printed_expiration_date = coalesce(excluded.printed_expiration_date, form_versions.printed_expiration_date),
         pdf_url = coalesce(excluded.pdf_url, form_versions.pdf_url),
         last_verified_at = coalesce(excluded.last_verified_at, form_versions.last_verified_at),
         source_id = coalesce(excluded.source_id, form_versions.source_id),
         updated_at = now()`,
      [
        f.form_number, f.official_name, f.omb_control_number ?? null, f.omb_approval_status ?? 'unknown',
        f.edition_date ?? null, f.printed_expiration_date ?? null, f.pdf_url ?? null, f.last_verified_at ?? null, f.source_id
      ]
    );
  }
  console.log(`Seeded ${FORM_VERSIONS.length} form_versions.`);

  for (const stage of roadmapStages) {
    await client.query(
      `insert into workflow_steps (stage_key, status, responsible)
       values ($1, 'NOT_STARTED', $2)
       on conflict (stage_key) do nothing`,
      [stage.key, stage.responsible]
    );
  }
  console.log(`Seeded ${roadmapStages.length} workflow_steps.`);

  await client.end();
  console.log('Seed complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
