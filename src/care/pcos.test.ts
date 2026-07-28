import {
  cycleRangeFor,
  describeCycles,
  doctorSummary,
  isPcosAware,
  predictionCaveat,
  PCOS_SIGNALS,
  TYPICAL_RANGE,
  WIDE_RANGE,
  IRREGULAR_SHORT,
  IRREGULAR_LONG,
} from './pcos';

describe('cycleRangeFor', () => {
  /**
   * The bug this feature exists to fix. 21-35 is the clinical definition of a
   * *regular* cycle, so validating everyone against it excluded exactly the
   * users PCOS support is for — a 48-day cycle could not be entered honestly.
   */
  it('widens the allowed cycle length for someone with PCOS', () => {
    expect(cycleRangeFor('yes').max).toBeGreaterThan(TYPICAL_RANGE.max);
    expect(cycleRangeFor('yes')).toEqual(WIDE_RANGE);
  });

  it('widens it for "unsure" too, since they are the ones still finding out', () => {
    expect(cycleRangeFor('unsure')).toEqual(WIDE_RANGE);
  });

  it('leaves the typical range alone for everyone else', () => {
    expect(cycleRangeFor('no')).toEqual(TYPICAL_RANGE);
    expect(cycleRangeFor('undisclosed')).toEqual(TYPICAL_RANGE);
    expect(cycleRangeFor(undefined)).toEqual(TYPICAL_RANGE);
  });

  it('accepts a 48-day cycle for a PCOS user', () => {
    const r = cycleRangeFor('yes');
    expect(48).toBeGreaterThanOrEqual(r.min);
    expect(48).toBeLessThanOrEqual(r.max);
  });
});

describe('isPcosAware', () => {
  it('treats unsure as worth adapting for, and undisclosed as not', () => {
    expect(isPcosAware('yes')).toBe(true);
    expect(isPcosAware('unsure')).toBe(true);
    expect(isPcosAware('no')).toBe(false);
    expect(isPcosAware('undisclosed')).toBe(false);
  });
});

describe('describeCycles', () => {
  it('says nothing about a pattern from fewer than three cycles', () => {
    const o = describeCycles([40, 22]);
    expect(o.irregular).toBe(false);
    expect(o.predictability).toBe('unknown');
    expect(o.suggestion).toBeNull();
  });

  it('calls a steady cycle regular and predictable', () => {
    const o = describeCycles([28, 29, 27, 28]);
    expect(o.irregular).toBe(false);
    expect(o.predictability).toBe('good');
    expect(o.suggestion).toBeNull();
  });

  it('flags cycles that sit outside the guideline range', () => {
    const o = describeCycles([44, 52, 38, 47]);
    expect(o.irregular).toBe(true);
    expect(o.predictability).toBe('limited');
    expect(o.suggestion).toContain('doctor');
  });

  /**
   * The spread rule earns its place separately from the range rule: a run of
   * 21, 37, 23, 35 has only one length outside the guideline band, so the
   * out-of-range count alone would call it regular — while an average taken
   * across a 16-day spread predicts nothing anyone should plan around.
   */
  it('flags a wide spread even when most lengths sit inside the range', () => {
    const o = describeCycles([21, 37, 23, 35]);
    expect(o.irregular).toBe(true);
    expect(o.observation).toContain('spread of 16 days');
  });

  it('does not flag a modest spread inside the range', () => {
    expect(describeCycles([22, 34, 24, 35]).irregular).toBe(false);
  });

  /**
   * The hard rule. Two of the three Rotterdam criteria cannot be established
   * by a phone, so any wording that implies a conclusion is out of bounds —
   * this is a gate to a clinician, exactly like safety.ts.
   */
  it('never diagnoses, scores, or claims a likelihood', () => {
    const o = describeCycles([44, 52, 38, 47]);
    const text = `${o.observation} ${o.suggestion ?? ''}`.toLowerCase();
    for (const banned of [
      'you have',
      'you likely have',
      'diagnos',
      'probability',
      'risk score',
      '% chance',
      'positive for',
    ]) {
      expect(text).not.toContain(banned);
    }
  });

  it('offers PCOS as one possibility among several ordinary ones', () => {
    const o = describeCycles([44, 52, 38, 47]);
    expect(o.suggestion!.toLowerCase()).toContain('many ordinary causes');
  });
});

describe('predictionCaveat', () => {
  /**
   * A predicted date carries an implicit claim of accuracy. For an irregular
   * cycle that claim is false, and letting it stand is what makes someone
   * think their body is wrong rather than the forecast.
   */
  it('warns that a prediction is rough when cycles vary', () => {
    expect(predictionCaveat(describeCycles([44, 52, 38, 47]))).toContain('rough guide');
  });

  it('says nothing when the cycle is steady', () => {
    expect(predictionCaveat(describeCycles([28, 29, 27, 28]))).toBeNull();
  });
});

describe('PCOS_SIGNALS', () => {
  it('every signal explains why it is worth logging', () => {
    for (const s of PCOS_SIGNALS) {
      expect(s.why.length).toBeGreaterThan(20);
    }
  });

  /**
   * Deliberately absent. Daily weight is the most-tracked and least-useful
   * number here, and the one most likely to do harm to log every day.
   */
  it('does not ask anyone to weigh themselves', () => {
    const ids = PCOS_SIGNALS.map((s) => s.id);
    expect(ids).not.toContain('weight');
    expect(ids).not.toContain('bmi');
  });
});

describe('doctorSummary', () => {
  it('leads with the cycle record, which is what an appointment lacks', () => {
    const lengths = [44, 52, 38];
    const lines = doctorSummary(lengths, describeCycles(lengths));
    expect(lines[0]).toContain('3 cycles logged');
    expect(lines.join(' ')).toContain(`${IRREGULAR_SHORT}`);
    expect(lines.join(' ')).toContain(`${IRREGULAR_LONG}`);
  });

  it('is honest when there is nothing logged', () => {
    const lines = doctorSummary([], describeCycles([]));
    expect(lines[0]).toContain('No complete cycles');
  });
});
