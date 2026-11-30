/**
 * Official source registry. Every substantive legal/factual claim in the
 * guidance content should reference one of these by id. `verificationStatus`
 * must be honest: 'verified' only if actually checked against a live
 * official page or a trustworthy citation during this build (2026-11-30),
 * 'review_required' for anything older or not directly checked.
 */

export const VERIFICATION_STATUS = {
  VERIFIED: 'verified',
  REVIEW_REQUIRED: 'review_required',
  STALE: 'stale',
  HISTORICAL: 'historical',
  SUPERSEDED: 'superseded',
  UNVERIFIED: 'unverified'
};

export const officialSources = [
  {
    id: 'src-flag-h2b',
    agency: 'U.S. Department of Labor — OFLC',
    title: 'FLAG — H-2B Program',
    url: 'https://flag.dol.gov/programs/h-2b',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-flag-pwd',
    agency: 'U.S. Department of Labor — OFLC',
    title: 'FLAG — Prevailing Wages',
    url: 'https://flag.dol.gov/programs/prevailingwages',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-flag-processing-times',
    agency: 'U.S. Department of Labor — OFLC',
    title: 'FLAG — Processing Times',
    url: 'https://flag.dol.gov/processingtimes',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-ecfr-655-15',
    agency: 'Office of the Federal Register',
    title: '20 CFR 655.15 — Deadline for filing H-2B applications',
    url: 'https://www.ecfr.gov/',
    relevantSection: '20 CFR 655.15',
    lastVerifiedAt: '2026-11-30',
    verificationStatus: VERIFICATION_STATUS.VERIFIED,
    note: 'Ordinary filing window confirmed as 90 to 75 calendar days before the date of need via web search 2026-11-30. Re-check the live eCFR text before relying on it for a filing decision.'
  },
  {
    id: 'src-uscis-h2b-overview',
    agency: 'U.S. Citizenship and Immigration Services',
    title: 'H-2B Temporary Non-Agricultural Workers',
    url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-non-agricultural-workers',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-uscis-cap-count',
    agency: 'U.S. Citizenship and Immigration Services',
    title: 'Cap Count for H-2B Nonimmigrants',
    url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2b-non-agricultural-workers/cap-count-for-h-2b-nonimmigrants',
    lastVerifiedAt: '2026-11-30',
    verificationStatus: VERIFICATION_STATUS.VERIFIED,
    note: 'Statutory cap of 66,000 (33,000/33,000 split) and the FY2026 one-time supplemental allocation of 64,716 confirmed via web search 2026-11-30. Treat any specific "cap reached" date as needing a fresh check at the live USCIS page.'
  },
  {
    id: 'src-uscis-i129',
    agency: 'U.S. Citizenship and Immigration Services',
    title: 'Form I-129, Petition for a Nonimmigrant Worker',
    url: 'https://www.uscis.gov/i-129',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-uscis-i907',
    agency: 'U.S. Citizenship and Immigration Services',
    title: 'Form I-907, Request for Premium Processing Service',
    url: 'https://www.uscis.gov/i-907',
    lastVerifiedAt: '2026-11-30',
    verificationStatus: VERIFICATION_STATUS.VERIFIED,
    note: 'Fee of $1,780 for H-2B/R-1 effective for requests postmarked on/after 2026-03-01, with a 15-business-day adjudicative-action commitment, confirmed via web search of the Federal Register premium processing fee rule, 2026-11-30.'
  },
  {
    id: 'src-uscis-g1055',
    agency: 'U.S. Citizenship and Immigration Services',
    title: 'G-1055, USCIS Fee Schedule',
    url: 'https://www.uscis.gov/sites/default/files/document/forms/g-1055.pdf',
    lastVerifiedAt: '2026-11-30',
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED,
    note: 'Search results indicate I-129H2B fee of $715 (1-25 named beneficiaries) / $385 (unnamed only), plus the $150 H-2A/H-2B fraud prevention fee. Not independently confirmed against the live PDF in this session — verify before payment.'
  },
  {
    id: 'src-uscis-egov',
    agency: 'U.S. Citizenship and Immigration Services',
    title: 'Check Case Status / Processing Times',
    url: 'https://egov.uscis.gov/',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-dos-ceac',
    agency: 'U.S. Department of State',
    title: 'CEAC — Consular Electronic Application Center (DS-160)',
    url: 'https://ceac.state.gov/GenNIV/',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-dos-travel',
    agency: 'U.S. Department of State',
    title: 'Travel.State.Gov — Visa Information',
    url: 'https://travel.state.gov/',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-dos-wait-times',
    agency: 'U.S. Department of State',
    title: 'Global Visa Wait Times',
    url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/global-visa-wait-times.html',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-usembassy-tr',
    agency: 'U.S. Embassy and Consulates in Türkiye',
    title: 'Visas — U.S. Embassy in Türkiye',
    url: 'https://tr.usembassy.gov/visas/',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-cbp-i94',
    agency: 'U.S. Customs and Border Protection',
    title: 'I-94 — Official Website',
    url: 'https://i94.cbp.dhs.gov/',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-whd-h2b',
    agency: 'U.S. Department of Labor — Wage and Hour Division',
    title: 'WHD — H-2B Program',
    url: 'https://www.dol.gov/agencies/whd/immigration/h2b',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-whd-home',
    agency: 'U.S. Department of Labor — Wage and Hour Division',
    title: 'Wage and Hour Division',
    url: 'https://www.dol.gov/agencies/whd',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-ny-dol',
    agency: 'New York State Department of Labor',
    title: 'NY Department of Labor',
    url: 'https://dol.ny.gov/',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-seasonaljobs',
    agency: 'U.S. Department of Labor',
    title: 'SeasonalJobs.dol.gov',
    url: 'https://seasonaljobs.dol.gov/',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-ecfr-home',
    agency: 'Office of the Federal Register',
    title: 'Electronic Code of Federal Regulations',
    url: 'https://www.ecfr.gov/',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-federal-register',
    agency: 'Office of the Federal Register',
    title: 'Federal Register',
    url: 'https://www.federalregister.gov/',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  },
  {
    id: 'src-uscis-g1055-alt',
    agency: 'U.S. Citizenship and Immigration Services',
    title: 'USCIS G-1055 Fee Schedule page',
    url: 'https://www.uscis.gov/g-1055',
    lastVerifiedAt: null,
    verificationStatus: VERIFICATION_STATUS.REVIEW_REQUIRED
  }
];

export function getSource(id) {
  return officialSources.find((s) => s.id === id) ?? null;
}
