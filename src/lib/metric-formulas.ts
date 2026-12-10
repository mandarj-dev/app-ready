/** Keys involved in shipment timing formulas. */
export const FORMULA_KEYS = {
  matchPct: "match_pct",
  earlyPct: "early_pct",
  latePct: "late_pct",
  matchCount: "match_count",
  early1dPct: "early_1d_pct",
  late1dPct: "late_1d_pct",
  within1dPct: "within_1d_pct",
  early1dCount: "early_1d_count",
  late1dCount: "late_1d_count",
  within1dCount: "within_1d_count",
} as const;

/** Fields that are always derived — keep read-only in forms. */
export const COMPUTED_METRIC_KEYS = new Set<string>([
  FORMULA_KEYS.within1dPct,
  FORMULA_KEYS.within1dCount,
]);

/** Late % is the residual so Match + Early + Late = 100. */
export const RESIDUAL_PCT_KEY = FORMULA_KEYS.latePct;

function parseNum(raw: string | number | "" | null | undefined): number | null {
  if (raw === "" || raw == null) return null;
  const n = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(n) ? n : null;
}

function fmt(n: number, decimals = 1): string {
  const rounded = Math.round(n * 10 ** decimals) / 10 ** decimals;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/**
 * Apply shipment timing formulas to a string-valued form bag.
 *
 * - match% + early% + late% = 100  (late% is residual unless late was just edited)
 * - within_1d% = match% + early_1d% + late_1d%
 * - within_1d_count = match_count + early_1d_count + late_1d_count
 */
export function applyMetricFormulas(
  values: Record<string, string>,
  changedKey?: string,
): Record<string, string> {
  const next = { ...values };
  const {
    matchPct,
    earlyPct,
    latePct,
    matchCount,
    early1dPct,
    late1dPct,
    within1dPct,
    early1dCount,
    late1dCount,
    within1dCount,
  } = FORMULA_KEYS;

  const match = parseNum(next[matchPct]);
  const early = parseNum(next[earlyPct]);
  const late = parseNum(next[latePct]);

  // Partition: Match + Early + Late = 100
  if (changedKey === latePct && late != null) {
    if (early != null) {
      next[matchPct] = fmt(100 - early - late);
    } else if (match != null) {
      next[earlyPct] = fmt(100 - match - late);
    }
  } else if (match != null && early != null) {
    next[latePct] = fmt(100 - match - early);
  } else if (match != null && late != null && changedKey !== latePct) {
    next[earlyPct] = fmt(100 - match - late);
  } else if (early != null && late != null && changedKey !== latePct) {
    next[matchPct] = fmt(100 - early - late);
  }

  const matchAfter = parseNum(next[matchPct]);
  const early1d = parseNum(next[early1dPct]);
  const late1d = parseNum(next[late1dPct]);
  if (matchAfter != null || early1d != null || late1d != null) {
    const sum = (matchAfter ?? 0) + (early1d ?? 0) + (late1d ?? 0);
    if (matchAfter != null || early1d != null || late1d != null) {
      next[within1dPct] = fmt(sum);
    }
  }

  const matchCnt = parseNum(next[matchCount]);
  const early1dCnt = parseNum(next[early1dCount]);
  const late1dCnt = parseNum(next[late1dCount]);
  if (matchCnt != null || early1dCnt != null || late1dCnt != null) {
    next[within1dCount] = fmt(
      (matchCnt ?? 0) + (early1dCnt ?? 0) + (late1dCnt ?? 0),
      0,
    );
  }

  return next;
}

/** Numeric version for server-side upsert normalization. */
export function applyMetricFormulasNumeric(
  values: Record<string, number>,
): Record<string, number> {
  const asStrings = Object.fromEntries(
    Object.entries(values).map(([k, v]) => [k, String(v)]),
  );
  const applied = applyMetricFormulas(asStrings);
  const out: Record<string, number> = { ...values };
  for (const [key, raw] of Object.entries(applied)) {
    const n = parseNum(raw);
    if (n != null) out[key] = n;
  }
  return out;
}

export function partitionSumLabel(values: Record<string, string>): string | null {
  const match = parseNum(values[FORMULA_KEYS.matchPct]);
  const early = parseNum(values[FORMULA_KEYS.earlyPct]);
  const late = parseNum(values[FORMULA_KEYS.latePct]);
  if (match == null && early == null && late == null) return null;
  const sum = (match ?? 0) + (early ?? 0) + (late ?? 0);
  return `Match + Early + Late = ${fmt(sum)}%`;
}
