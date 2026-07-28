import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { subYears } from 'date-fns';
import Screen from '../components/Screen';
import Surface from '../components/Surface';
import Text from '../components/Text';
import Button from '../components/Button';
import TextField from '../components/TextField';
import DateField from '../components/DateField';
import NumberDial from '../components/NumberDial';
import Notice from '../components/Notice';
import Reveal from '../components/Reveal';
import { useAppStore } from '../store/appStore';
import { validateCycleInfo } from '../utils/cycleCalculations';
import { PHASE_INK, type BloomHue } from '../constants';
import Chip from '../components/Chip';
import { cycleRangeFor, isPcosAware, type PcosStatus } from '../care/pcos';
import { SPACE } from '../theme/tokens';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * PROFILE — edit what onboarding asked for
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Onboarding collected a name, a birthday and two cycle numbers, and until now
 * there was **no way to change any of them**. That is a real gap rather than a
 * missing nicety: cycle length is not a constant, people mistype a date on
 * first run, and a tracker that silently holds a wrong 28 forever will keep
 * predicting from it and look broken for reasons the user cannot reach.
 *
 * ── What this screen must not touch ───────────────────────────────────────
 *
 * `lastPeriodStart` and `cycleLength` on the user object are **onboarding
 * fallbacks only**. Once any period is logged, `deriveCycleContext` prefers
 * the newest logged start and the measured average gap, and every screen goes
 * through it. So editing these does not overwrite real history — it corrects
 * the seed used before there is any. The copy says so, because a field that
 * appears to control predictions but is quietly outranked by logged data is
 * exactly the kind of thing that makes an app feel dishonest.
 *
 * Period *records* are edited in the period logger, which owns `periodEntries`
 * and is the only writer of them. Duplicating that here would give two screens
 * authority over the same collection.
 */

/** Same four answers as onboarding — one list, so they cannot drift apart. */
const PCOS_ANSWERS: { value: PcosStatus; label: string; hue: BloomHue }[] = [
  { value: 'yes', label: 'Yes', hue: 'lavender' },
  { value: 'no', label: 'No', hue: 'sage' },
  { value: 'unsure', label: 'Not sure', hue: 'gold' },
  { value: 'undisclosed', label: 'Rather not say', hue: 'lilac' },
];

const ProfileScreen = ({ navigation }: any) => {
  const { user, setUser, periodEntries } = useAppStore();

  const [name, setName] = useState(user?.name ?? '');
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(user?.dateOfBirth ?? null);
  const [lastPeriodStart, setLastPeriodStart] = useState<Date | null>(
    user?.lastPeriodStart ?? null
  );
  const [cycleLength, setCycleLength] = useState(user?.cycleLength ?? 28);
  const [periodLength, setPeriodLength] = useState(user?.periodLength ?? 5);
  const [pcos, setPcos] = useState<PcosStatus>(user?.pcos ?? 'undisclosed');
  const [notice, setNotice] = useState<string | null>(null);

  const hasLogs = periodEntries.length > 0;

  const save = () => {
    if (!name.trim()) {
      setNotice('A name to greet you by — anything you like.');
      return;
    }
    if (!validateCycleInfo(cycleLength, periodLength, cycleRangeFor(pcos))) {
      setNotice(`Cycle length runs ${cycleRangeFor(pcos).min}–${cycleRangeFor(pcos).max} days and a period 2–7. Outside that, log it and let Mensia measure instead.`);
      return;
    }
    if (!user) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setUser({
      ...user,
      name: name.trim(),
      dateOfBirth: dateOfBirth ?? user.dateOfBirth,
      lastPeriodStart: lastPeriodStart ?? user.lastPeriodStart,
      cycleLength,
      periodLength,
      pcos,
      // averageCycleLength is a *derived* seed, kept in step with the manual
      // value so nothing downstream reads a stale pair.
      averageCycleLength: cycleLength,
      updatedAt: new Date(),
    });
    navigation.goBack();
  };

  return (
    <Screen title="Your details" subtitle="Change anything onboarding asked for">
      <Reveal index={0}>
        <Surface variant="card" style={styles.card}>
          <TextField
            label="Your name"
            value={name}
            onChangeText={(t) => {
              setName(t);
              setNotice(null);
            }}
            placeholder="Sophia"
            autoCapitalize="words"
          />
          <DateField
            label="Date of birth"
            value={dateOfBirth}
            onChange={setDateOfBirth}
            variant="wheel"
            maximumDate={subYears(new Date(), 8)}
          />
        </Surface>
      </Reveal>

      <Reveal index={1}>
        <Text variant="overline" style={styles.groupLabel}>
          Your health
        </Text>
        <Surface variant="card" style={styles.card}>
          <Text variant="headline">PCOS or PCOD</Text>
          <Text variant="caption" tone="secondary" style={styles.pcosLead}>
            Changes what Mensia expects from your cycle.
          </Text>
          <View style={styles.pcosGroup}>
            {PCOS_ANSWERS.map((a) => (
              <Chip
                key={a.value}
                label={a.label}
                hue={a.hue}
                selected={pcos === a.value}
                onPress={() => {
                  setPcos(a.value);
                  setNotice(null);
                }}
              />
            ))}
          </View>
          {/*
            Narrowing the range can strand a value that was legal a moment ago
            — someone with a 48-day cycle switching to "No" would fail
            validation on save with no explanation. Saying it here, while the
            chip is being pressed, beats an error message afterwards.
          */}
          {!isPcosAware(pcos) && cycleLength > cycleRangeFor(pcos).max ? (
            <Text variant="caption" tone="tertiary" style={styles.pcosLead}>
              Your cycle length of {cycleLength} days is outside the usual range, so it will need
              adjusting below before this saves.
            </Text>
          ) : null}
        </Surface>

        <Text variant="overline" style={styles.groupLabel}>
          Your cycle
        </Text>
        <Surface variant="card" style={styles.card}>
          <NumberDial
            label="Cycle length"
            unit="days"
            value={cycleLength}
            min={cycleRangeFor(pcos).min}
            max={cycleRangeFor(pcos).max}
            onChange={(v) => {
              setCycleLength(v);
              setNotice(null);
            }}
          />
          <NumberDial
            label="Period length"
            unit="days"
            value={periodLength}
            min={2}
            max={7}
            onChange={(v) => {
              setPeriodLength(v);
              setNotice(null);
            }}
          />
          <DateField
            label="Last period started"
            value={lastPeriodStart}
            onChange={setLastPeriodStart}
            maximumDate={new Date()}
          />

          {/*
            Said plainly rather than hidden. Once anything is logged these
            numbers stop driving predictions, and a user who edits them
            expecting the forecast to move deserves to know it will not.
          */}
          <Text variant="caption" tone="tertiary" style={styles.note}>
            {hasLogs
              ? `You have ${periodEntries.length} logged ${periodEntries.length === 1 ? 'period' : 'periods'}, so predictions are measured from those rather than from these numbers. These stay as a fallback.`
              : 'These seed your predictions until you log a period. After that, Mensia measures your real cycle and uses that instead.'}
          </Text>
        </Surface>
      </Reveal>

      <Reveal index={2}>
        <Notice message={notice} />
        <View style={styles.actions}>
          <Button label="Save changes" onPress={save} accent={PHASE_INK.menstrual} />
        </View>
      </Reveal>
    </Screen>
  );
};

const styles = StyleSheet.create({
  card: { marginBottom: SPACE.lg },
  groupLabel: { marginBottom: SPACE.md },
  pcosLead: { marginTop: SPACE.xs },
  pcosGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.md },
  note: { marginTop: SPACE.lg },
  actions: { marginTop: SPACE.sm, marginBottom: SPACE.xl },
});

export default ProfileScreen;
