import { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, Platform, Share } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Screen from '../components/Screen';
import Surface from '../components/Surface';
import Text from '../components/Text';
import Icon from '../components/Icon';
import Row from '../components/Row';
import Toggle from '../components/Toggle';
import Reveal from '../components/Reveal';
import Notice from '../components/Notice';
import { useTheme } from '../theme/useTheme';
import { requestPermission, syncReminders, syncDailyReminder, cancelAll } from '../services/notifications';
import { lockCapability, authenticate } from '../services/security';
import { buildExport, serializeExport, exportFilename, summarizeExport } from '../utils/dataExport';
import { deriveCycleContext, getPredictedNextPeriod } from '../utils/cycleCalculations';
import { useAtmosphere } from '../theme/useAtmosphere';
import { useAppStore } from '../store/appStore';
import { COLORS } from '../constants';
import { SPACE, RADIUS, MOTION, MIN_TAP } from '../theme/tokens';

/** Diameter of the ambient wash behind the profile card. */
const WASH = 190;

/** Section heading sitting above a grouped card. */
const GroupLabel = ({ children }: { children: string }) => (
  <Text variant="overline" style={styles.groupLabel}>
    {children}
  </Text>
);

const SettingsScreen = ({ navigation }: any) => {
  const {
    user,
    enableNotifications,
    setEnableNotifications,
    enableAIInsights,
    setEnableAIInsights,
    periodEntries,
    symptomLogs,
    moodEntries,
    careCheckIns,
    resetSessions,
    healthMetrics,
    enableDailyLog,
    setEnableDailyLog,
    biometricLock,
    setBiometricLock,
    logout,
    clearStore,
  } = useAppStore();

  /**
   * Whether the device can actually offer a lock. Checked once on mount rather
   * than assumed: hardware without an enrolled fingerprint is the common case
   * on a shared or new phone, and offering a switch that cannot be satisfied
   * is worse than showing it as unavailable.
   */
  const [lock, setLock] = useState<{ available: boolean; label: string }>({
    available: false,
    label: 'Device lock',
  });
  useEffect(() => {
    lockCapability().then((c) => setLock({ available: c.available, label: c.label }));
  }, []);

  const [confirmLogout, setConfirmLogout] = useState(false);

  /**
   * Turning the lock ON authenticates first.
   *
   * Enabling it without proving you can pass it is how someone locks
   * themselves out of their own records with a fingerprint that does not
   * read — so the switch only sticks if the prompt actually succeeds.
   * Turning it OFF also authenticates, for the opposite reason: otherwise
   * anyone holding the unlocked phone could simply switch the lock off.
   */
  const handleBiometric = async (next: boolean) => {
    const ok = await authenticate(next ? 'Confirm to turn on the lock' : 'Confirm to turn the lock off');
    if (!ok) {
      setNotice(next ? 'Could not confirm — the lock stays off.' : 'Could not confirm — the lock stays on.');
      return;
    }
    setBiometricLock(next);
    setNotice(null);
  };

  const handleDailyLog = async (next: boolean) => {
    if (next) {
      const granted = await requestPermission();
      if (!granted) {
        setNotice('A daily reminder needs notification permission, which is switched off for this app in your device settings.');
        return;
      }
    }
    setEnableDailyLog(next);
    await syncDailyReminder(next);
    setNotice(null);
  };

  /**
   * Export.
   *
   * `Share` rather than a file picker: it hands the JSON to whatever the user
   * already trusts — their notes app, a mail draft, a cloud drive — without
   * this app needing storage permission or a document provider. On web the
   * share sheet does not exist, so it falls back to a download, which is the
   * native gesture there.
   */
  const handleExport = async () => {
    const input = {
      user,
      periodEntries,
      symptomLogs,
      moodEntries,
      careCheckIns,
      resetSessions,
      healthMetrics,
    };
    const json = serializeExport(buildExport(input));
    const name = exportFilename();

    try {
      if (Platform.OS === 'web') {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ title: name, message: json });
      }
      setNotice(`Exported ${summarizeExport(input)}.`);
    } catch {
      setNotice('Could not create the export file.');
    }
  };
  const { colors: c, isDark, toggle } = useTheme();
  const atmos = useAtmosphere();

  /**
   * Erasing is confirmed inline rather than through Alert.alert, which is a
   * no-op on RN-web — the button-array confirm meant this action simply could
   * not be completed on web at all.
   *
   * It is also the most destructive thing in the app (irreversible, and the
   * data is local-only so there is no server copy to restore from), so the
   * confirmation states the consequence plainly instead of asking "Continue?".
   */
  const [confirmErase, setConfirmErase] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleErase = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    // Queued reminders live with the OS, not in our store — erasing the account
    // without cancelling them would leave the phone announcing the cycle of a
    // user who just deleted their data.
    cancelAll().catch(() => {});
    clearStore();
    navigation.replace?.('Onboarding');
  };


  /**
   * Turning reminders on is where we ask the OS for permission — not at launch.
   * A permission dialog before the user knows what the app does gets denied,
   * and iOS only lets you ask once.
   *
   * If they decline, the toggle goes back off rather than sitting on while
   * nothing arrives: a switch that claims to be on and does nothing is worse
   * than one that is honestly off.
   */
  const handleNotifications = async (next: boolean) => {
    if (!next) {
      setEnableNotifications(false);
      await cancelAll();
      setNotice(null);
      return;
    }

    const granted = await requestPermission();
    if (!granted) {
      setEnableNotifications(false);
      setNotice('Reminders need notification permission, which is switched off for this app in your device settings.');
      return;
    }

    setEnableNotifications(true);
    setNotice(null);

    if (!user) return;
    const { lastPeriodStart, cycleLength } = deriveCycleContext(user, periodEntries);
    const newest = periodEntries.length
      ? periodEntries.reduce((a, b) => (a.startDate > b.startDate ? a : b)).startDate
      : null;
    await syncReminders({
      nextPeriod: getPredictedNextPeriod(lastPeriodStart, cycleLength),
      lastLogged: newest,
      enabled: true,
    });
  };

  const initial = (user?.name ?? 'Y').trim().charAt(0).toUpperCase();

  return (
    <Screen title="Settings">
      {/* Profile */}
      <Reveal index={0}>
        <Surface
          variant="hero"
          onPress={() => navigation.navigate('Profile')}
          accessibilityLabel="Your details"
          accessibilityHint="Edit your name, birthday and cycle length"
          style={{ marginBottom: SPACE.xxl, overflow: 'hidden' }}
        >
          {/*
            A radial gradient, never a flat circle — the third time this exact
            bug has been fixed in this codebase (the ring halo and the
            onboarding backdrop were the first two). An even fill has a hard
            edge at *any* alpha, so this read as a pink *plate* sitting on the
            card and clipped by its corner, rather than as light falling across
            it. Falling to zero opacity leaves no edge to see.
          */}
          <View pointerEvents="none" style={styles.profileWash}>
            <Svg width={WASH} height={WASH}>
              <Defs>
                <RadialGradient id="settings-wash" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={atmos.glow} stopOpacity={1} />
                  <Stop offset="0.55" stopColor={atmos.glow} stopOpacity={0.42} />
                  <Stop offset="1" stopColor={atmos.glow} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx={WASH / 2} cy={WASH / 2} r={WASH / 2} fill="url(#settings-wash)" />
            </Svg>
          </View>
          <View style={styles.profile}>
            <View style={[styles.avatar, { backgroundColor: COLORS.primarySoft }]}>
              <Text variant="title2" color={COLORS.primaryDark}>
                {initial}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="title3">{user?.name ?? 'You'}</Text>
              <Text variant="callout" tone="secondary" style={{ marginTop: 2 }}>
                {user?.cycleLength ?? '—'}-day cycle · {user?.periodLength ?? '—'}-day period
              </Text>
            </View>
            {/* The card was a static banner; it is the obvious place to press
                to change any of what it shows, so it now says so. */}
            <Icon name="chevronRight" size={18} color={c.textTertiary} />
          </View>
        </Surface>
      </Reveal>

      {/* Preferences */}
      <Reveal index={1}>
        <GroupLabel>Preferences</GroupLabel>
        <Surface variant="card" lift style={{ marginBottom: SPACE.xxl }}>
          <Row
            label="Notifications"
            description="Period and check-in reminders"
            icon="bell"
            iconTint={COLORS.warningDark}
            accessory={
              <Toggle
                value={enableNotifications}
                onValueChange={(v) => {
                  handleNotifications(v).catch(() => {
                    setEnableNotifications(false);
                    setNotice('Could not set up reminders on this device.');
                  });
                }}
                accessibilityLabel="Notifications"
              />
            }
          />
          <Row
            label="AI Insights"
            description="Patterns from your own logs"
            icon="sparkles"
            iconTint={COLORS.primaryDark}
            accessory={
              <Toggle
                value={enableAIInsights}
                onValueChange={setEnableAIInsights}
                accessibilityLabel="AI Insights"
              />
            }
          />
          <Row
            label="Daily check-in reminder"
            description="One evening nudge to log how you felt"
            icon="heart"
            iconTint={COLORS.primaryDark}
            accessory={
              <Toggle
                value={enableDailyLog}
                onValueChange={(v) => {
                  handleDailyLog(v).catch(() => {
                    setEnableDailyLog(false);
                    setNotice('Could not set up the daily reminder.');
                  });
                }}
                accessibilityLabel="Daily check-in reminder"
              />
            }
          />
          <Row
            label="Dark appearance"
            icon={isDark ? 'moon' : 'sun'}
            iconTint={COLORS.accentDark}
            accessory={<Toggle value={isDark} onValueChange={toggle} accessibilityLabel="Dark appearance" />}
            last
          />
        </Surface>
      </Reveal>

      {/* Privacy */}
      <Reveal index={2}>
        <GroupLabel>Privacy</GroupLabel>
        <Surface variant="card" lift style={{ marginBottom: SPACE.lg }}>
          <Row
            label={lock.available ? lock.label : 'Device lock'}
            description={
              lock.available
                ? 'Ask for it before opening Mensia'
                : 'No fingerprint or face is set up on this device'
            }
            icon="lock"
            iconTint={COLORS.successDark}
            accessory={
              <Toggle
                value={biometricLock}
                disabled={!lock.available}
                onValueChange={(v) => {
                  handleBiometric(v).catch(() =>
                    setNotice('Could not reach the device lock.')
                  );
                }}
                accessibilityLabel="Device lock"
              />
            }
          />
          <Row
            label="Export my data"
            description="A readable copy of everything you logged"
            icon="note"
            iconTint={COLORS.info}
            onPress={() => {
              handleExport().catch(() => setNotice('Could not create the export file.'));
            }}
          />
          <Row
            label="Privacy policy"
            description="What happens to what you log"
            icon="info"
            iconTint={c.textSecondary}
            onPress={() => navigation.navigate('PrivacyPolicy')}
            last
          />
        </Surface>

        <Notice message={notice} tone="info" />

        {/* The privacy promise is the product's spine — state it plainly. */}
        <View style={styles.promise}>
          <Icon name="lock" size={15} color={c.textTertiary} />
          <Text variant="caption" tone="tertiary" style={{ flex: 1 }}>
            Your health data stays on this device. Nothing is uploaded, and there are no tracking
            or advertising SDKs in this app.
          </Text>
        </View>
      </Reveal>

      {/* Account */}
      <Reveal index={3}>
        <GroupLabel>Account</GroupLabel>
        <Surface style={{ marginBottom: SPACE.xxl }}>
          {confirmErase ? (
            <Animated.View entering={FadeIn.duration(MOTION.fast)}>
              <Text variant="headline">Erase everything?</Text>
              <Text variant="callout" tone="secondary" style={{ marginTop: SPACE.sm }}>
                This deletes every period, symptom and mood you have logged on this device. Because
                nothing is uploaded, there is no copy to restore from. This cannot be undone.
              </Text>
              <View style={styles.confirmActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cancel erase"
                  onPress={() => setConfirmErase(false)}
                  style={[styles.confirmBtn, { backgroundColor: c.fill }]}
                >
                  <Text variant="button" tone="secondary">
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Confirm erase all data"
                  onPress={handleErase}
                  style={[styles.confirmBtn, { backgroundColor: COLORS.error }]}
                >
                  <Text variant="button" color="#FFFFFF">
                    Erase
                  </Text>
                </Pressable>
              </View>
            </Animated.View>
          ) : (
            <>
              {/*
                Two exits, and the safe one comes first.
                
                Until now "Log out and erase" was the only way out, which meant
                the sole exit from the app was irreversible. People press the
                only button available even when it is not the one they wanted;
                a destructive action with no safe neighbour is a trap rather
                than a choice. Logging out keeps every record on disk.
              */}
              {confirmLogout ? (
                <Animated.View entering={FadeIn.duration(MOTION.fast)}>
                  <Text variant="headline">Log out?</Text>
                  <Text variant="callout" tone="secondary" style={{ marginTop: SPACE.sm }}>
                    Your logs stay on this device. Setting Mensia up again brings all of them back.
                  </Text>
                  <View style={styles.confirmActions}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Cancel log out"
                      onPress={() => setConfirmLogout(false)}
                      style={[styles.confirmBtn, { backgroundColor: c.fill }]}
                    >
                      <Text variant="button" tone="secondary">
                        Cancel
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Confirm log out"
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        logout();
                        navigation.replace?.('Onboarding');
                      }}
                      style={[styles.confirmBtn, { backgroundColor: COLORS.primaryDark }]}
                    >
                      <Text variant="button" color="#FFFFFF">
                        Log out
                      </Text>
                    </Pressable>
                  </View>
                </Animated.View>
              ) : (
                <Row
                  label="Log out"
                  description="Keeps everything you have logged"
                  icon="arrowRight"
                  iconTint={COLORS.primaryDark}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setConfirmLogout(true);
                  }}
                />
              )}
              <Row
                label="Erase everything"
                description="Deletes all data on this device"
                icon="trash"
                iconTint="#C4566E"
                destructive
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setConfirmErase(true);
                }}
                last
              />
            </>
          )}
        </Surface>
      </Reveal>

      <Text variant="caption" tone="tertiary" style={styles.version}>
        Version 1.0.0
      </Text>
    </Screen>
  );
};

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: SPACE.lg },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupLabel: { marginBottom: SPACE.md, marginLeft: SPACE.xs },
  /** Ambient wash behind the profile — the card belongs to today's light. */
  profileWash: { position: 'absolute', top: -70, right: -50, width: WASH, height: WASH },
  promise: {
    flexDirection: 'row',
    gap: SPACE.md,
    paddingHorizontal: SPACE.xs,
    marginBottom: SPACE.xxl,
  },
  version: { textAlign: 'center', marginTop: SPACE.sm },

  confirmActions: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.xl },
  confirmBtn: {
    flex: 1,
    minHeight: MIN_TAP,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.pill,
  },
});

export default SettingsScreen;
