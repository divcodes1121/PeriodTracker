import { buildCarePlan } from './engine';
import { DRINKS, FOODS, SELF_CARE } from './nutrition';
import { SOURCES } from './evidence';
import {
  CareMood,
  CareSymptom,
  CheckIn,
  EnergyLevel,
  FlowLevel,
  PainLevel,
  SleepQuality,
} from './types';

const PAINS: PainLevel[] = ['none', 'mild', 'moderate', 'severe'];
const ENERGIES: EnergyLevel[] = ['veryHigh', 'high', 'normal', 'low', 'veryLow'];
const FLOWS: FlowLevel[] = ['spotting', 'light', 'medium', 'heavy', 'veryHeavy'];
const SLEEPS: SleepQuality[] = ['excellent', 'good', 'okay', 'poor', 'veryPoor'];

const checkIn = (over: Partial<CheckIn> = {}): CheckIn => ({
  id: 'c1',
  userId: 'u1',
  date: new Date('2026-07-23T09:00:00Z'),
  pain: 'mild',
  moods: [],
  symptoms: [],
  energy: 'normal',
  flow: 'medium',
  sleep: 'good',
  notes: '',
  createdAt: new Date('2026-07-23T09:00:00Z'),
  ...over,
});

const RANK = { restful: 0, gentle: 1, moderate: 2 } as const;

// ═══════════════════════════════════════════════════════════════════════════
// The rule that matters most
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// Safety integration
// ═══════════════════════════════════════════════════════════════════════════

describe('safety outranks wellness', () => {
  it('suppresses the ENTIRE plan at emergency — not just reorders it', () => {
    // Offering a hip stretch beside a possible emergency competes for attention
    // with the only thing that matters.
    const plan = buildCarePlan(
      checkIn({ safety: { fever: true, usingInternalProduct: true } })
    );
    expect(plan.safety.urgency).toBe('emergency');
    expect(plan.sections).toHaveLength(0);
    expect(plan.encouragement).toBe('');
    expect(plan.focus).toBe('');
  });

  it('still shows the plan at urgent, with the notice above it', () => {
    const plan = buildCarePlan(checkIn({ safety: { largeClots: true } }));
    expect(plan.safety.urgency).toBe('urgent');
    expect(plan.sections.length).toBeGreaterThan(0);
    expect(plan.safety.headline).toMatch(/contact a doctor today/i);
  });

  it('still shows the plan at routine', () => {
    const plan = buildCarePlan(checkIn({ pain: 'severe' }));
    expect(plan.safety.urgency).toBe('routine');
    expect(plan.sections.length).toBeGreaterThan(0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Plan shape and voice
// ═══════════════════════════════════════════════════════════════════════════

describe('the plan', () => {
  it('is deterministic — the same check-in always yields the same plan', () => {
    // A plan that changes when you reopen it is one you cannot trust, or
    // discuss with a doctor.
    const c = checkIn({ pain: 'moderate', symptoms: ['cramps', 'fatigue'], moods: ['low'] });
    expect(buildCarePlan(c)).toEqual(buildCarePlan(c));
  });

  it('fills every section for every plausible day', () => {
    for (const pain of PAINS) {
      for (const symptoms of [[], ['cramps'], ['fatigue', 'bloating'], ['none']] as CareSymptom[][]) {
        const plan = buildCarePlan(checkIn({ pain, symptoms }));
        expect(plan.sections).toHaveLength(3);
        for (const s of plan.sections) {
          expect(s.items.length).toBeGreaterThan(0);
          expect(s.lead.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('keeps every section short enough to read', () => {
    // A wellness plan with eighteen suggestions is a to-do list, and a to-do
    // list is the opposite of care.
    const plan = buildCarePlan(
      checkIn({ symptoms: ['cramps', 'backPain', 'fatigue', 'bloating', 'nausea', 'headache'] })
    );
    for (const s of plan.sections) expect(s.items.length).toBeLessThanOrEqual(4);
  });

  it('gives every suggestion a reason', () => {
    // A suggestion without a why is an instruction.
    const plan = buildCarePlan(checkIn({ symptoms: ['cramps', 'fatigue'] }));
    for (const s of plan.sections) {
      for (const item of s.items) {
        expect(item.why.length).toBeGreaterThan(20);
        expect(item.sources.length).toBeGreaterThan(0);
      }
    }
  });

  it('always says one thing to do, and one warm thing', () => {
    for (const pain of PAINS) {
      const plan = buildCarePlan(checkIn({ pain }));
      expect(plan.focus.length).toBeGreaterThan(0);
      expect(plan.encouragement.length).toBeGreaterThan(0);
    }
  });

  it('never uses toxic-positivity or guilt language', () => {
    // Two failure modes, both worse than saying nothing: talking over someone
    // in pain, and implying they have underperformed.
    const banned =
      /\b(amazing|magical|blessing|superpower|beautiful thing|embrace the|should be|need to|you must|no excuses|push through|beast mode|glow)\b/i;
    for (const pain of PAINS) {
      for (const energy of ENERGIES) {
        for (const moods of [[], ['low'], ['anxious'], ['irritable'], ['overwhelmed'], ['happy']] as CareMood[][]) {
          for (const sleep of SLEEPS) {
            const plan = buildCarePlan(checkIn({ pain, energy, moods, sleep }));
            expect(plan.encouragement).not.toMatch(banned);
            expect(plan.focus).not.toMatch(banned);
          }
        }
      }
    }
  });

  it('leads with heat when pain is severe', () => {
    // Heat is the best-supported non-drug option in the whole feature, so it
    // should be the headline on the day it matters most.
    expect(buildCarePlan(checkIn({ pain: 'severe' })).focus).toMatch(/heat/i);
  });

  it('leads with iron when the flow is heavy and energy is gone', () => {
    const plan = buildCarePlan(
      checkIn({ flow: 'heavy', symptoms: ['fatigue'], energy: 'low' })
    );
    expect(plan.focus).toMatch(/iron/i);
    const eat = plan.sections.find((s) => s.id === 'eat')!;
    expect(eat.items.map((i) => i.id)).toContain('iron');
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// Content integrity — the library itself
// ═══════════════════════════════════════════════════════════════════════════

describe('the nutrition and self-care data', () => {
  const all = [...FOODS, ...DRINKS, ...SELF_CARE];

  it('cites a real source for every item', () => {
    for (const i of all) {
      expect(i.sources.length).toBeGreaterThan(0);
      for (const id of i.sources) expect(SOURCES[id]).toBeDefined();
    }
  });

  it('explains why for every item', () => {
    for (const i of all) expect(i.why.length).toBeGreaterThan(30);
  });

  it('never tells anyone to take a supplement', () => {
    // The Cochrane review found no high-quality evidence for any dietary
    // supplement in dysmenorrhoea, so Bloomly never sends anyone to the
    // supplement aisle. Note what this does NOT forbid: a *portion* of food
    // and the nutrient it carries. That is composition data, and stating it
    // is what makes the suggestion usable — see the note in `nutrition.ts`.
    const supplement =
      /\btake (a |any )?(supplement|tablet|capsule|pill)\b|\bsupplement daily\b|\bsuppl?ements? (are|will|can) (help|reduce|treat)\b/i;
    for (const i of all) {
      expect(`${i.title} ${i.amount ?? ''} ${i.why}`).not.toMatch(supplement);
    }
  });

  it('gives a concrete amount for anything consumable', () => {
    // Vagueness is not caution. "Something iron-rich" leaves the reader to
    // guess both the food and the quantity, and they will act on it anyway —
    // just with worse information. Everything eaten or drunk carries a
    // weighed or countable portion.
    const exempt = new Set(['eatWhatYouWant']);
    for (const i of [...FOODS, ...DRINKS]) {
      if (exempt.has(i.id)) {
        expect(i.amount).toBeUndefined();
        continue;
      }
      expect(i.amount).toBeDefined();
      expect(i.amount!.length).toBeGreaterThan(8);
      // A portion has a number in it. "A sensible amount" does not count.
      expect(i.amount!).toMatch(/\d/);
    }
  });

  it('keeps drug doses to the one entry that is about drugs, with its caveats', () => {
    // Milligram figures for medicines are standard packet information and
    // useful, but they belong in exactly one place and must never appear
    // without the deferral to a pharmacist and the 24-hour ceiling.
    const drug = /\b(ibuprofen|paracetamol|acetaminophen|naproxen|aspirin)\b/i;
    for (const i of all) {
      if (i.id === 'painkillers') continue;
      expect(`${i.title} ${i.amount ?? ''} ${i.why}`).not.toMatch(drug);
    }
    const pain = SELF_CARE.find((i) => i.id === 'painkillers')!;
    expect(pain.amount).toMatch(/24 hours/);
    expect(pain.why).toMatch(/pharmacist/i);
    expect(pain.why).toMatch(/packet/i);
  });

  it('leads with vegetarian options wherever meat or fish is mentioned', () => {
    // Not "meat is allowed" — meat must never be the *headline*, because the
    // first item in a list is the one people read. If chicken or fish appears,
    // something vegetarian has to come before it in the same string, so a
    // vegetarian reader never meets a card whose opening is useless to them.
    const meat = /\b(chicken|fish|sardines?|salmon|mackerel|turkey)\b/i;
    const veg =
      /\b(lentils?|chickpeas?|beans?|tofu|spinach|seeds?|nuts?|almonds?|walnuts?|oats?|yoghurt|cheese|eggs?|cereal|figs?|apricots?|broccoli)\b/i;
    for (const i of all) {
      const text = `${i.amount ?? ''} ${i.why}`;
      const m = text.search(meat);
      if (m === -1) continue;
      const v = text.search(veg);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(m);
    }
  });

  it('measures in units a kitchen actually has', () => {
    // A weight in grams alone is not wrong, but most people do not own scales
    // and will not fetch them. "2 tbsp", "a slice", "a handful" are the units
    // someone can act on standing at the counter.
    const usable = [...FOODS, ...DRINKS].filter((i) =>
      /\b(tbsp|tsp|slices?|glass|cup|bowl|handful|portion|medium|a banana)\b/i.test(i.amount ?? '')
    );
    expect(usable.length).toBeGreaterThan(8);
  });

  it('never tells anyone to cut a food out', () => {
    // Used by people at every relationship with food, on days they feel bad
    // about their bodies. "Avoid sugar" is not worth the risk.
    const restrictive = /\b(avoid|cut out|cut down on|eliminate|stop eating|don'?t eat|banned|forbidden)\b/i;
    for (const i of [...FOODS, ...DRINKS]) {
      expect(`${i.title} ${i.why}`).not.toMatch(restrictive);
    }
  });

  it('marks the well-supported items as such and the rest honestly', () => {
    const heat = SELF_CARE.find((i) => i.id === 'heat')!;
    expect(heat.strength).toBe('good');
    const magnesium = FOODS.find((i) => i.id === 'magnesium')!;
    expect(magnesium.strength).toBe('limited');
  });

  it('has unique ids within each list', () => {
    for (const list of [FOODS, DRINKS, SELF_CARE]) {
      const ids = list.map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});
