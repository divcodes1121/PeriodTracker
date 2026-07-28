import { CareSymptom } from './types';
import { SourceId, Strength } from './evidence';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * EAT / DRINK / CARE FOR — the non-movement suggestions.
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * ── The line this file walks ──────────────────────────────────────────────
 *
 * Nutrition is where period apps do their worst work. The genre convention is
 * a confident list — "magnesium reduces cramps", "cut out dairy", "seed
 * cycling" — that sounds authoritative and is mostly unsupported.
 *
 * The actual state of the evidence, from the Cochrane review of dietary
 * supplements for dysmenorrhoea: **"no high quality evidence to support the
 * effectiveness of any dietary supplement"**, and evidence of safety is
 * lacking too. Some individual supplements have low-quality positive signals
 * (magnesium, vitamin B1, omega-3), which is worth something but is not worth
 * a supplement recommendation with a milligram target on it.
 *
 * ── Portions, not prescriptions ───────────────────────────────────────────
 *
 * This file used to carry a blunter rule — *food, never numbers* — and it was
 * over-corrected. "Something iron-rich" is not cautious, it is **unusable**:
 * the reader still has to decide what, and how much, with no idea whether a
 * handful of spinach is a meaningful amount or a rounding error. Vagueness
 * reads as safety and delivers none, because the person acts on it anyway,
 * just with worse information.
 *
 * So the rule is now a distinction rather than a ban:
 *
 * • **A portion is a fact.** "150g cooked lentils (about 6 tbsp) · ~5mg iron"
 *   is food-composition data and standard dietetic phrasing. Naming it is the
 *   same act as naming the food, done properly. This is the `amount` field.
 * • **A supplement dose is a clinical call**, and an app that knows nothing
 *   about your medicines, kidneys or pregnancy status cannot make it. Nothing
 *   here says "take 300mg of magnesium".
 *
 * Where a trial dose exists it appears in `why` as *what the study used*,
 * attributed and hedged — that is a fact about the evidence, not an
 * instruction. And figures are typical values: foods vary by variety, brand
 * and cooking, so everything is approximate and says so.
 *
 * `painkillers` is the one entry carrying real drug doses. Those are the
 * standard adult over-the-counter limits printed on every UK packet, they
 * defer explicitly to that packet and to a pharmacist, and leaving them out
 * would not stop anyone taking ibuprofen — it would only mean they did it
 * without the ceiling in front of them.
 *
 * ── `strength` is honest and visible ──────────────────────────────────────
 *
 * Most of this file is `limited`, and the UI renders that as "Evidence is
 * limited" rather than hiding it. A suggestion that is pleasant, harmless and
 * weakly supported is fine to make — as long as you say which of those three
 * it is. **A precise portion is not a claim that it works.** Iron is
 * well-supported and says so; magnesium is precise about the food and honest
 * that the effect is unproven. Those are separate axes and the UI shows both.
 *
 * ── Everyday English foods, everyday measures ─────────────────────────────
 *
 * Portions are named in things a supermarket sells and measured the way a
 * kitchen actually measures: **grams, tablespoons, slices, a handful, a
 * portion**. A suggestion phrased around an ingredient someone has to go and
 * find is a suggestion they will not act on, however well evidenced it is.
 *
 * Vegetarian sources lead every list, and **no entry depends on meat**. That
 * is not a dietary position, it is coverage: every figure below is reachable
 * without it, so a vegetarian reader never sees a card whose headline is
 * useless to them. Where fish or chicken appears it is an alternative, listed
 * after.
 *
 * Iron targets follow the **NHS** figure of 14.8mg a day for adult women.
 * Worth knowing why that number and not a higher one: an RDA is computed
 * against an assumed diet, and bodies absorb far less iron from plants than
 * from meat. Guidance written for a mostly-plant diet runs closer to double
 * this. The figure here matches the mixed diet these portions describe — but
 * if someone eats little or no meat, the **vitamin C pairing below stops being
 * garnish and starts doing real work**, which is exactly why it is the second
 * entry rather than a footnote.
 *
 * ── Never restriction ─────────────────────────────────────────────────────
 *
 * Nothing in this file tells anyone to cut something out. Bloomly is used by
 * people at every relationship with food, on days they feel bad about their
 * bodies, and "avoid sugar" is not worth the risk of being the sentence that
 * lands badly. Where a guideline mentions reducing caffeine, it is phrased as
 * an option and framed around how it might feel — never as a rule. For the
 * same reason `eatWhatYouWant` deliberately carries **no** `amount`: putting a
 * gram weight on "eat what appeals" would turn the one permissive entry in the
 * file into another thing to measure yourself against.
 */

export interface CareItem {
  id: string;
  title: string;
  /**
   * How much, concretely — a weighed or countable portion and what it
   * delivers. Optional: a few entries are worse for having a number on them.
   */
  amount?: string;
  /** The "why". Shown alongside, never hidden behind a tap. */
  why: string;
  strength: Strength;
  sources: SourceId[];
  /** Symptoms this is offered for. Empty means "always eligible". */
  forSymptoms?: CareSymptom[];
  icon?: string;
  hue?: string;
}

// ───────────────────────────────────────────────────────────────────────────
// Eat
// ───────────────────────────────────────────────────────────────────────────

export const FOODS: CareItem[] = [
  {
    id: 'iron',
    title: 'Something iron-rich',
    amount:
      '2 tbsp pumpkin seeds (~4mg) · a bowl of fortified breakfast cereal (~5mg) · 150g cooked lentils, about 6 tbsp (~5mg) · 3 tbsp cooked spinach (~1.5mg) · 100g tofu (~1.5mg) · 2 dried figs (~1mg). Or a 100g portion of sardines or chicken',
    why: 'Heavy periods are one of the most common causes of low iron, and the NHS puts the daily requirement for adult women at 14.8mg. Fortified cereal and pumpkin seeds do more of the work than most people expect — a single bowl can cover a third of the day. Pair any of these with the vitamin C below and your body takes up considerably more of it.',
    strength: 'good',
    sources: ['nhsIronAnaemia', 'nhsHeavyPeriods'],
    forSymptoms: ['fatigue'],
    icon: 'leaf',
    hue: 'sage',
  },
  {
    id: 'vitaminC',
    title: 'Vitamin C alongside it',
    amount: 'Half a red pepper (~90mg) · one orange (~70mg) · a handful of strawberries (~60mg) · 80g broccoli (~35mg) · a squeeze of lemon over the meal (~10mg)',
    why: 'Vitamin C sharply increases how much iron your body takes from plant sources — around 50mg alongside the meal can roughly double absorption. This is about *timing* rather than quantity: the same orange an hour later does much less. A glass of orange juice with fortified cereal is the easiest version of this there is.',
    strength: 'good',
    sources: ['nhsIronAnaemia'],
    forSymptoms: ['fatigue'],
    icon: 'sun',
    hue: 'gold',
  },
  {
    id: 'magnesium',
    title: 'Magnesium-rich foods',
    amount: '30g pumpkin seeds (~150mg) · 30g almonds (~80mg) · 100g cooked spinach (~80mg) · 25g of 70% dark chocolate (~55mg) · 2 slices wholemeal bread (~50mg)',
    why: 'Adults need roughly 270–300mg of magnesium a day, and the foods above are the densest everyday sources. Reviews have found low-quality evidence that magnesium may help period pain, but no reliable effective dose — so these are portions of food worth eating anyway rather than a treatment with a target to hit.',
    strength: 'limited',
    sources: ['cochraneSupplements'],
    forSymptoms: ['cramps', 'backPain'],
    icon: 'sparkles',
    hue: 'lavender',
  },
  {
    id: 'omega3',
    title: 'Seeds, nuts or fish',
    amount: '1 tbsp ground flaxseed (~2.4g ALA) · 1 tbsp chia seeds (~2.5g) · 6–8 walnuts (~2.5g) · or a 140g portion of salmon, mackerel or sardines once or twice a week',
    why: 'Flaxseed and walnuts do this job perfectly well without fish — grind the flaxseed, or the whole seed passes straight through. Several small reviews suggest omega-3 may reduce period pain, though the evidence is not strong enough for a firm recommendation.',
    strength: 'limited',
    sources: ['cochraneSupplements'],
    forSymptoms: ['cramps'],
    icon: 'water',
    hue: 'sky',
  },
  {
    id: 'complexCarbs',
    title: 'Slower carbohydrates',
    amount: '40g porridge oats · 2 slices wholemeal or granary bread · a medium baked potato · 150g brown rice or wholewheat pasta',
    why: 'Steadier energy across the afternoon than white bread or something quick, which tends to help when you are already tired. Porridge in particular holds most people through to lunch.',
    strength: 'moderate',
    sources: ['nhsIronAnaemia'],
    forSymptoms: ['fatigue', 'cravings'],
    icon: 'flame',
    hue: 'peach',
  },
  {
    id: 'protein',
    title: 'Protein with each meal',
    amount: 'Aim for 20–30g a meal: 150g Greek yoghurt (~15g) · 2 eggs (~13g) · 100g cottage cheese (~11g) · 150g lentils or chickpeas (~9g) · 100g tofu (~12g) · or 100g chicken (~27g)',
    why: 'One source alone rarely gets there — pairing beans or lentils with yoghurt, eggs or cheese across the day is what closes the gap. Protein helps meals hold you for longer, which makes the afternoon dip less sharp.',
    strength: 'moderate',
    sources: ['nhsIronAnaemia'],
    forSymptoms: ['fatigue', 'cravings'],
    icon: 'heart',
    hue: 'rose',
  },
  {
    id: 'warmMeal',
    title: 'Something warm and simple',
    amount: '1 bowl (about 300ml): soup, porridge, a lentil stew, or 2 scrambled eggs on toast',
    why: 'Easy to eat when your appetite is odd, and warm food is comforting in a way that is hard to argue with. Soup and porridge in particular sit well when nothing else does.',
    strength: 'limited',
    sources: ['clevelandDysmenorrhea'],
    forSymptoms: ['nausea', 'digestive', 'cramps'],
    icon: 'flame',
    hue: 'coral',
  },
  {
    id: 'smallMeals',
    title: 'Smaller plates, more often',
    amount: 'Something every 3–4 hours, about half your usual plate',
    why: 'When you are bloated or queasy, several small things across the day usually sit better than one large meal.',
    strength: 'limited',
    sources: ['clevelandDysmenorrhea'],
    forSymptoms: ['bloating', 'nausea', 'digestive'],
    icon: 'clock',
    hue: 'lilac',
  },
  {
    id: 'potassium',
    title: 'Potassium-rich snacks',
    amount: 'A medium baked potato (~900mg) · a banana (~400mg) · a glass of orange juice (~400mg) · 4–5 dried apricots (~350mg). Adults need ~3,500mg a day',
    why: 'Often suggested for bloating, though the evidence for it specifically is thin. These are pleasant, ordinary snacks either way.',
    strength: 'limited',
    sources: ['clevelandDysmenorrhea'],
    forSymptoms: ['bloating'],
    icon: 'leaf',
    hue: 'sage',
  },
  {
    id: 'ginger',
    title: 'Ginger, in food or tea',
    amount: '1–2 tsp freshly grated (about 3–6g) stirred into a meal, or 2–3 cups of ginger tea across the day',
    why: 'Long used for nausea and reasonably well tolerated. The trials that found an effect on period pain used 750–2000mg of dried ginger powder daily over the first three or four days — worth knowing, though the evidence is low quality, which is why this is framed as food rather than a dose to match.',
    strength: 'limited',
    sources: ['cochraneSupplements'],
    forSymptoms: ['nausea', 'cramps'],
    icon: 'flame',
    hue: 'gold',
  },
  {
    // Deliberately no `amount` — see the note at the top of the file.
    id: 'eatWhatYouWant',
    title: 'Eat what actually appeals',
    why: 'Cravings during a period are extremely common and not a failure of anything. Eating something you want is better than eating nothing because it was not on a list. No portion on this one on purpose.',
    strength: 'moderate',
    sources: ['clevelandDysmenorrhea'],
    forSymptoms: ['cravings'],
    icon: 'heart',
    hue: 'blossom',
  },
];

// ───────────────────────────────────────────────────────────────────────────
// Drink
// ───────────────────────────────────────────────────────────────────────────

export const DRINKS: CareItem[] = [
  {
    id: 'water',
    title: 'Water, steadily',
    amount: '6–8 glasses (about 1.5–2 litres) across the day — tea, coffee and milk all count',
    why: 'Nothing dramatic — just easier than catching up later. Keeping a glass within reach does most of the work.',
    strength: 'moderate',
    sources: ['clevelandDysmenorrhea'],
    icon: 'water',
    hue: 'sky',
  },
  {
    id: 'warmWater',
    title: 'Warm water, or hot water with lemon',
    amount: 'A glass (250ml), comfortably hot rather than scalding',
    why: 'Warm drinks are settling, and the warmth itself is part of why. If you like it, it counts.',
    strength: 'limited',
    sources: ['heatMetaAnalysis'],
    forSymptoms: ['cramps', 'nausea'],
    icon: 'flame',
    hue: 'gold',
  },
  {
    id: 'gingerTea',
    title: 'Ginger tea',
    amount: '3–5 fresh slices (~5g) steeped 5–10 minutes. Up to 2–3 cups a day',
    why: 'Warm, and ginger has a long history of use for nausea. Made without milk it also sits lighter when your stomach is unsettled.',
    strength: 'limited',
    sources: ['cochraneSupplements'],
    forSymptoms: ['nausea', 'cramps'],
    icon: 'flame',
    hue: 'peach',
  },
  {
    id: 'peppermintTea',
    title: 'Peppermint or fennel tea',
    amount: '1 teabag, or 1 tsp fennel seeds, steeped in a mug of hot water for 5–10 minutes, after meals',
    why: 'A long-standing answer to a full, bloated, uncomfortable stomach, and caffeine-free so it still works late in the evening.',
    strength: 'limited',
    sources: ['cochraneSupplements'],
    forSymptoms: ['bloating', 'digestive', 'nausea'],
    icon: 'leaf',
    hue: 'sage',
  },
  {
    id: 'chamomile',
    title: 'Chamomile before bed',
    amount: 'A mug (250ml), 30–45 minutes before you want to sleep',
    why: 'Warm, caffeine-free, and a small ritual before sleep is often worth more than the drink itself. Warm milk does the same job if you prefer it.',
    strength: 'limited',
    sources: ['cochraneSupplements'],
    forSymptoms: ['fatigue'],
    icon: 'moon',
    hue: 'lavender',
  },
  {
    id: 'caffeineOption',
    title: 'Maybe one cup fewer',
    amount: 'Adults are generally advised to stay under ~400mg of caffeine a day — roughly 4 mugs of instant coffee, or 8 cups of tea',
    why: 'Cleveland Clinic mentions cutting back on caffeine for cramps. Worth a try if you are well over that — and completely fine to ignore if a cup of tea is what is holding today together.',
    strength: 'limited',
    sources: ['clevelandDysmenorrhea'],
    forSymptoms: ['cramps'],
    icon: 'clock',
    hue: 'coral',
  },
  {
    id: 'ironTiming',
    title: 'Tea between meals, not with them',
    amount: 'Leave 1 hour either side of an iron-rich meal',
    why: 'Tannins in tea and coffee sharply reduce how much iron you absorb, and a cup with or straight after a meal is common enough that this is probably the single highest-value change on the list. The iron is already on the plate — this is about letting your body keep it.',
    strength: 'good',
    sources: ['nhsIronAnaemia'],
    forSymptoms: ['fatigue'],
    icon: 'clock',
    hue: 'sage',
  },
];

// ───────────────────────────────────────────────────────────────────────────
// Care for yourself
// ───────────────────────────────────────────────────────────────────────────

export const SELF_CARE: CareItem[] = [
  {
    id: 'heat',
    title: 'Heat on your lower belly or back',
    amount: 'About 40°C for 20–30 minutes, as often as you like through the day',
    why: 'A heating pad, hot water bottle or warm bath — around 40°C for 20–30 minutes is what the trials used. This is one of the best-supported things on the list: a recent review found heat comparable to over-the-counter painkillers for period pain, with fewer side effects. Put something between the heat and bare skin.',
    strength: 'good',
    sources: ['heatMetaAnalysis', 'acogDysmenorrhea', 'nhsPeriodPain', 'clevelandDysmenorrhea'],
    forSymptoms: ['cramps', 'backPain'],
    icon: 'flame',
    hue: 'coral',
  },
  {
    id: 'warmBath',
    title: 'A warm bath or shower',
    amount: '15–20 minutes, comfortably warm',
    why: 'Named by both ACOG and the NHS among the things that help period pain. Heat plus twenty minutes where nobody can ask you anything.',
    strength: 'good',
    sources: ['acogDysmenorrhea', 'nhsPeriodPain'],
    forSymptoms: ['cramps', 'backPain', 'fatigue'],
    icon: 'water',
    hue: 'sky',
  },
  {
    id: 'massage',
    title: 'Massage your lower belly or back',
    amount: '5–10 minutes of slow circles, light to medium pressure',
    why: 'The NHS and Cleveland Clinic both list this. A warm hand, no technique required.',
    strength: 'moderate',
    sources: ['nhsPeriodPain', 'clevelandDysmenorrhea'],
    forSymptoms: ['cramps', 'backPain'],
    icon: 'hand',
    hue: 'blossom',
  },
  {
    id: 'earlyNight',
    title: 'An earlier night than usual',
    amount: '30–60 minutes earlier. Most adults need 7–9 hours',
    why: 'Cleveland Clinic specifically suggests extra rest during your period. Half an hour earlier is a real difference.',
    strength: 'moderate',
    sources: ['clevelandDysmenorrhea'],
    forSymptoms: ['fatigue'],
    icon: 'moon',
    hue: 'lavender',
  },
  {
    id: 'meditation',
    title: 'A few quiet minutes',
    amount: '5–10 minutes',
    why: 'ACOG lists meditation and yoga among the things that help people cope with period pain. It does not have to be formal — sitting still counts.',
    strength: 'moderate',
    sources: ['acogDysmenorrhea'],
    icon: 'breathe',
    hue: 'lilac',
  },
  {
    id: 'journal',
    title: 'Write down what today was like',
    amount: 'Two lines. Flow, pain out of 10, and one thing you noticed',
    why: 'Over a few cycles it turns "I always feel awful" into something with a shape you can show a doctor.',
    strength: 'limited',
    sources: ['clevelandDysmenorrhea'],
    icon: 'book',
    hue: 'peach',
  },
  {
    id: 'outside',
    title: 'Ten minutes outside',
    amount: '10–15 minutes of daylight, ideally before noon',
    why: 'Daylight and a change of scene, without it needing to be exercise.',
    strength: 'moderate',
    sources: ['acogDysmenorrhea'],
    icon: 'sun',
    hue: 'gold',
  },
  {
    // No amount: "listen to something calm for 22 minutes" is a parody of this
    // whole feature. Some things are the right shape already.
    id: 'music',
    title: 'Something calm to listen to',
    why: 'A small, easy way to change how a bad afternoon feels. No effort required from you.',
    strength: 'limited',
    sources: ['clevelandDysmenorrhea'],
    icon: 'sound',
    hue: 'lavender',
  },
  {
    id: 'sayNo',
    title: 'Take one thing off today',
    amount: 'One thing — the least important on the list',
    why: 'Move it to tomorrow. That is a legitimate use of a bad day, not a failure of one.',
    strength: 'limited',
    sources: ['clevelandDysmenorrhea'],
    icon: 'check',
    hue: 'rose',
  },
  {
    id: 'painkillers',
    title: 'Painkillers are a reasonable option',
    amount: 'Ibuprofen 200–400mg every 4–6 hours with food, max 1,200mg in 24 hours · or paracetamol 500mg–1g every 4–6 hours, max 4g in 24 hours',
    why: 'Over-the-counter anti-inflammatories like ibuprofen are effective for period pain for most people, and they work better started early than once the pain is established. Those are the usual adult over-the-counter limits — the packet for your specific product always wins. Check with a pharmacist first if you have asthma, stomach or kidney problems, are pregnant, or take other medicines.',
    strength: 'good',
    sources: ['acogDysmenorrhea', 'nhsPeriodPain'],
    forSymptoms: ['cramps', 'backPain', 'headache'],
    icon: 'info',
    hue: 'sky',
  },
];
