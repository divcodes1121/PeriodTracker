/**
 * ═══════════════════════════════════════════════════════════════════════════
 * DATA EXPORT
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Turns the store into a file the user can keep.
 *
 * ── Why this is a real feature and not a nicety ───────────────────────────
 *
 * The whole product promise is that the data never leaves the device. The
 * flip side of that promise is that **there is no server copy** — if the phone
 * is lost, so is every log. Export is what stops "we never upload your data"
 * from also meaning "you can never get your data out". It is also the portion
 * of GDPR portability an offline app can actually satisfy, and both stores ask
 * about data access in their privacy questionnaires.
 *
 * ── JSON, and human-readable ──────────────────────────────────────────────
 *
 * Indented rather than minified. This file is for a person: someone changing
 * apps, or handing a year of symptom history to a doctor. Saving a few KB
 * matters far less than being able to open it and see what is in there.
 *
 * ── What is deliberately NOT in it ────────────────────────────────────────
 *
 * Nothing derived. Predictions, phase, insights and the garden are all
 * recomputed from these records on load — writing them out would freeze a
 * guess into a document that outlives the maths that made it, and someone
 * reading it later cannot tell which numbers were recorded and which were
 * inferred. Only what the user actually entered goes in the file.
 */

/** Bumped when the *shape* changes, so a future importer can branch on it. */
export const EXPORT_VERSION = 1;

export interface ExportPayload {
  app: string;
  exportVersion: number;
  exportedAt: string;
  /** Everything the user typed or tapped. Never anything computed from it. */
  data: Record<string, unknown>;
  notice: string;
}

export interface ExportInput {
  user: unknown;
  periodEntries: unknown[];
  symptomLogs: unknown[];
  moodEntries: unknown[];
  careCheckIns?: unknown[];
  resetSessions?: unknown[];
  healthMetrics?: unknown[];
}

/**
 * `now` is a parameter rather than a `new Date()` call so the payload is a
 * pure function of its input — which is what makes it testable at all.
 */
export function buildExport(input: ExportInput, now: Date = new Date()): ExportPayload {
  return {
    app: 'Mensia',
    exportVersion: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    data: {
      profile: input.user ?? null,
      periods: input.periodEntries ?? [],
      symptoms: input.symptomLogs ?? [],
      moods: input.moodEntries ?? [],
      careCheckIns: input.careCheckIns ?? [],
      resets: input.resetSessions ?? [],
      healthMetrics: input.healthMetrics ?? [],
    },
    notice:
      'Exported from Mensia. This file contains your own health records and was ' +
      'never uploaded anywhere. Anyone who opens it can read it, so store it as ' +
      'carefully as you would any medical note.',
  };
}

export function serializeExport(payload: ExportPayload): string {
  return JSON.stringify(payload, null, 2);
}

/**
 * Date-stamped, and safe on every filesystem.
 *
 * Colons are legal on Android and not on iOS or Windows, and an ISO timestamp
 * is full of them — so the date is taken from the front of the ISO string and
 * the time is dropped entirely. Two exports on one day overwrite each other,
 * which is the better failure: a folder of near-identical timestamped files is
 * how people end up unable to tell which one is current.
 */
export function exportFilename(now: Date = new Date()): string {
  return `mensia-export-${now.toISOString().slice(0, 10)}.json`;
}

/**
 * A one-line summary for the confirmation message.
 *
 * Shown *before* the share sheet so the user knows what they are about to hand
 * to another app — "3 periods, 9 symptom logs" is a meaningfully different
 * decision from an unlabelled file.
 */
export function summarizeExport(input: ExportInput): string {
  const parts: string[] = [];
  const add = (n: number, one: string, many: string) => {
    if (n > 0) parts.push(`${n} ${n === 1 ? one : many}`);
  };
  add(input.periodEntries?.length ?? 0, 'period', 'periods');
  add(input.symptomLogs?.length ?? 0, 'symptom log', 'symptom logs');
  add(input.moodEntries?.length ?? 0, 'mood entry', 'mood entries');
  add(input.careCheckIns?.length ?? 0, 'check-in', 'check-ins');
  if (!parts.length) return 'Nothing logged yet — the file will contain only your profile.';
  return parts.join(' · ');
}
