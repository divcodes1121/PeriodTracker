import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Text from './Text';
import Button from './Button';
import SplashBloom from './SplashBloom';
import { useTheme } from '../theme/useTheme';
import { APP_NAME, PHASE_INK } from '../constants';
import { SPACE } from '../theme/tokens';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * LOCK SCREEN
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * What sits in front of the app while the device lock is armed.
 *
 * ── Why it shows nothing about the user ───────────────────────────────────
 *
 * No name, no cycle day, no "3 days until your period". Someone turning this
 * on is protecting exactly that, and the OS screenshots whatever is on screen
 * for the app switcher — so a lock screen that greets you by name has already
 * leaked the thing it exists to hide, to the one surface most likely to be
 * seen by someone else holding the phone.
 *
 * It is the wordmark and the flower, which is the same thing the splash shows
 * and gives away nothing.
 *
 * ── Why there is a manual retry ───────────────────────────────────────────
 *
 * The prompt fires automatically, but biometrics fail for ordinary reasons —
 * wet hands, a mask, a cancelled dialog. Without a button, a single failure
 * would leave someone staring at a flower with no way forward but force-
 * quitting, and the failure state of a health app should never be "reinstall".
 */

interface LockScreenProps {
  /** Resolves true on success. Returning the result lets us show a retry hint. */
  onUnlock: () => Promise<boolean>;
}

const LockScreen = ({ onUnlock }: LockScreenProps) => {
  const { colors: c } = useTheme();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const attempt = async () => {
    setBusy(true);
    const ok = await onUnlock();
    setBusy(false);
    if (!ok) setFailed(true);
  };

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <LinearGradient
        colors={c.auroraBackdrop as [string, string, ...string[]]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.center}>
        {/* markOnly: the wordmark is drawn below, and the flower should not
            run its dismissal callback here — nothing is waiting on it. */}
        <SplashBloom markOnly size={150} />

        <Text variant="title1" style={styles.name}>
          {APP_NAME}
        </Text>
        <Text variant="callout" tone="secondary" style={styles.hint}>
          {failed
            ? 'Not recognised. Try again, or use your device passcode.'
            : 'Locked. Unlock to continue.'}
        </Text>
      </View>

      <View style={styles.action}>
        <Button
          label={busy ? 'Waiting…' : 'Unlock'}
          icon="lock"
          disabled={busy}
          onPress={attempt}
          accent={PHASE_INK.menstrual}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACE.gutter },
  name: { marginTop: SPACE.xl },
  hint: { marginTop: SPACE.sm, textAlign: 'center' },
  action: { paddingHorizontal: SPACE.gutter, paddingBottom: SPACE.h2 },
});

export default LockScreen;
