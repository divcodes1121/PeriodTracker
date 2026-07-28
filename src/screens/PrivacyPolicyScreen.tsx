import { View, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import Surface from '../components/Surface';
import Text from '../components/Text';
import Reveal from '../components/Reveal';
import IconChip from '../components/IconChip';
import { IconName } from '../components/Icon';
import { BLOOM } from '../constants';
import { SPACE } from '../theme/tokens';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * PRIVACY POLICY
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * ── Why this is a screen and not a link ───────────────────────────────────
 *
 * The obvious build is a `Linking.openURL` to a hosted policy. That would be
 * the one place this app opens the network, in order to explain that it never
 * uses the network — which is close to self-refuting, and it fails exactly
 * when someone is offline and wondering what the app does with their data.
 *
 * Rendering it locally also means the policy ships *with* the binary, so it
 * cannot drift from the version the user agreed to at install. A hosted page
 * can be edited under them.
 *
 * ── It has to match PRIVACY.md and the store declarations ─────────────────
 *
 * This is the user-facing copy of the same claims made in `PRIVACY.md` and in
 * the App Store / Play data-safety answers. If any of the three change, all
 * three change. Saying "no analytics" here while a store form says otherwise
 * is a compliance problem, not a copy inconsistency.
 *
 * A store submission still needs a *hosted* URL — that is a listing field, and
 * this screen does not replace it. It is what the user reads inside the app.
 */

interface Clause {
  icon: IconName;
  hue: string;
  title: string;
  body: string;
}

/**
 * Concrete promises, not reassuring adjectives. "No account, no upload" is
 * checkable; "we take your privacy seriously" is what every company says on
 * the way to selling something.
 */
const CLAUSES: Clause[] = [
  {
    icon: 'lock',
    hue: BLOOM.sage.pastel,
    title: 'Your data never leaves this device',
    body:
      'Everything you log — periods, symptoms, moods, check-ins — is written to storage on this phone and nowhere else. There is no account, no server, and no sync. We could not read your records if we wanted to.',
  },
  {
    icon: 'close',
    hue: BLOOM.rose.pastel,
    title: 'No tracking, no advertising, no analytics',
    body:
      'This app contains no advertising SDK, no analytics SDK and no crash reporter that transmits your usage. Nothing about how you use Mensia is measured or sent anywhere.',
  },
  {
    icon: 'bell',
    hue: BLOOM.lavender.pastel,
    title: 'Reminders are scheduled by your phone',
    body:
      'If you turn reminders on, they are handed to your device’s own scheduler. No push token is created and no message passes through us — which is also why they keep working with no signal.',
  },
  {
    icon: 'note',
    hue: BLOOM.sky.pastel,
    title: 'You can take your data out',
    body:
      'Export writes every record you entered to a readable JSON file you control. It contains nothing we calculated on top — only what you logged.',
  },
  {
    icon: 'trash',
    hue: BLOOM.coral.pastel,
    title: 'Erasing is real and immediate',
    body:
      'Erase everything removes the data from this device and cancels any scheduled reminders. Because there is no server copy, there is nothing left behind and nothing to request from us afterwards.',
  },
  {
    icon: 'heart',
    hue: BLOOM.gold.pastel,
    title: 'This app is not a medical device',
    body:
      'Predictions are estimates from your own logs, and the guidance is general health information with its sources named. It does not diagnose, and it is not a substitute for a clinician who can examine you.',
  },
];

const PrivacyPolicyScreen = () => (
  <Screen title="Privacy" subtitle="What happens to what you log">
    {CLAUSES.map((clause, i) => (
      <Reveal key={clause.title} index={i}>
        <Surface variant="card" style={styles.card}>
          <View style={styles.head}>
            <IconChip icon={clause.icon} hue={clause.hue} size="sm" />
            <Text variant="headline" style={{ flex: 1 }}>
              {clause.title}
            </Text>
          </View>
          <Text variant="callout" tone="secondary" style={styles.body}>
            {clause.body}
          </Text>
        </Surface>
      </Reveal>
    ))}

    <Reveal index={CLAUSES.length}>
      <Text variant="caption" tone="tertiary" style={styles.footer}>
        Mensia stores health information, which is sensitive by definition. The
        design rule behind all of the above is to collect as little as possible
        and keep it where you can see it.
      </Text>
    </Reveal>
  </Screen>
);

const styles = StyleSheet.create({
  card: { marginBottom: SPACE.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  body: { marginTop: SPACE.md },
  footer: { marginTop: SPACE.lg, marginBottom: SPACE.xl },
});

export default PrivacyPolicyScreen;
