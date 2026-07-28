import {
  shouldAskForRating,
  shouldRoute,
  responseFor,
  RATING_LABELS,
  MIN_DAYS_INSTALLED,
  MIN_LOGS,
  type RatingContext,
} from './rating';

const NOW = new Date('2026-07-29T12:00:00.000Z');
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 864e5);

const ready: RatingContext = {
  installedAt: daysAgo(30),
  logCount: 12,
  alreadyAsked: false,
  onPeriodDay: false,
  havingHardDay: false,
  now: NOW,
};

describe('shouldAskForRating', () => {
  it('asks a settled, active user on an ordinary day', () => {
    expect(shouldAskForRating(ready)).toBe(true);
  });

  it('never asks twice — a dismissal was an answer', () => {
    expect(shouldAskForRating({ ...ready, alreadyAsked: true })).toBe(false);
  });

  /**
   * The rule that matters most. Asking for a favour from someone who just
   * logged severe pain is the worst moment available, and it is precisely
   * when engagement-driven timing would fire.
   */
  it('does not ask on a period day', () => {
    expect(shouldAskForRating({ ...ready, onPeriodDay: true })).toBe(false);
  });

  it('does not ask on a hard day', () => {
    expect(shouldAskForRating({ ...ready, havingHardDay: true })).toBe(false);
  });

  it('waits until the app has been used, not just installed', () => {
    expect(shouldAskForRating({ ...ready, logCount: MIN_LOGS - 1 })).toBe(false);
  });

  it('waits long enough for a real cycle to have passed', () => {
    expect(
      shouldAskForRating({ ...ready, installedAt: daysAgo(MIN_DAYS_INSTALLED - 1) })
    ).toBe(false);
    expect(
      shouldAskForRating({ ...ready, installedAt: daysAgo(MIN_DAYS_INSTALLED) })
    ).toBe(true);
  });

  it('never fires on a brand-new install', () => {
    expect(
      shouldAskForRating({ ...ready, installedAt: NOW, logCount: 0 })
    ).toBe(false);
  });
});

describe('shouldRoute', () => {
  it('sends happy raters to the store', () => {
    expect(shouldRoute(4)).toBe('store');
    expect(shouldRoute(5)).toBe('store');
  });

  /**
   * Not review-gating: the store link stays in Settings regardless. Someone
   * unhappy enough to pick two flowers has something specific to say, and a
   * public listing is a channel where we cannot reply and they cannot get it
   * fixed.
   */
  it('sends everyone else somewhere they can actually be answered', () => {
    expect(shouldRoute(1)).toBe('feedback');
    expect(shouldRoute(3)).toBe('feedback');
  });
});

describe('responseFor', () => {
  it('asks what is wrong rather than apologising reflexively', () => {
    const low = responseFor(2);
    expect(low.title).toContain('better');
    expect(low.body.toLowerCase()).not.toContain('sorry');
  });

  it('does not pressure a happy rater', () => {
    expect(responseFor(5).body.toLowerCase()).toContain('no pressure');
  });
});

describe('RATING_LABELS', () => {
  it('labels every flower, so the scale reads as feeling not maths', () => {
    expect(RATING_LABELS).toHaveLength(5);
    for (const l of RATING_LABELS) expect(l.length).toBeGreaterThan(0);
  });
});
