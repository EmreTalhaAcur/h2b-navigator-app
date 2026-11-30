-- H2B Navigator — seed data
--
-- Contains ONLY fictional public content: the official source registry and
-- published legal_content records mirrored from src/data/sources.js and
-- src/data/roadmap.js. There is NO pilot-case personal data here — per
-- AGENTS.md, the real employer/worker case is entered only through an
-- authenticated admin workspace-initialization flow run by a human operator
-- (see docs/deployment.md), never through a committed seed file.

insert into official_sources (id, agency, title, url, relevant_section, last_verified_at, verification_status)
values
  ('src-flag-h2b', 'U.S. Department of Labor — OFLC', 'FLAG — H-2B Program', 'https://flag.dol.gov/programs/h-2b', null, null, 'review_required'),
  ('src-flag-pwd', 'U.S. Department of Labor — OFLC', 'FLAG — Prevailing Wages', 'https://flag.dol.gov/programs/prevailingwages', null, null, 'review_required'),
  ('src-flag-processing-times', 'U.S. Department of Labor — OFLC', 'FLAG — Processing Times', 'https://flag.dol.gov/processingtimes', null, null, 'review_required'),
  ('src-ecfr-655-15', 'Office of the Federal Register', '20 CFR 655.15 — Deadline for filing H-2B applications', 'https://www.ecfr.gov/', '20 CFR 655.15', '2026-11-30', 'verified'),
  ('src-uscis-h2b-overview', 'U.S. Citizenship and Immigration Services', 'H-2B Temporary Non-Agricultural Workers', 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-non-agricultural-workers', null, null, 'review_required'),
  ('src-uscis-cap-count', 'U.S. Citizenship and Immigration Services', 'Cap Count for H-2B Nonimmigrants', 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-non-agricultural-workers/cap-count-for-h-2b-nonimmigrants', null, '2026-11-30', 'verified'),
  ('src-uscis-i129', 'U.S. Citizenship and Immigration Services', 'Form I-129, Petition for a Nonimmigrant Worker', 'https://www.uscis.gov/i-129', null, null, 'review_required'),
  ('src-uscis-i907', 'U.S. Citizenship and Immigration Services', 'Form I-907, Request for Premium Processing Service', 'https://www.uscis.gov/i-907', null, '2026-11-30', 'verified'),
  ('src-uscis-g1055', 'U.S. Citizenship and Immigration Services', 'G-1055, USCIS Fee Schedule', 'https://www.uscis.gov/sites/default/files/document/forms/g-1055.pdf', null, '2026-11-30', 'review_required'),
  ('src-uscis-egov', 'U.S. Citizenship and Immigration Services', 'Check Case Status / Processing Times', 'https://egov.uscis.gov/', null, null, 'review_required'),
  ('src-dos-ceac', 'U.S. Department of State', 'CEAC — Consular Electronic Application Center (DS-160)', 'https://ceac.state.gov/GenNIV/', null, null, 'review_required'),
  ('src-dos-travel', 'U.S. Department of State', 'Travel.State.Gov — Visa Information', 'https://travel.state.gov/', null, null, 'review_required'),
  ('src-dos-wait-times', 'U.S. Department of State', 'Global Visa Wait Times', 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/global-visa-wait-times.html', null, null, 'review_required'),
  ('src-usembassy-tr', 'U.S. Embassy and Consulates in Türkiye', 'Visas — U.S. Embassy in Türkiye', 'https://tr.usembassy.gov/visas/', null, null, 'review_required'),
  ('src-cbp-i94', 'U.S. Customs and Border Protection', 'I-94 — Official Website', 'https://i94.cbp.dhs.gov/', null, null, 'review_required'),
  ('src-whd-h2b', 'U.S. Department of Labor — WHD', 'WHD — H-2B Program', 'https://www.dol.gov/agencies/whd/immigration/h2b', null, null, 'review_required'),
  ('src-whd-home', 'U.S. Department of Labor — WHD', 'Wage and Hour Division', 'https://www.dol.gov/agencies/whd', null, null, 'review_required'),
  ('src-ny-dol', 'New York State Department of Labor', 'NY Department of Labor', 'https://dol.ny.gov/', null, null, 'review_required'),
  ('src-seasonaljobs', 'U.S. Department of Labor', 'SeasonalJobs.dol.gov', 'https://seasonaljobs.dol.gov/', null, null, 'review_required'),
  ('src-ecfr-home', 'Office of the Federal Register', 'Electronic Code of Federal Regulations', 'https://www.ecfr.gov/', null, null, 'review_required'),
  ('src-federal-register', 'Office of the Federal Register', 'Federal Register', 'https://www.federalregister.gov/', null, null, 'review_required')
on conflict (id) do nothing;

-- No application/workspace/task rows are seeded. The fictional public demo
-- (e.g. "Sunrise Diner") runs entirely client-side via LocalStorage — see
-- src/services/*.demo.js — and never touches this database.
