/**
 * ═══════════════════════════════════════════════════════════════════════════
 * THE RATING PROMPT
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * When to ask someone to rate the app, and — mostly — when not to.
 *
 * ── Why this has rules at all ─────────────────────────────────────────────
 *
 * A rating prompt is an interruption the user did not ask for, in an app about
 * a body that is sometimes painful. Almost every one of these ships as "show
 * on the third launch", which lands on people mid-task, mid-cramp, or thirty
 * seconds after they opened the app for the first time. The result is a
 * one-star review earned entirely by timing.
 *
 * So the gate is: **only after something went well, only once they have stayed
 * a while, and never twice.**
 *
 * ── The specific rules ────────────────────────────────────────────────────
 *
 *  1. **14 days installed.** Long enough to have had an actual period with the
 *     app rather than a first impression of an empty screen.
 *  2. **At least 5 logs.** Someone who has not used it has nothing to rate,
 *     and asking them produces noise for us and irritation for them.
 *  3. **Not on a period day, and not on a bad day.** Asking for a favour from
 *     someone who just logged severe pain is the single worst moment
 *     available, and it is exactly when engagement-driven timing would fire.
 *  4. **Never twice.** If they dismissed it, that was an answer.
 *  5. **A cooling-off period after a decline** is not offered, deliberately —
 *     "remind me later" is a way of asking again while appearing not to.
 *
 * ── Why the low-score path does not go to the store ───────────────────────
 *
 * `shouldRoute` sends 1-3 to feedback rather than to the store listing. That
 * is *not* review-gating for its own sake: nothing here suppresses a bad
 * review — the store link stays available in Settings regardless. It is that
 * someone unhappy enough to pick two flowers has something specific to say,
 * and a store review is a terrible channel for it: we cannot reply usefully,
 * and they cannot get their problem fixed. Both stores prohibit *preventing*
 * a review, not asking what is wrong first.
 */

export const MIN_DAYS_INSTALLED = 14;
export const MIN_LOGS = 5;

export interface RatingContext {
  /** When the account was created. */
  installedAt: Date;
  /** Total user-entered records of any kind. */
  logCount: number;
  /** True if they have already been asked, whatever they answered. */
  alreadyAsked: boolean;
  /** True on a logged period day — a bad moment to ask for a favour. */
  onPeriodDay: boolean;
  /** True if today's check-in reported severe pain or a low mood. */
  havingHardDay: boolean;
  now?: Date;
}

export function shouldAskForRating(ctx: RatingContext): boolean {
  if (ctx.alreadyAsked) return false;
  if (ctx.onPeriodDay || ctx.havingHardDay) return false;
  if (ctx.logCount < MIN_LOGS) return false;

  const now = ctx.now ?? new Date();
  const days = Math.floor(
    (now.getTime() - ctx.installedAt.getTime()) / (1000 * 60 * 60 * 24)
  );
  return days >= MIN_DAYS_INSTALLED;
}

export type RatingRoute = 'store' | 'feedback';

/**
 * Four flowers and up goes to the store; anything less opens a note to us.
 *
 * The threshold is 4 rather than 3 because a middling score is not an
 * endorsement, and sending a lukewarm rater to a public listing serves nobody.
 */
export function shouldRoute(score: number): RatingRoute {
  return score >= 4 ? 'store' : 'feedback';
}

/**
 * What the sheet says once a score is picked.
 *
 * The low-score copy never apologises reflexively or promises a fix. It asks a
 * question, because the only useful thing to do with a complaint is find out
 * what it is.
 */
export function responseFor(score: number): { title: string; body: string; cta: string } {
  if (score >= 4) {
    return {
      title: 'That means a lot',
      body: 'If you have a moment, a short review helps other people find Mensia. No pressure either way.',
      cta: 'Write a review',
    };
  }
  return {
    title: 'What would make it better?',
    body: 'Tell us what is not working. It comes straight to the people who build this, and it is the fastest way to get it changed.',
    cta: 'Send feedback',
  };
}

/**
 * Copy for each flower, so the scale reads as feeling rather than as maths.
 *
 * Kept to one or two short words: five of these sit in a row across a phone,
 * about 62pt each, and anything longer truncates to an ellipsis — which turns
 * the label into a puzzle at exactly the moment it is meant to remove one.
 */
export const RATING_LABELS = ['Not for me', 'Needs work', 'Fine', 'Good', 'Love it'];
