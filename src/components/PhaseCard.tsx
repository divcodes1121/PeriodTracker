import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Surface from './Surface';
import Text from './Text';
import PhaseMark from './PhaseMark';
import { PhaseKey } from '../theme/atmosphere';
import { SPACE, RADIUS } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { COLORS } from '../constants';
import { usePhaseColor, phaseInk } from '../theme/usePhaseColor';

/**
 * A phase, its date, and where you are inside it.
 *
 * Modelled on the two-up "Menstruation Jul 18 · Day 1 of 6" / "Follicular
 * Jul 24 · Energy rising" pair in the Bloom reference kit — with one deliberate
 * change.
 *
 * ── The reference marks phase with a coloured dot. This does not. ──────────
 *
 * That kit, and the BloomCycle one beside it, both identify phase with a bare
 * swatch: pink for period, lilac for fertile, coral for ovulation. Pink and
 * coral are the same colour to a deuteranopic reader — measured at ΔE 0.7 on
 * this app's own earlier palette, which is why the palette was restructured.
 * Phase here is carried by `PhaseMark`'s silhouette (drop / leaf / sun / moon)
 * and colour is reinforcement only. `contrast.test.ts` pins those four shapes
 * by name so this cannot quietly regress.
 *
 * The `current` flag raises the card rather than recolouring it, for the same
 * reason: "now" has to survive greyscale too.
 */

interface PhaseCardProps {
  phase: PhaseKey;
  /** Display name — "Menstruation", "Follicular phase". */
  title: string;
  /** When it starts, pre-formatted. "Jul 18". */
  date?: string;
  /** Where you are, or what it means. "Day 1 of 6", "Energy rising". */
  meta?: string;
  /** The phase you are in today. Adds the badge and lifts the surface. */
  current?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const PhaseCard = ({ phase, title, date, meta, current, onPress, style }: PhaseCardProps) => {
  const { colors: c, isDark } = useTheme();
  const phaseColor = usePhaseColor();
  const tint = (COLORS as Record<string, string>)[phase];
  // Light: the ink value, because the badge text sits on an 18% tint of its own
  // hue and `deep` is only guaranteed 3:1 — a UI threshold, not a text one.
  // Dark: the pastel, which already clears AA on the neutral fill beneath it.
  const badgeInk = isDark ? phaseColor(phase) : phaseInk(phase);

  return (
    <Surface
      variant={current ? 'card' : 'quiet'}
      tint={current ? tint : undefined}
      onPress={onPress}
      accessibilityLabel={[title, date, meta, current && 'current phase']
        .filter(Boolean)
        .join(', ')}
      style={[styles.card, style]}
    >
      <View style={styles.head}>
        <PhaseMark phase={phase} size={20} />
        {current ? (
          <View style={[styles.badge, { backgroundColor: isDark ? c.fill : `${tint}2E` }]}>
            <Text variant="caption" color={badgeInk}>
              Now
            </Text>
          </View>
        ) : null}
      </View>

      <Text variant="headline" numberOfLines={2} style={styles.title}>
        {title}
      </Text>
      {date ? (
        <Text variant="caption" tone="secondary" style={styles.date}>
          {date}
        </Text>
      ) : null}
      {meta ? (
        <Text variant="caption" tone="tertiary" style={styles.meta}>
          {meta}
        </Text>
      ) : null}
    </Surface>
  );
};

const styles = StyleSheet.create({
  card: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { paddingHorizontal: SPACE.sm, paddingVertical: 2, borderRadius: RADIUS.pill },
  title: { marginTop: SPACE.lg },
  date: { marginTop: SPACE.xxs },
  meta: { marginTop: SPACE.xs },
});

export default PhaseCard;
