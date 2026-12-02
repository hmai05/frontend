import { College } from "@/types/college";

export const MAX_COMPARE = 3;

// Race/ethnicity groups shown in the Diversity section, in a fixed order.
export type DemoKey =
  | "white"
  | "asian"
  | "hispanic"
  | "black"
  | "american_indian"
  | "multiracial"
  | "other"
  | "mixed_other"; // city level only: everything that isn't the 4 main groups

// Percent (0-100) for each group. A missing key means "not reported".
export type Demographics = Partial<Record<DemoKey, number>>;

// One category rating from the "Detailed Category Ratings" on the overview
// page, e.g. Physical Accessibility 5.0 from 10 contributors.
export interface CategoryRating {
  score: number | null; // out of 5
  count: number | null; // number of contributors
}

export type AccessibilityCategory =
  | "disability_services"
  | "physical_accessibility"
  | "accessible_housing"
  | "digital_accessibility"
  | "academic_accommodations";

// What the compare table needs for each college. A null means "we don't have
// data for this yet", and the table shows a placeholder instead of a value.
export interface CompareCollege {
  id: string;
  name: string;
  city: string;
  state: string;
  slug: string;
  // Label shown under the location, e.g. "Public Research University"
  // (comes from College.university_type in the backend)
  university_type: string | null;
  has_disability_services: boolean | null;
  disability_services_url: string | null;
  // Accommodations the school reports to CeDaR, e.g. ["Extended test time", ...]
  // (comes from accessibility_info.accommodations_provided in the backend)
  accommodations: string[] | null;
  ratings: {
    ally_overall: number | null; // read from college.ratings.a11y_overall
    safety_overall: number | null;
    inclusivity_overall: number | null;
  };
  // City-level transit score on a 0-100 scale (NOT out of 5 like the ratings
  // above), read from TransitAccessibility.overall_score.
  transit_score: number | null;

  // Accessibility category ratings (same data as the overview page)
  accessibility_ratings: Record<AccessibilityCategory, CategoryRating>;

  // General information (campus facts)
  school_type: string | null;
  total_enrollment: number | null;
  undergraduate_enrollment: number | null;
  ownership: string | null;
  degrees_offered: string | null;

  // Diversity: campus vs. city, percent per group
  campus_demographics: Demographics | null;
  city_demographics: Demographics | null;
  diversity_url: string; // internal link to the college's diversity info

  // Student body (campus only, percents 0-100)
  first_generation_pct: number | null;
  international_pct: number | null;
  completion_rate: number | null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function nonEmptyText(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

// Number.isFinite rejects NaN and Infinity, so the table never shows "NaN / 5"
function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

// Like numberOrNull, but also accepts strings such as "33.2%" or "33.2".
function percentOrNull(value: unknown): number | null {
  if (typeof value === "string") {
    const n = parseFloat(value.replace("%", "").trim());
    return Number.isFinite(n) ? n : null;
  }
  return numberOrNull(value);
}

// Accepts either a string ("Bachelor's, Master's") or a list of strings.
function textOrJoinedList(value: unknown): string | null {
  if (Array.isArray(value)) {
    const items = value.filter(
      (v): v is string => typeof v === "string" && v.trim() !== ""
    );
    return items.length > 0 ? items.join(", ") : null;
  }
  return nonEmptyText(value);
}

// Accepts "A, B, C" or ["A", "B", "C"] and returns a clean list.
function listOrNull(value: unknown): string[] | null {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];
  const items = raw
    .filter((v): v is string => typeof v === "string")
    .map((s) => s.trim())
    .filter((s) => s !== "");
  return items.length > 0 ? items : null;
}

/* ---------- Demographics parsing ---------- */

// Turns either shape into a list of [label, percent]:
//   [{ name: "White", percent: 33.2 }, ...]   (also label/group + value/pct)
//   { "White": 33.2, "Asian": 27.4, ... }
function readPercentEntries(value: unknown): [string, number][] {
  const out: [string, number][] = [];
  if (Array.isArray(value)) {
    for (const item of value) {
      const rec = (item ?? {}) as Record<string, unknown>;
      const label = nonEmptyText(rec.name ?? rec.label ?? rec.group);
      const pct = percentOrNull(rec.percent ?? rec.value ?? rec.pct);
      if (label && pct !== null) out.push([label, pct]);
    }
  } else if (value && typeof value === "object") {
    for (const [label, v] of Object.entries(value as Record<string, unknown>)) {
      const pct = percentOrNull(v);
      if (pct !== null) out.push([label, pct]);
    }
  }
  // If the source uses fractions (0.332) instead of percents (33.2), scale up.
  const looksLikeFractions =
    out.length > 0 && out.every(([, v]) => v >= 0 && v <= 1);
  return looksLikeFractions ? out.map(([l, v]) => [l, v * 100]) : out;
}

// "Black/African American" -> "blackafricanamerican"
function normalizeLabel(label: string): string {
  return label.toLowerCase().replace(/[^a-z]/g, "");
}

// Maps a source label to one of our groups. Returns null for labels that are
// not race/ethnicity groups (e.g. "First-Generation").
function groupForLabel(label: string): DemoKey | null {
  const l = normalizeLabel(label);
  if (l.startsWith("white")) return "white";
  if (l.startsWith("black") || l.startsWith("africanamerican")) return "black";
  if (l.startsWith("hispanic") || l.startsWith("latin")) return "hispanic";
  if (l.startsWith("asian")) return "asian";
  if (l.startsWith("americanindian") || l.startsWith("nativeamerican"))
    return "american_indian";
  if (l.startsWith("multiracial") || l.startsWith("twoormore")) return "multiracial";
  // "Other" and "Other/Mixed" both land here. City sources often lump mixed
  // race into this; it is NOT the same as the campus "Multiracial" group.
  if (l.startsWith("other")) return "other";
  return null;
}

function parseDemographics(value: unknown): Demographics | null {
  const result: Demographics = {};
  for (const [label, pct] of readPercentEntries(value)) {
    const key = groupForLabel(label);
    if (key && result[key] === undefined) result[key] = pct;
  }
  return Object.keys(result).length > 0 ? result : null;
}

// City level uses 5 groups: White, Asian, Hispanic/Latino, Black, and
// Mixed/Other. Mixed/Other is the source's "other" value exactly as stored
// (other_percentage / "Other/Mixed"). Other groups are not shown.
const CITY_MAIN_GROUPS: DemoKey[] = ["white", "asian", "hispanic", "black"];

function parseCityDemographics(value: unknown): Demographics | null {
  const result: Demographics = {};
  for (const [label, pct] of readPercentEntries(value)) {
    const key = groupForLabel(label);
    if (key && CITY_MAIN_GROUPS.includes(key)) {
      if (result[key] === undefined) result[key] = pct;
    } else if (key === "other" && result.mixed_other === undefined) {
      result.mixed_other = pct;
    }
  }
  return Object.keys(result).length > 0 ? result : null;
}

// Finds a non-race stat (e.g. "First-Generation") in the same list, in case
// the backend keeps it alongside the demographics.
function findStat(value: unknown, ...prefixes: string[]): number | null {
  for (const [label, pct] of readPercentEntries(value)) {
    const l = normalizeLabel(label);
    if (prefixes.some((p) => l.startsWith(p))) return pct;
  }
  return null;
}

/* ---------- Category ratings parsing ---------- */

const ACCESSIBILITY_CATEGORIES: AccessibilityCategory[] = [
  "disability_services",
  "physical_accessibility",
  "accessible_housing",
  "digital_accessibility",
  "academic_accommodations",
];

const EMPTY_RATING: CategoryRating = { score: null, count: null };

// Reads one rating in any of these shapes:
//   4.0
//   { average: 4.0, count: 10 }   (also score/rating/value, contributors/total/num_ratings)
function readRating(value: unknown): CategoryRating {
  if (typeof value === "number") return { score: numberOrNull(value), count: null };
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const r = value as Record<string, unknown>;
    return {
      score: numberOrNull(r.average ?? r.avg ?? r.score ?? r.rating ?? r.value),
      count: numberOrNull(r.count ?? r.contributors ?? r.total ?? r.num_ratings),
    };
  }
  return EMPTY_RATING;
}

// Keys used by the backend's category ratings (same keys CategoryRatingsOverview
// reads). The backend spells "academic_accomodations" with one "m", so both
// spellings are accepted.
const CATEGORY_SOURCE_KEYS: Record<AccessibilityCategory, string[]> = {
  disability_services: ["disability_services"],
  physical_accessibility: ["physical_accessibility"],
  accessible_housing: ["accessible_housing"],
  digital_accessibility: ["digital_accessibility"],
  academic_accommodations: ["academic_accommodations", "academic_accomodations"],
};

// categoryRatings is a Record<string, { average, count }>, the same data the
// overview page passes to CategoryRatingsOverview.
function parseAccessibilityRatings(
  categoryRatings: unknown
): Record<AccessibilityCategory, CategoryRating> {
  const source =
    categoryRatings && typeof categoryRatings === "object" && !Array.isArray(categoryRatings)
      ? (categoryRatings as Record<string, unknown>)
      : {};
  const result = {} as Record<AccessibilityCategory, CategoryRating>;
  for (const cat of ACCESSIBILITY_CATEGORIES) {
    const k = CATEGORY_SOURCE_KEYS[cat].find((key) => source[key] !== undefined);
    result[cat] = k ? readRating(source[k]) : EMPTY_RATING;
  }
  return result;
}

/* ---------- Mapper ---------- */

// The ONLY place that maps your College data to the compare table.
export function toCompareCollege(college: College): CompareCollege {
  const raw = college as unknown as Record<string, unknown>;
  const ratings = (raw.ratings ?? {}) as Record<string, unknown>;
  const info = (raw.accessibility_info ?? {}) as Record<string, unknown>;

  // Campus facts live on the backend's UniversitySummary model. If your API
  // nests them under `university_summary`, read from there; otherwise fall
  // back to the top level of the college object.
  const summary = (raw.university_summary ?? {}) as Record<string, unknown>;
  const pick = (...keys: string[]): unknown => {
    for (const k of keys) {
      if (summary[k] !== undefined && summary[k] !== null) return summary[k];
      if (raw[k] !== undefined && raw[k] !== null) return raw[k];
    }
    return null;
  };

  // Transit data is nested: college.accessibility_info.city_overview.transit_accessibility
  const cityOverview = (info.city_overview ?? {}) as Record<string, unknown>;
  const transit = (cityOverview.transit_accessibility ?? {}) as Record<
    string,
    unknown
  >;

  const websiteUrl = nonEmptyText(info.dso_url);

  // Only count real disability office contact info (website, phone, email).
  // A cultural center is not a Disability Services Office, so it is not included.
  const hasDisabilityServices =
    websiteUrl !== null ||
    nonEmptyText(info.dso_phone) !== null ||
    nonEmptyText(info.dso_email) !== null;

  // TODO: the field names below are GUESSES. Rename each one to match where
  // the data really lives in your College type. Each list can be either
  // [{ name, percent }, ...] or { "White": 33.2, ... }.
  const diversity = (raw.diversity ?? {}) as Record<string, unknown>;
  const campusSource =
    diversity.campus_demographics ??
    diversity.student_demographics ??
    pick("student_demographics", "campus_demographics");
  // City data comes from the Census fetch in the backend's build_city_overview:
  // accessibility_info.city_overview.diversity = { white_percentage: 58.7, ... }
  const citySource =
    cityOverview.diversity ??
    diversity.city_demographics ??
    pick("city_demographics");

  return {
    id: college.slug,
    name: college.name,
    city: text(raw.city),
    state: text(raw.state),
    slug: college.slug,
    university_type: nonEmptyText(raw.university_type),
    has_disability_services: hasDisabilityServices ? true : null,
    disability_services_url: websiteUrl,
    // CeDaR accommodations, stored as "Extended test time, Note-taking services, ..."
    accommodations: listOrNull(info.accommodations_provided),
    ratings: {
      ally_overall: numberOrNull(ratings.a11y_overall),
      safety_overall: numberOrNull(ratings.safety_overall),
      inclusivity_overall: numberOrNull(ratings.inclusivity_overall),
    },
    transit_score: numberOrNull(transit.overall_score),

    // Same ratings the university overview shows ("Detailed Category Ratings").
    // CollegeCard passes this same field to CategoryRatingsOverview.
    accessibility_ratings: parseAccessibilityRatings(raw.category_rating_averages),

    // General information
    school_type: nonEmptyText(pick("school_type")),
    total_enrollment: numberOrNull(pick("total_enrollment")),
    undergraduate_enrollment: numberOrNull(
      pick("undergraduate_enrollment", "undergrad_enrollment")
    ),
    ownership: nonEmptyText(pick("ownership", "school_ownership")),
    degrees_offered: textOrJoinedList(
      pick("degrees_offered", "degrees_awarded")
    ),

    // Diversity
    campus_demographics: parseDemographics(campusSource),
    city_demographics: parseCityDemographics(citySource),
    // TODO: point this at your real diversity page route
    diversity_url: `/colleges/${college.slug}`,

    // Student body: use a dedicated field if there is one, otherwise look for
    // the stat inside the campus demographics list.
    first_generation_pct:
      percentOrNull(pick("first_generation_pct", "first_generation")) ??
      findStat(campusSource, "firstgen"),
    international_pct:
      percentOrNull(pick("international_pct", "international_students")) ??
      findStat(campusSource, "international"),
    completion_rate:
      percentOrNull(pick("completion_rate", "graduation_rate")) ??
      findStat(campusSource, "completion", "graduation"),
  };
}
