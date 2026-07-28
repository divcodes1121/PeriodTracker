/**
 * ═══════════════════════════════════════════════════════════════════════════
 * PCOS / PCOD
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * ── The terms, because they are not interchangeable everywhere ────────────
 *
 * **PCOS** (polycystic ovary syndrome) is the clinical entity, diagnosed
 * against the Rotterdam criteria. **PCOD** (polycystic ovarian disease) is the
 * term in common use across South Asia, often for a milder or less formally
 * diagnosed presentation. People will search for and identify with whichever
 * word their clinician used, so both appear wherever this is surfaced. The app
 * stores one field and never argues with the user about which they have.
 *
 * ── What this module does NOT do ──────────────────────────────────────────
 *
 * **It does not diagnose, score, or estimate a likelihood.** Rotterdam needs
 * two of three criteria, and two of the three — hyperandrogenism (clinical or
 * biochemical) and ovarian morphology on ultrasound — cannot be established by
 * a phone. An app that collects the one criterion it *can* see and implies a
 * conclusion is not being helpful; it is guessing about a condition tied to
 * fertility, metabolic risk and body image, and getting it wrong in either
 * direction causes real harm.
 *
 * So this follows `safety.ts`: it is a **gate**, not advice. It recognises the
 * one thing a cycle tracker genuinely observes — persistent cycle irregularity
 * — and its only output is "this is worth showing a clinician", with the
 * observation attached so the conversation starts from data rather than worry.
 *
 * ── The thresholds, and where they come from ──────────────────────────────
 *
 * The International Evidence-Based Guideline (Monash, 2023) and the Rotterdam
 * consensus define irregular cycles in adults as **shorter than 21 days or
 * longer than 35 days**, or **fewer than eight cycles a year**. Those are the
 * numbers below. They are not tuned for engagement and they are not ours.
 */

import { Strength } from './evidence';

/**
 * What the user told us at onboarding.
 *
 * `unsure` is a first-class answer rather than a nudge toward yes. Plenty of
 * people have been told "you have a few cysts" and never received a diagnosis,
 * and forcing that into yes/no would either overstate a condition they do not
 * have or hide a pattern worth watching.
 *
 * `undisclosed` exists because this is sensitive, some people share a phone,
 * and a health app that will not take "rather not say" for an answer is one
 * people lie to.
 */
export type PcosStatus = 'yes' | 'no' | 'unsure' | 'undisclosed';

/** Answers that should switch the app into its wider-cycle behaviour. */
export const PCOS_AWARE: PcosStatus[] = ['yes', 'unsure'];

export function isPcosAware(status: PcosStatus | null | undefined): boolean {
  return !!status && PCOS_AWARE.includes(status);
}

// ───────────────────────────────────────────────────────────────────────────
// Cycle range
// ───────────────────────────────────────────────────────────────────────────

/** The range a typical cycle is allowed to take at onboarding. */
export const TYPICAL_RANGE = { min: 21, max: 35 } as const;

/**
 * The range a PCOS/PCOD user is allowed to enter.
 *
 * **This is the single most important thing in this file.** The app validated
 * cycle length at 21-35 for everyone — which is the clinical definition of a
 * *regular* cycle, and therefore excluded exactly the users this feature is
 * for. Someone with a 48-day cycle could not complete onboarding honestly;
 * their options were to lie or to leave. A period tracker that rejects the
 * cycle a person actually has is not a small copy problem.
 *
 * 90 days is the outer bound because beyond that the cycle is better described
 * as absent (amenorrhoea) than long, and that is a different conversation with
 * a clinician rather than a number to track.
 */
export const WIDE_RANGE = { min: 15, max: 90 } as const;

export function cycleRangeFor(status: PcosStatus | null | undefined) {
  return isPcosAware(status) ? WIDE_RANGE : TYPICAL_RANGE;
}

// ───────────────────────────────────────────────────────────────────────────
// Observation
// ───────────────────────────────────────────────────────────────────────────

export interface CycleObservation {
  /** True when the logged cycles meet the guideline definition of irregular. */
  irregular: boolean;
  /** Plain-language description of what was measured. Never a conclusion. */
  observation: string;
  /** Shown only when `irregular` — what to do with it. */
  suggestion: string | null;
  /** How confident predictions can be. Drives the caveat on Home. */
  predictability: 'good' | 'limited' | 'unknown';
  strength: Strength;
}

/** Guideline thresholds for an irregular cycle in adults. */
export const IRREGULAR_SHORT = 21;
export const IRREGULAR_LONG = 35;
/** Fewer than this many cycles a year is itself a criterion. */
export const MIN_CYCLES_PER_YEAR = 8;

/**
 * Describe what the logged cycles show. Pure, so it is testable and so the
 * thresholds sit in one place rather than scattered across screens.
 *
 * Needs at least three cycles before saying anything. Two gaps is one number
 * with no sense of spread, and telling someone their cycle is irregular on the
 * strength of a single long month is how a tracker manufactures anxiety.
 */
export function describeCycles(cycleLengths: number[]): CycleObservation {
  if (cycleLengths.length < 3) {
    return {
      irregular: false,
      observation:
        'Not enough logged cycles yet to say anything about your pattern. Three is usually where one starts to show.',
      suggestion: null,
      predictability: 'unknown',
      strength: 'limited',
    };
  }

  const shortest = Math.min(...cycleLengths);
  const longest = Math.max(...cycleLengths);
  const spread = longest - shortest;
  const outOfRange = cycleLengths.filter(
    (d) => d < IRREGULAR_SHORT || d > IRREGULAR_LONG
  ).length;

  // Either criterion on its own is enough: consistently out-of-range lengths,
  // or a spread wide enough that "average" stops meaning anything.
  const irregular = outOfRange >= Math.ceil(cycleLengths.length / 2) || spread > 14;

  if (!irregular) {
    return {
      irregular: false,
      observation: `Your logged cycles run ${shortest}–${longest} days, inside the usual ${IRREGULAR_SHORT}–${IRREGULAR_LONG}.`,
      suggestion: null,
      predictability: 'good',
      strength: 'good',
    };
  }

  return {
    irregular: true,
    observation: `Your logged cycles run ${shortest}–${longest} days${
      spread > 14 ? `, a spread of ${spread} days` : ''
    }.`,
    // Names the thing, does not claim it. "Worth mentioning" is the whole
    // register: it hands the user an observation to take to someone who can
    // actually examine them.
    suggestion:
      'Cycles that vary this much are worth mentioning to a doctor. Irregular cycles have many ordinary causes — stress, thyroid, weight change, coming off contraception — and PCOS/PCOD is one of several worth ruling in or out. Bring these dates; they are the part they cannot get from an examination.',
    predictability: 'limited',
    strength: 'good',
  };
}

/**
 * The caveat shown next to a prediction.
 *
 * A predicted date carries an implicit claim of accuracy, and for an irregular
 * cycle that claim is false. Saying so is not a disclaimer bolted on — it is
 * the difference between a tool someone can trust and one that quietly makes
 * them think their body is wrong.
 */
export function predictionCaveat(o: CycleObservation): string | null {
  if (o.predictability === 'limited') {
    return 'Your cycles vary a lot, so treat this date as a rough guide rather than a forecast.';
  }
  if (o.predictability === 'unknown') {
    return 'Based on what you entered at setup. It sharpens once you have logged a few periods.';
  }
  return null;
}

// ───────────────────────────────────────────────────────────────────────────
// What changes for a PCOS/PCOD user
// ───────────────────────────────────────────────────────────────────────────

export interface PcosSignal {
  id: string;
  label: string;
  /** Why this one is worth tracking, in the user's terms. */
  why: string;
}

/**
 * The extra things worth logging with PCOS/PCOD.
 *
 * Chosen because each is either a Rotterdam-adjacent sign a person can observe
 * themselves, or something a clinician will ask about and most people have not
 * written down. Deliberately **not** weight: it is the single most-tracked and
 * least-useful number in this space for day-to-day purposes, it is the one
 * most likely to do harm to log daily, and nothing in the guideline needs a
 * daily reading of it.
 */
export const PCOS_SIGNALS: PcosSignal[] = [
  {
    id: 'acne',
    label: 'Skin changes',
    why: 'Acne along the jaw and chin is one of the visible signs clinicians ask about.',
  },
  {
    id: 'hairGrowth',
    label: 'Hair growth',
    why: 'Coarse hair on the face, chest or back — clinicians call it hirsutism, and it is one of the Rotterdam criteria.',
  },
  {
    id: 'hairLoss',
    label: 'Hair thinning',
    why: 'Thinning at the crown or temples often moves with the same hormones.',
  },
  {
    id: 'cravings',
    label: 'Sugar cravings',
    why: 'Often tracks with insulin resistance, which sits alongside PCOS for many people.',
  },
  {
    id: 'fatigue',
    label: 'Fatigue',
    why: 'Common, easy to dismiss, and useful evidence when it has a pattern.',
  },
  {
    id: 'mood',
    label: 'Low mood',
    why: 'Anxiety and low mood are more common with PCOS and are worth naming rather than absorbing.',
  },
];

/**
 * What a person should be able to hand to a doctor.
 *
 * The guideline path to a diagnosis starts with cycle history, and cycle
 * history is the one thing this app has that a fifteen-minute appointment does
 * not. This is the feature: not a verdict, a record.
 */
export function doctorSummary(
  cycleLengths: number[],
  o: CycleObservation
): string[] {
  const lines: string[] = [];
  if (cycleLengths.length) {
    lines.push(`${cycleLengths.length} cycles logged, ${Math.min(...cycleLengths)}–${Math.max(...cycleLengths)} days.`);
    const avg = Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length);
    lines.push(`Average ${avg} days.`);
  } else {
    lines.push('No complete cycles logged yet.');
  }
  lines.push(o.observation);
  if (o.irregular) {
    lines.push(
      `Guideline definition of irregular in adults: shorter than ${IRREGULAR_SHORT} days, longer than ${IRREGULAR_LONG} days, or fewer than ${MIN_CYCLES_PER_YEAR} cycles a year.`
    );
  }
  return lines;
}
