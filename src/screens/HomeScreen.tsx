import { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet, RefreshControl } from 'react-native';
import Animated, { useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';
import { format, isSameDay } from 'date-fns';
import Text from '../components/Text';
import Screen from '../components/Screen';
import Surface from '../components/Surface';
import Reveal from '../components/Reveal';
import Icon, { IconName } from '../components/Icon';
import IconChip from '../components/IconChip';
import BloomRing from '../components/BloomRing';
import TodaysGarden from '../components/TodaysGarden';
import PhaseMark from '../components/PhaseMark';
import GradientHero from '../components/GradientHero';
import StatTile from '../components/StatTile';
import QuickActions from '../components/QuickActions';
import SectionHeader from '../components/SectionHeader';
import ThemeToggle from '../components/ThemeToggle';
import { LoadingState } from '../components/States';
import { useScrollY } from '../components/ScrollContext';
import { BLOOM, BloomHue, COLORS, CYCLE_PHASES } from '../constants';
import { describeCycles, predictionCaveat } from '../care/pcos';
import { SPACE } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { useAtmosphere } from '../theme/useAtmosphere';
import { greetingFor } from '../theme/atmosphere';
import { useAppStore } from '../store/appStore';
import { countGardenLogs } from '../utils/garden';
import { checkInFor, isPeriodDay, periodDayNumber } from '../care/period';
import {
  getDayOfCycle,
  getCyclePhase,
  getFertilityWindow,
  formatCountdown,
  getPredictedNextPeriod,
  daysUntil,
  deriveCycleContext, buildCycleLengths } from '../utils/cycleCalculations';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * HOME — the signature screen.
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * ── The composition rule ──────────────────────────────────────────────────
 *
 * **Proximity carries grouping.** Related things sit `SPACE.sm` apart and read
 * as one object; unrelated clusters sit `SPACE.h2` apart. This page used to be
 * ten full-width blocks at a uniform `SPACE.lg`, which is *why* it read as
 * disconnected: ten equally-spaced identical cards produce a list with no
 * structure, and no amount of card decoration fixes a spacing problem.
 *
 * ── Four movements, in descending importance ──────────────────────────────
 *
 *   1. **The Bloom Ring.** Floats directly on the live canvas, in no card at
 *      all. That is what makes it read as hero — wrapping it in the same
 *      Surface as everything else was flattening it.
 *   2. **Act.** The log CTA welded to the two numbers it changes, because
 *      logging is what makes those numbers real.
 *   3. **Today.** Insight, reset, quick check-ins. `quiet` variants, so they
 *      recede into the atmosphere rather than competing with the hero.
 *   4. **The garden.** Last, at the bottom, unhurried. It is the reward for
 *      everything above it and it should feel like arriving somewhere rather
 *      than being scored.
 *
 * ── One deliberate omission ───────────────────────────────────────────────
 *
 * There is no streak, no completion percentage and no "you haven't logged in 3
 * days" anywhere on this page. A health app that nags is a health app people
 * delete in the week they most need it. The garden carries the entire
 * returning-user incentive, and it only ever grows.
 */

interface QuickAction {
  label: string;
  icon: IconName;
  hue: BloomHue;
  route: string;
  /**
   * Which collection this tile writes to, if any. Only these two are check-ins
   * — Insights *reads* the data back and records nothing, so it never carries a
   * "done today" mark. Marking a destination as complete would be a lie, and a
   * small one here teaches people not to trust the bigger marks elsewhere.
   */
  logs?: 'mood' | 'symptoms';
}

const QUICK_ACTIONS: QuickAction[] = [
  { label: 'Mood', icon: 'heart', hue: 'blossom', route: 'MoodTracker', logs: 'mood' },
  { label: 'Symptoms', icon: 'petal', hue: 'lavender', route: 'SymptomLogger', logs: 'symptoms' },
  { label: 'Insights', icon: 'sparkles', hue: 'gold', route: 'AIInsights' },
];

/**
 * The hero wrapper.
 *
 * As the page scrolls the ring drifts up at half speed and softens, so the
 * content below feels like it is *rising over* the ring rather than the whole
 * page sliding as one sheet. One animated node, worklet-driven.
 */
function Hero({ children }: { children: React.ReactNode }) {
  const scrollY = useScrollY();

  const style = useAnimatedStyle(() => {
    if (!scrollY) return {};
    return {
      opacity: interpolate(scrollY.value, [0, 280], [1, 0.5], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(scrollY.value, [0, 320], [0, -52], Extrapolation.CLAMP) },
        { scale: interpolate(scrollY.value, [0, 320], [1, 0.93], Extrapolation.CLAMP) },
      ],
    };
  });

  return <Animated.View style={[styles.hero, style]}>{children}</Animated.View>;
}

const HomeScreen = ({ navigation }: any) => {
  const {
    user,
    periodEntries,
    symptomLogs,
    moodEntries,
    resetSessions,
    careCheckIns,
  } = useAppStore();
  const { colors: c } = useTheme();
  const atmos = useAtmosphere();
  const [refreshing, setRefreshing] = useState(false);

  const cycle = useMemo(() => {
    if (!user) return null;
    const { lastPeriodStart, cycleLength, periodLength } = deriveCycleContext(user, periodEntries);
    const dayOfCycle = getDayOfCycle(lastPeriodStart, cycleLength);
    // The predicted date is carried, not just the countdown to it: the hero
    // prints both ("In 26 days" / "Predicted 23 August") and deriving the date
    // a second time at the call site is how the two end up disagreeing.
    const nextPeriod = getPredictedNextPeriod(lastPeriodStart, cycleLength);
    return {
      dayOfCycle,
      cycleLength,
      periodLength,
      nextPeriod,
      phase: getCyclePhase(dayOfCycle, cycleLength, periodLength),
      fertility: getFertilityWindow(lastPeriodStart, cycleLength),
      daysUntilPeriod: daysUntil(nextPeriod),
    };
  }, [user, periodEntries]);

  /**
   * Garden size. Counted by *day*, not by entry — six symptoms on one bad day
   * must not grow six flowers while a quiet day grows none. See
   * `countGardenLogs`.
   */
  const gardenLogs = useMemo(() => {
    const uniqueDays = (dates: Date[]) => {
      const seen: Date[] = [];
      for (const d of dates) {
        if (!seen.some((s) => isSameDay(s, d))) seen.push(d);
      }
      return seen.length;
    };
    return countGardenLogs({
      periodDays: uniqueDays(periodEntries.map((e) => e.startDate)),
      symptomDays: uniqueDays(symptomLogs.map((l) => l.date)),
      moodDays: uniqueDays(moodEntries.map((m) => m.timestamp)),
      resetSessions: resetSessions.length,
    });
  }, [periodEntries, symptomLogs, moodEntries, resetSessions]);

  /**
   * What has already been checked in today.
   *
   * This drives a *state*, never a score. It says "logged" when you have and
   * stays quiet when you haven't — no counter, no streak, no percentage, and
   * nothing that can go down. The distinction matters: a streak punishes the
   * week someone is too unwell to open a period tracker, which is exactly the
   * week the data would have been worth most. See the omission note above.
   */
  const checkedIn = useMemo(() => {
    const today = new Date();
    return {
      mood: moodEntries.some((m) => isSameDay(m.timestamp, today)),
      symptoms: symptomLogs.some((l) => isSameDay(l.date, today)),
    };
  }, [moodEntries, symptomLogs]);

  const checkInCount = Number(checkedIn.mood) + Number(checkedIn.symptoms);

  /**
   * Only shown when it changes what the reader should believe. A steady cycle
   * gets no caveat at all — a note under every prediction is noise, and noise
   * is what makes people stop reading the ones that matter.
   */
  const cycleNote = useMemo(
    () => predictionCaveat(describeCycles(buildCycleLengths(periodEntries))),
    [periodEntries]
  );

  /**
   * Today's Care unlocks only on logged period days. Derived from
   * `periodEntries` rather than from a prediction: a predicted period that has
   * not started is not a period, and unlocking on a guess would put "how heavy
   * is your flow?" in front of someone who is not bleeding.
   */
  const care = useMemo(() => {
    const today = new Date();
    const unlocked = isPeriodDay(today, periodEntries);
    return {
      unlocked,
      day: periodDayNumber(today, periodEntries),
      done: Boolean(checkInFor(today, careCheckIns)),
    };
  }, [periodEntries, careCheckIns]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  }, []);

  if (!user || !cycle) {
    return (
      <Screen scroll={false}>
        <LoadingState label="Opening your garden" />
      </Screen>
    );
  }

  const raw = cycle.phase?.name ?? 'menstrual';
  const phaseName = raw.charAt(0).toUpperCase() + raw.slice(1);
  const season = CYCLE_PHASES[raw as keyof typeof CYCLE_PHASES]?.season ?? '';
  const firstName = user.name.trim().split(/\s+/)[0];

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={COLORS.primaryDeep}
        />
      }
    >
      {/* ── Greeting ───────────────────────────────────────────────────────
          Deliberately quiet. It used to be title1, competing with the phase
          name below it for the same job; the hero owns the headline now. */}
      <Reveal index={0}>
        <View style={styles.greetRow}>
          <View style={{ flex: 1 }}>
            <Text variant="overline" tone="secondary">
              {format(new Date(), 'EEEE, d MMMM')}
            </Text>
            <Text variant="title3" style={{ marginTop: 3 }}>
              {greetingFor(atmos.band)}, {firstName}
            </Text>
          </View>
          <ThemeToggle />
        </View>
      </Reveal>

      {/* ── 1. The Bloom Ring. No card. ──────────────────────────────────── */}
      <Reveal index={1}>
        <Hero>
          <BloomRing
            dayOfCycle={cycle.dayOfCycle}
            cycleLength={cycle.cycleLength}
            periodLength={cycle.periodLength}
            phaseName={phaseName}
            glow={atmos.glow}
            lightAngle={atmos.lightAngle}
            // 306 was 74% of a 414pt screen and pushed the first real number
            // most of a viewport down. The ring is still unambiguously the
            // hero at 272 — it just stops being the *only* thing above the
            // fold, which is what the reference layouts get right.
            size={272}
          >
            <Text variant="overline" tone="secondary">
              Day {cycle.dayOfCycle}
            </Text>
            <Text variant="title2" style={styles.phaseTitle}>
              {phaseName}
            </Text>
            {/* Shape, not a coloured dot — phase identity has to survive
                colour blindness. See PhaseMark. */}
            <PhaseMark phase={raw} size={17} style={{ marginTop: SPACE.xs }} />
          </BloomRing>

          <Text variant="callout" tone="secondary" style={styles.heroCaption}>
            {season}. {cycle.phase?.description}
          </Text>
        </Hero>
      </Reveal>

      {/* ── 2. Act ───────────────────────────────────────────────────────────
          One filled card, then one row of numbers.

          This used to be a "Log period" CTA *plus* a Next-period tile that
          restated the same subject one row lower — the button and the number it
          changes, drawn as two separate objects. `GradientHero` is both: it
          states where you are in the cycle and opening it is how you log. On a
          period day it switches to the day count and the warmer ramp, because
          on that day the fact and the action are the same thing. */}
      <Reveal index={2}>
        <View style={styles.cluster}>
          <GradientHero
            eyebrow={care.unlocked ? 'Period' : 'Next period'}
            title={care.unlocked ? `Day ${care.day}` : formatCountdown(cycle.daysUntilPeriod)}
            subtitle={
              care.unlocked
                ? "Log today's flow"
                : `Predicted ${format(cycle.nextPeriod, 'd MMMM')}`
            }
            ramp={care.unlocked ? 'ember' : 'heroBloom'}
            icon="drop"
            onPress={() => navigation.navigate('PeriodLogger')}
          />

          {/*
            The honesty line under the numbers.
            
            A predicted date carries an implicit claim of accuracy, and for a
            cycle that swings 20 days that claim is false. Left unsaid, the
            person concludes their body is wrong rather than the forecast —
            which is the specific harm a tracker does to someone with PCOS, and
            the reason this line exists rather than living in a help article.
          */}
          {cycleNote ? (
            <Text variant="caption" tone="tertiary" style={styles.cycleNote}>
              {cycleNote}
            </Text>
          ) : null}

          <View style={styles.metrics}>
            {/* The unit lives in the caption, not the value — "In 7 days" is
                three words wide and overflows a half-width tile at display
                size. See the note on StatTile's `value`. */}
            <StatTile
              label="Fertile"
              value={
                cycle.fertility.daysFromNow < 0 ? 'Open' : `${cycle.fertility.daysFromNow}`
              }
              caption={cycle.fertility.daysFromNow < 0 ? 'right now' : 'days away'}
              icon="leaf"
              hue={BLOOM.sage.pastel}
              onPress={() => navigation.navigate('Calendar')}
            />
            <StatTile
              label="Cycle day"
              value={`${cycle.dayOfCycle}`}
              caption={`of ${cycle.cycleLength}`}
              icon="sun"
              hue={BLOOM.gold.pastel}
              onPress={() => navigation.navigate('Analytics')}
            />
          </View>
        </View>
      </Reveal>

      {/* ── Today's Care ────────────────────────────────────────────────────
          Unlocked, it is the most important thing on the page and gets a hero.
          Locked, it stays visible as a quiet card — discovery without clutter,
          and it tells you when it opens rather than teasing. */}
      <Reveal index={3}>
        <Surface
          variant={care.unlocked ? 'hero' : 'quiet'}
          tint={care.unlocked ? BLOOM.rose.pastel : BLOOM.lilac.pastel}
          onPress={() => navigation.navigate('TodaysCare')}
          accessibilityLabel={
            care.unlocked
              ? "Today's Care, day " + care.day
              : "Today's Care, available during your next period"
          }
          style={styles.careCard}
        >
          <View style={styles.careRow}>
            <IconChip
              icon={care.unlocked ? 'hand' : 'lock'}
              hue={care.unlocked ? BLOOM.rose.pastel : BLOOM.lavender.pastel}
            />
            <View style={{ flex: 1 }}>
              <Text variant="headline">{"Today's Care"}</Text>
              <Text variant="caption" tone="secondary" style={{ marginTop: 1 }}>
                {care.unlocked
                  ? care.done
                    ? `Day ${care.day} · your plan is ready`
                    : `Day ${care.day} · a one-minute check-in`
                  : 'Available during your next period'}
              </Text>
            </View>
            <Icon name="chevronRight" size={17} color={c.textTertiary} />
          </View>
        </Surface>
      </Reveal>

      {/* ── 3. Today: quiet surfaces that sit in the atmosphere ─────────────
          Section labels run at full ink, not secondary. A standalone heading
          is the thing you navigate the page by; greying it puts it *behind*
          the body copy it introduces, which is backwards. Overlines that label
          content *inside* a card stay secondary — there the card's own text is
          the point. */}
      <SectionHeader title="Today" style={styles.sectionLabel} />

      {/*
        Glass, not `quiet`.
        
        These two sit in the lower third of Home, which is where the
        atmosphere's orbs and petal layers are densest — so there is real
        moving structure for a pane to refract, which is the only condition
        under which glass is worth its blur pass. They are also secondary to
        the ring above them, so a *translucent* material is the honest
        treatment: they belong to the canvas rather than sitting on it.
      */}
      <Reveal index={4}>
        <Surface
          variant="glass"
          lift
          tint={BLOOM.gold.pastel}
          onPress={() => navigation.navigate('AIInsights')}
          accessibilityLabel="Today's insight"
          accessibilityHint="Opens insights"
          style={styles.tendCard}
        >
          <View style={styles.insightHead}>
            <IconChip icon="sparkles" hue={BLOOM.gold.pastel} size="sm" />
            <Text variant="overline" tone="secondary" style={{ flex: 1 }}>
              Insight
            </Text>
            <Icon name="chevronRight" size={17} color={c.textTertiary} />
          </View>
          <Text variant="body" style={{ marginTop: SPACE.md }}>
            {insightFor(raw)}
          </Text>
        </Surface>
      </Reveal>

      <Reveal index={5}>
        <Surface
          variant="glass"
          lift
          tint={BLOOM.lavender.pastel}
          onPress={() => navigation.navigate('Reset')}
          accessibilityLabel="Take a reset"
          accessibilityHint="Opens the Self-Care scenes"
          style={styles.tendCard}
        >
          <View style={styles.resetRow}>
            <IconChip icon="wind" hue={BLOOM.lavender.pastel} />
            <View style={{ flex: 1 }}>
              <Text variant="headline">Need a moment?</Text>
              <Text variant="caption" tone="secondary" style={{ marginTop: 1 }}>
                A two-minute reset, no pressure
              </Text>
            </View>
            <Icon name="chevronRight" size={17} color={c.textTertiary} />
          </View>
        </Surface>
      </Reveal>

      {/* ── Daily check-in ────────────────────────────────────────────────
          The grid had no heading, so three unlabelled tiles read as navigation
          rather than as an invitation. Naming the cluster and saying what the
          logging is *for* is the whole change: people check in when they can
          see where it goes, and every entry here is what Analytics has to work
          with next month.

          Deliberately NOT called a daily login. "Login" means signing in, and
          this app has no account to sign into — but more importantly a login
          reward is a streak with a friendlier name, and a streak is the one
          mechanic this screen is built to avoid. */}
      <Reveal index={6}>
        <SectionHeader
          title="Daily check-in"
          subtitle={
            checkInCount === 2
              ? 'Both logged today — this is what sharpens next month.'
              : checkInCount === 1
                ? 'One down. Every entry feeds your analytics.'
                : 'A minute today is what makes the analytics real.'
          }
          style={styles.checkInHead}
        />

        {/* Three cards became one row of chips. Three full-width surfaces read
            as three more content blocks on a page that already had eight; as
            chips they cost one row of attention, which is what a toolbar should
            cost. A logged action fills its chip rather than growing a badge —
            the state is the reward, and there is still no number anywhere. */}
        <QuickActions
          actions={QUICK_ACTIONS.map((a) => ({
            key: a.label,
            label: a.label,
            icon: a.icon,
            hue: BLOOM[a.hue].pastel,
            done: a.logs ? checkedIn[a.logs] : false,
            onPress: () => navigation.navigate(a.route),
          }))}
        />
      </Reveal>

      {/* ── 4. The garden. Last, unhurried, no score. ─────────────────────── */}
      <Reveal index={7}>
        <View style={styles.gardenBlock}>
          <Text variant="overline" style={{ marginBottom: SPACE.md }}>
            Your garden
          </Text>
          <TodaysGarden logs={gardenLogs} />
        </View>
      </Reveal>
    </Screen>
  );
};

/**
 * Phase-appropriate one-liner. Supportive, never prescriptive — no "should",
 * no diagnosis, no instruction. It is a friend who happens to know biology.
 */
function insightFor(phase: string): string {
  switch (phase) {
    case 'menstrual':
      return 'Energy is naturally lower today. Gentle movement and warmth tend to help more than pushing through.';
    case 'follicular':
      return 'Oestrogen is rising and energy usually follows. A good day to start something you have been putting off.';
    case 'ovulation':
      return 'You may feel at your most social and clear-headed today. Worth scheduling the harder conversations.';
    default:
      return 'Energy may dip in the days ahead. Consider a lighter workout and an earlier night.';
  }
}

const styles = StyleSheet.create({
  greetRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    // Same clearance as Screen's header — the greeting is this page's title.
    marginTop: SPACE.h3,
    marginBottom: SPACE.lg,
  },

  hero: { alignItems: 'center', marginBottom: SPACE.h2 },
  phaseTitle: { marginTop: 2 },
  heroCaption: {
    textAlign: 'center',
    marginTop: SPACE.xl,
    paddingHorizontal: SPACE.lg,
    maxWidth: 330,
  },

  // Tight internal gap — the hero and its metrics are one object.
  cluster: { gap: SPACE.sm, marginBottom: SPACE.h2 },

  // Equal tiles now. The old pair was deliberately asymmetric (1.25 : 1) to
  // stop two identical boxes reading as a table, but that was compensating for
  // a row of near-identical values; against a filled gradient hero directly
  // above, the row is plainly subordinate and the symmetry reads as order
  // rather than as a table.
  metrics: { flexDirection: 'row', gap: SPACE.sm },
  cycleNote: { marginBottom: SPACE.md },

  careCard: { marginBottom: SPACE.h2 },
  careRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },

  sectionLabel: { marginBottom: SPACE.md },
  tendCard: { marginBottom: SPACE.sm },

  insightHead: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },

  resetRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },

  // SPACE.h2 above: this is its own cluster, not another card in the Today
  // stack. SPACE.md below: the heading and its chips are one object.
  //
  // The "1/2" tally that used to sit on this row is gone. It was a count that
  // could sit below its maximum, which is the shape of a score however gently
  // it is drawn — and this page's whole premise is that nothing on it can go
  // down. The subtitle carries the same information as a sentence instead.
  checkInHead: { marginTop: SPACE.h2, marginBottom: SPACE.md },

  gardenBlock: { marginTop: SPACE.h2 },
});

export default HomeScreen;
