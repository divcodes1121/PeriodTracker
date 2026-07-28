import { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet, RefreshControl, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format, isSameDay } from 'date-fns';
import Text from '../components/Text';
import Screen from '../components/Screen';
import Surface from '../components/Surface';
import Reveal from '../components/Reveal';
import Icon, { IconName } from '../components/Icon';
import BloomRing from '../components/BloomRing';
import TodaysGarden from '../components/TodaysGarden';
import PhaseMark from '../components/PhaseMark';
import MetricCard from '../components/MetricCard';
import ThemeToggle from '../components/ThemeToggle';
import { LoadingState } from '../components/States';
import { useScrollY } from '../components/ScrollContext';
import { BLOOM, BloomHue, COLORS, CYCLE_PHASES, GRADIENT } from '../constants';
import { SPACE, RADIUS, MIN_TAP_COMFORT, MOTION } from '../theme/tokens';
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
  deriveCycleContext,
} from '../utils/cycleCalculations';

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
 * The primary CTA.
 *
 * Logging a period is what makes every prediction on this screen real, so it
 * gets a filled gradient card rather than a slot in the quick-action grid. The
 * gradient is the ink ramp, not the pastel one — white labels have to clear AA
 * across the whole sweep, not just at the light end.
 */
function LogPeriodCTA({ onPress }: { onPress: () => void }) {
  const press = useSharedValue(0);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.value * 0.018 }],
  }));

  // The decorative blooms drift apart very slightly under the press, so the
  // card feels like it has something alive inside rather than being a painted
  // rectangle that changes size.
  const bloom = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + press.value * 0.09 }],
    opacity: 1 - press.value * 0.18,
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Log period"
      accessibilityHint="Opens the period logger"
      onPressIn={() => {
        press.value = withSpring(1, MOTION.springSnap);
        Haptics.selectionAsync().catch(() => {});
      }}
      onPressOut={() => {
        press.value = withSpring(0, MOTION.spring);
      }}
      onPress={onPress}
    >
      <Animated.View style={[styles.cta, style]}>
        <LinearGradient
          colors={GRADIENT.bloomInk as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          style={[styles.ctaBloom, { top: -50, right: -34, width: 140, height: 140 }, bloom]}
        />
        <Animated.View
          style={[
            styles.ctaBloom,
            { bottom: -62, right: 70, width: 104, height: 104, opacity: 0.55 },
            bloom,
          ]}
        />
        <View style={styles.ctaIcon}>
          <Icon name="drop" size={21} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="headline" color="#FFFFFF">
            Log period
          </Text>
          <Text variant="caption" color="rgba(255,255,255,0.82)" style={{ marginTop: 1 }}>
            Predictions sharpen with every log
          </Text>
        </View>
        <Icon name="chevronRight" size={18} color="rgba(255,255,255,0.85)" />
      </Animated.View>
    </Pressable>
  );
}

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
  const { user, periodEntries, symptomLogs, moodEntries, resetSessions, careCheckIns } =
    useAppStore();
  const { colors: c, isDark } = useTheme();
  const atmos = useAtmosphere();
  const [refreshing, setRefreshing] = useState(false);

  const cycle = useMemo(() => {
    if (!user) return null;
    const { lastPeriodStart, cycleLength, periodLength } = deriveCycleContext(user, periodEntries);
    const dayOfCycle = getDayOfCycle(lastPeriodStart, cycleLength);
    return {
      dayOfCycle,
      cycleLength,
      periodLength,
      phase: getCyclePhase(dayOfCycle, cycleLength, periodLength),
      fertility: getFertilityWindow(lastPeriodStart, cycleLength),
      daysUntilPeriod: daysUntil(getPredictedNextPeriod(lastPeriodStart, cycleLength)),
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
            size={306}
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

      {/* ── 2. Act: the CTA welded to the numbers it changes ──────────────── */}
      <Reveal index={2}>
        <View style={styles.cluster}>
          <LogPeriodCTA onPress={() => navigation.navigate('PeriodLogger')} />
          {/* Asymmetric on purpose — two equal tiles read as a table, an
              uneven pair reads as a composition. */}
          <View style={styles.metrics}>
            <View style={{ flex: 1.25 }}>
              <MetricCard
                label="Next period"
                value={formatCountdown(cycle.daysUntilPeriod)}
                icon="drop"
                accent={BLOOM.rose.pastel}
                onPress={() => navigation.navigate('Calendar')}
              />
            </View>
            <View style={{ flex: 1 }}>
              <MetricCard
                label="Fertile window"
                value={
                  cycle.fertility.daysFromNow < 0
                    ? 'Open now'
                    : formatCountdown(cycle.fertility.daysFromNow)
                }
                icon="leaf"
                accent={BLOOM.sage.pastel}
                onPress={() => navigation.navigate('Calendar')}
              />
            </View>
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
            <View
              style={[
                styles.actionIcon,
                {
                  backgroundColor: isDark
                    ? c.fill
                    : care.unlocked
                      ? `${BLOOM.rose.pastel}38`
                      : `${BLOOM.lilac.pastel}38`,
                },
              ]}
            >
              <Icon
                name={care.unlocked ? 'hand' : 'lock'}
                size={19}
                color={
                  care.unlocked
                    ? isDark
                      ? BLOOM.rose.pastel
                      : BLOOM.rose.ink
                    : isDark
                      ? BLOOM.lavender.pastel
                      : BLOOM.lavender.ink
                }
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="headline">Today's Care</Text>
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
      <Text variant="overline" style={styles.sectionLabel}>
        Today
      </Text>

      <Reveal index={4}>
        <Surface
          variant="quiet"
          lift
          tint={BLOOM.gold.pastel}
          onPress={() => navigation.navigate('AIInsights')}
          accessibilityLabel="Today's insight"
          accessibilityHint="Opens insights"
          style={styles.tendCard}
        >
          <View style={styles.insightHead}>
            <View
              style={[
                styles.tinyIcon,
                { backgroundColor: isDark ? c.fill : `${BLOOM.gold.pastel}2E` },
              ]}
            >
              <Icon name="sparkles" size={15} color={isDark ? BLOOM.gold.pastel : BLOOM.gold.ink} />
            </View>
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
          variant="quiet"
          lift
          tint={BLOOM.lavender.pastel}
          onPress={() => navigation.navigate('Reset')}
          accessibilityLabel="Take a reset"
          accessibilityHint="Opens the Self-Care scenes"
          style={styles.tendCard}
        >
          <View style={styles.resetRow}>
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: isDark ? c.fill : `${BLOOM.lavender.pastel}2E` },
              ]}
            >
              <Icon name="wind" size={19} color={isDark ? BLOOM.lavender.pastel : BLOOM.lavender.ink} />
            </View>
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
        <View style={styles.checkInHead}>
          <View style={{ flex: 1 }}>
            <Text variant="overline">Daily check-in</Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
              {checkInCount === 2
                ? 'Both logged today — this is what sharpens next month.'
                : checkInCount === 1
                  ? 'One down. Every entry feeds your analytics.'
                  : 'A minute today is what makes the analytics real.'}
            </Text>
          </View>
          {checkInCount > 0 && (
            <View style={[styles.checkInTally, { backgroundColor: c.fill }]}>
              <Icon
                name="check"
                size={13}
                color={isDark ? BLOOM.sage.pastel : BLOOM.sage.deep}
              />
              <Text variant="caption" tone="secondary" tabular>
                {checkInCount}/2
              </Text>
            </View>
          )}
        </View>

        <View style={styles.actions}>
          {QUICK_ACTIONS.map((a) => {
            const tone = BLOOM[a.hue];
            const done = a.logs ? checkedIn[a.logs] : false;
            return (
              <Surface
                key={a.label}
                variant="quiet"
                onPress={() => navigation.navigate(a.route)}
                accessibilityLabel={
                  a.logs
                    ? `Log ${a.label}${done ? ', logged today' : ''}`
                    : `Open ${a.label}`
                }
                padded={false}
                style={styles.action}
              >
                <View style={styles.actionInner}>
                  <View>
                    <View
                      style={[
                        styles.actionIcon,
                        { backgroundColor: isDark ? c.fill : `${tone.pastel}33` },
                      ]}
                    >
                      <Icon name={a.icon} size={19} color={isDark ? tone.pastel : tone.ink} />
                    </View>

                    {/* Logged today. A quiet tick on the chip — the reward for
                        checking in is seeing it land, not a number going up.
                        Anchored to the chip rather than the tile corner: the
                        tiles are narrow, and a corner badge collides with the
                        chip at exactly the width three-across produces. */}
                    {done && (
                      <View
                        style={[
                          styles.actionDone,
                          {
                            backgroundColor: isDark ? BLOOM.sage.deep : BLOOM.sage.pastel,
                            borderColor: c.card,
                          },
                        ]}
                      >
                        <Icon name="check" size={10} color={isDark ? c.text : BLOOM.sage.ink} />
                      </View>
                    )}
                  </View>
                  <Text variant="subhead">{a.label}</Text>
                </View>
              </Surface>
            );
          })}
        </View>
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

  // Tight internal gap — the CTA and its metrics are one object.
  cluster: { gap: SPACE.sm, marginBottom: SPACE.h2 },

  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    borderRadius: RADIUS.card,
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.lg,
    overflow: 'hidden',
    minHeight: MIN_TAP_COMFORT + 20,
  },
  ctaBloom: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  ctaIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.sm,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  metrics: { flexDirection: 'row', gap: SPACE.sm },

  careCard: { marginBottom: SPACE.h2 },
  careRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },

  sectionLabel: { marginBottom: SPACE.md },
  tendCard: { marginBottom: SPACE.sm },

  insightHead: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  tinyIcon: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },

  resetRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },

  // SPACE.h2 above: this is its own cluster, not another card in the Today
  // stack. SPACE.md below: the heading and its tiles are one object.
  checkInHead: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACE.sm,
    marginTop: SPACE.h2,
    marginBottom: SPACE.md,
  },
  checkInTally: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },

  actions: { flexDirection: 'row', gap: SPACE.sm },
  action: { flex: 1 },
  actionDone: {
    position: 'absolute',
    top: -3,
    right: -5,
    width: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionInner: {
    minHeight: MIN_TAP_COMFORT + 38,
    paddingVertical: SPACE.lg,
    paddingHorizontal: SPACE.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.sm,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },

  gardenBlock: { marginTop: SPACE.h2 },
});

export default HomeScreen;
