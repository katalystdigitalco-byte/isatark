/**
 * Helpers + directory for deep-linking into Indian court portals.
 *
 * Background: Indian eCourts / High Courts / Supreme Court do **not** expose a
 * public JSON API. The most reliable approach is to send the user straight to
 * the official lookup page with as much of the form pre-filled as possible.
 *
 * Refs:
 *  - District / High Court Services: https://services.ecourts.gov.in/ecourtindia_v6/
 *  - CNR (16-char) lookup:           https://services.ecourts.gov.in/ecourtindia_v6/?p=cnr_status/searchByCNR
 *  - Case-Status by case number:     https://services.ecourts.gov.in/ecourtindia_v6/?p=casestatus/index
 *  - Supreme Court of India:         https://www.sci.gov.in/case-status-case-number/
 */

const ECOURTS_BASE = "https://services.ecourts.gov.in/ecourtindia_v6/";
const ECOURTS_CNR = `${ECOURTS_BASE}?p=cnr_status/searchByCNR`;
const ECOURTS_CASE_STATUS = `${ECOURTS_BASE}?p=casestatus/index`;
const ECOURTS_HC_SERVICES = "https://hcservices.ecourts.gov.in/hcservices/main.php";
const SCI_CASE_STATUS = "https://www.sci.gov.in/case-status-case-number/";

/** True if `value` looks like a 16-character CNR (alphanumeric). */
function isLikelyCNR(value: string): boolean {
  const v = value.replace(/\s|-/g, "");
  return /^[A-Za-z0-9]{16}$/.test(v);
}

export type CourtType =
  | "district"
  | "high_court"
  | "supreme_court"
  | "consumer"
  | "nclt"
  | "tribunal"
  | "other";

export interface EcourtsLinkInput {
  caseNumber?: string | null;
  courtType?: string | null;
  state?: string | null;
  courtName?: string | null;
  caseTitle?: string | null;
}

/**
 * Build the most specific portal URL we can.
 * Routing rules:
 *  - Supreme Court → SCI case status (case_no prefilled).
 *  - 16-char CNR  → eCourts CNR search (cino prefilled).
 *  - High Court (state given) → that state's High Court website.
 *  - District / unknown → eCourts case-status search page.
 */
export function buildEcourtsUrl({ caseNumber, courtType, state }: EcourtsLinkInput): string {
  const trimmed = (caseNumber || "").trim();

  if (courtType === "supreme_court") {
    return trimmed
      ? `${SCI_CASE_STATUS}?case_no=${encodeURIComponent(trimmed)}`
      : SCI_CASE_STATUS;
  }

  if (trimmed && isLikelyCNR(trimmed)) {
    return `${ECOURTS_CNR}&cino=${encodeURIComponent(trimmed.replace(/\s|-/g, ""))}`;
  }

  if (courtType === "high_court") {
    const hc = state ? HIGH_COURTS.find((c) => c.states.includes(state)) : null;
    if (hc) return hc.url;
    return ECOURTS_HC_SERVICES;
  }

  if (courtType === "consumer") return "https://confonet.nic.in/";
  if (courtType === "nclt") return "https://nclt.gov.in/case-status";
  if (courtType === "tribunal") return "https://www.itat.gov.in/cause-list";

  // District court or unspecified → general case status search
  return ECOURTS_CASE_STATUS;
}

/** Friendly label depending on what we can match. */
export function ecourtsButtonLabel({ caseNumber, courtType, state }: EcourtsLinkInput): string {
  const trimmed = (caseNumber || "").trim();
  if (courtType === "supreme_court") return "View on Supreme Court Portal";
  if (trimmed && isLikelyCNR(trimmed)) return "Track on eCourts (CNR)";
  if (courtType === "high_court") {
    const hc = state ? HIGH_COURTS.find((c) => c.states.includes(state)) : null;
    return hc ? `Open ${hc.shortName}` : "Open High Court Services";
  }
  if (courtType === "consumer") return "Open NCDRC / Consumer Forum";
  if (courtType === "nclt") return "Open NCLT Case Status";
  if (courtType === "tribunal") return "Open Tribunal Cause List";
  return "Search on eCourts Portal";
}

// ────────────────────────────────────────────────────────────────────────────
// Court directory — used by /dashboard/court-portals
// ────────────────────────────────────────────────────────────────────────────

export interface CourtPortal {
  name: string;
  shortName: string;
  url: string;
  category: "Supreme" | "High Court" | "District" | "Tribunal" | "Consumer";
  states: string[]; // states/UTs covered (empty = pan-India)
  description?: string;
}

export const SUPREME_COURT: CourtPortal = {
  name: "Supreme Court of India",
  shortName: "SCI",
  url: "https://www.sci.gov.in/",
  category: "Supreme",
  states: [],
  description: "Apex court of India. Search case status by diary, case or AOR number.",
};

export const ECOURTS_DISTRICT: CourtPortal = {
  name: "eCourts Services (District Courts)",
  shortName: "eCourts",
  url: ECOURTS_BASE,
  category: "District",
  states: [],
  description: "Unified portal for all District & Subordinate courts. Search by CNR, case number, party name or filing.",
};

/**
 * Official websites of all 25 High Courts of India.
 * (Verified Nov 2024 — these are the canonical .nic.in / .gov.in domains.)
 */
export const HIGH_COURTS: CourtPortal[] = [
  {
    name: "Allahabad High Court",
    shortName: "Allahabad HC",
    url: "https://www.allahabadhighcourt.in/",
    category: "High Court",
    states: ["Uttar Pradesh"],
  },
  {
    name: "Andhra Pradesh High Court",
    shortName: "AP HC",
    url: "https://aphc.gov.in/",
    category: "High Court",
    states: ["Andhra Pradesh"],
  },
  {
    name: "Bombay High Court",
    shortName: "Bombay HC",
    url: "https://bombayhighcourt.nic.in/",
    category: "High Court",
    states: ["Maharashtra", "Goa", "Dadra and Nagar Haveli", "Daman and Diu"],
  },
  {
    name: "Calcutta High Court",
    shortName: "Calcutta HC",
    url: "https://www.calcuttahighcourt.gov.in/",
    category: "High Court",
    states: ["West Bengal", "Andaman and Nicobar Islands"],
  },
  {
    name: "Chhattisgarh High Court",
    shortName: "Chhattisgarh HC",
    url: "https://highcourt.cg.gov.in/",
    category: "High Court",
    states: ["Chhattisgarh"],
  },
  {
    name: "Delhi High Court",
    shortName: "Delhi HC",
    url: "https://delhihighcourt.nic.in/",
    category: "High Court",
    states: ["Delhi"],
  },
  {
    name: "Gauhati High Court",
    shortName: "Gauhati HC",
    url: "https://ghconline.gov.in/",
    category: "High Court",
    states: ["Assam", "Nagaland", "Mizoram", "Arunachal Pradesh"],
  },
  {
    name: "Gujarat High Court",
    shortName: "Gujarat HC",
    url: "https://gujarathighcourt.nic.in/",
    category: "High Court",
    states: ["Gujarat"],
  },
  {
    name: "Himachal Pradesh High Court",
    shortName: "HP HC",
    url: "https://hphighcourt.nic.in/",
    category: "High Court",
    states: ["Himachal Pradesh"],
  },
  {
    name: "Jammu & Kashmir and Ladakh High Court",
    shortName: "J&K HC",
    url: "https://jkhighcourt.nic.in/",
    category: "High Court",
    states: ["Jammu and Kashmir", "Ladakh"],
  },
  {
    name: "Jharkhand High Court",
    shortName: "Jharkhand HC",
    url: "https://jharkhandhighcourt.nic.in/",
    category: "High Court",
    states: ["Jharkhand"],
  },
  {
    name: "Karnataka High Court",
    shortName: "Karnataka HC",
    url: "https://karnatakajudiciary.kar.nic.in/",
    category: "High Court",
    states: ["Karnataka"],
  },
  {
    name: "Kerala High Court",
    shortName: "Kerala HC",
    url: "https://highcourtofkerala.nic.in/",
    category: "High Court",
    states: ["Kerala", "Lakshadweep"],
  },
  {
    name: "Madhya Pradesh High Court",
    shortName: "MP HC",
    url: "https://mphc.gov.in/",
    category: "High Court",
    states: ["Madhya Pradesh"],
  },
  {
    name: "Madras High Court",
    shortName: "Madras HC",
    url: "https://www.mhc.tn.gov.in/",
    category: "High Court",
    states: ["Tamil Nadu", "Puducherry"],
  },
  {
    name: "Manipur High Court",
    shortName: "Manipur HC",
    url: "https://hcmimphal.nic.in/",
    category: "High Court",
    states: ["Manipur"],
  },
  {
    name: "Meghalaya High Court",
    shortName: "Meghalaya HC",
    url: "https://meghalayahighcourt.nic.in/",
    category: "High Court",
    states: ["Meghalaya"],
  },
  {
    name: "Orissa High Court",
    shortName: "Orissa HC",
    url: "https://orissahighcourt.nic.in/",
    category: "High Court",
    states: ["Odisha"],
  },
  {
    name: "Patna High Court",
    shortName: "Patna HC",
    url: "https://patnahighcourt.gov.in/",
    category: "High Court",
    states: ["Bihar"],
  },
  {
    name: "Punjab & Haryana High Court",
    shortName: "P&H HC",
    url: "https://highcourtchd.gov.in/",
    category: "High Court",
    states: ["Punjab", "Haryana", "Chandigarh"],
  },
  {
    name: "Rajasthan High Court",
    shortName: "Rajasthan HC",
    url: "https://hcraj.nic.in/",
    category: "High Court",
    states: ["Rajasthan"],
  },
  {
    name: "Sikkim High Court",
    shortName: "Sikkim HC",
    url: "https://hcs.gov.in/",
    category: "High Court",
    states: ["Sikkim"],
  },
  {
    name: "Telangana High Court",
    shortName: "Telangana HC",
    url: "https://tshc.gov.in/",
    category: "High Court",
    states: ["Telangana"],
  },
  {
    name: "Tripura High Court",
    shortName: "Tripura HC",
    url: "https://thc.nic.in/",
    category: "High Court",
    states: ["Tripura"],
  },
  {
    name: "Uttarakhand High Court",
    shortName: "Uttarakhand HC",
    url: "https://highcourtofuttarakhand.gov.in/",
    category: "High Court",
    states: ["Uttarakhand"],
  },
];

export const TRIBUNALS: CourtPortal[] = [
  {
    name: "National Company Law Tribunal (NCLT)",
    shortName: "NCLT",
    url: "https://nclt.gov.in/",
    category: "Tribunal",
    states: [],
    description: "Corporate disputes, insolvency under IBC.",
  },
  {
    name: "Income Tax Appellate Tribunal (ITAT)",
    shortName: "ITAT",
    url: "https://www.itat.gov.in/",
    category: "Tribunal",
    states: [],
    description: "Direct tax appeals.",
  },
  {
    name: "Central Administrative Tribunal (CAT)",
    shortName: "CAT",
    url: "https://cgat.gov.in/",
    category: "Tribunal",
    states: [],
    description: "Service matters of central government employees.",
  },
  {
    name: "Armed Forces Tribunal (AFT)",
    shortName: "AFT",
    url: "https://aftdelhi.nic.in/",
    category: "Tribunal",
    states: [],
  },
  {
    name: "National Green Tribunal (NGT)",
    shortName: "NGT",
    url: "https://greentribunal.gov.in/",
    category: "Tribunal",
    states: [],
  },
];

export const CONSUMER_FORUMS: CourtPortal[] = [
  {
    name: "National Consumer Disputes Redressal Commission",
    shortName: "NCDRC",
    url: "https://ncdrc.nic.in/",
    category: "Consumer",
    states: [],
    description: "Apex consumer court (claims above ₹2 crore).",
  },
  {
    name: "Confonet — State & District Consumer Forums",
    shortName: "Confonet",
    url: "https://confonet.nic.in/",
    category: "Consumer",
    states: [],
    description: "Search consumer cases across all State & District Commissions.",
  },
];

/** Everything together, useful for the directory page. */
export const ALL_COURT_PORTALS: CourtPortal[] = [
  SUPREME_COURT,
  ECOURTS_DISTRICT,
  ...HIGH_COURTS,
  ...TRIBUNALS,
  ...CONSUMER_FORUMS,
];

/** Indian states + UTs in one alphabetized list. */
export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
  "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
  // UTs
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli",
  "Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];
