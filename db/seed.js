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
  { id: 'uscis-h2b-overview', agency: 'USCIS', title: 'H-2B Non-Agricultural Workers', url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-non-agricultural-workers', category: 'uscis' },
  { id: 'uscis-cap-count', agency: 'USCIS', title: 'H-2B Cap Count', url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-non-agricultural-workers/cap-count-for-h-2b-nonimmigrants', category: 'uscis' },
  { id: 'uscis-i129', agency: 'USCIS', title: 'Form I-129', url: 'https://www.uscis.gov/i-129', category: 'uscis' },
  { id: 'uscis-g1055', agency: 'USCIS', title: 'G-1055 Fee Schedule', url: 'https://www.uscis.gov/g-1055', category: 'uscis' },
  { id: 'federal-register', agency: 'Federal Register', title: 'Federal Register', url: 'https://www.federalregister.gov/', category: 'federal_register' },
  { id: 'seasonaljobs-dol', agency: 'DOL', title: 'SeasonalJobs.dol.gov', url: 'https://seasonaljobs.dol.gov/', category: 'other' },
  { id: 'travel-state', agency: 'Dept. of State', title: 'Travel.State.Gov', url: 'https://travel.state.gov/', category: 'other' },
  { id: 'usembassy-tr', agency: 'U.S. Embassy Türkiye', title: 'U.S. Embassy in Türkiye', url: 'https://tr.usembassy.gov/', category: 'other' }
];

// Known as of 2026-11-30 research (see docs/source-verification.md). Fields
// left null are explicitly "not yet verified" rather than guessed.
const FORM_VERSIONS = [
  {
    form_number: 'ETA-9141', official_name: 'Application for Prevailing Wage Determination',
    omb_control_number: '1205-0508', omb_approval_status: 'unknown', source_id: 'reginfo-eta9141-history'
  },
  { form_number: 'ETA-9142B', official_name: 'Application for Temporary Employment Certification', source_id: 'flag-h2b-program' },
  { form_number: 'I-129', official_name: 'Petition for a Nonimmigrant Worker', source_id: 'uscis-i129' },
  {
    form_number: 'I-907', official_name: 'Request for Premium Processing Service',
    last_verified_at: '2026-11-30', source_id: 'uscis-g1055'
  },
  { form_number: 'DS-160', official_name: 'Online Nonimmigrant Visa Application', source_id: null }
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
      `insert into form_versions (form_number, official_name, omb_control_number, omb_approval_status, last_verified_at, source_id)
       values ($1, $2, $3, $4, $5, $6)
       on conflict (form_number) do update set
         official_name = excluded.official_name,
         omb_control_number = coalesce(excluded.omb_control_number, form_versions.omb_control_number),
         omb_approval_status = coalesce(excluded.omb_approval_status, form_versions.omb_approval_status),
         last_verified_at = coalesce(excluded.last_verified_at, form_versions.last_verified_at),
         source_id = coalesce(excluded.source_id, form_versions.source_id),
         updated_at = now()`,
      [f.form_number, f.official_name, f.omb_control_number ?? null, f.omb_approval_status ?? 'unknown', f.last_verified_at ?? null, f.source_id]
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
