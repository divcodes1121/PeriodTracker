import { useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import Text from './Text';
import Icon, { IconName } from './Icon';
import { useTheme } from '../theme/useTheme';
import { COLORS } from '../constants';
import { SPACE, MOTION, MIN_TAP, TABULAR } from '../theme/tokens';

/**
 * Tactile number input, extracted from onboarding so the profile editor can
 * use the same control.
 *
 * It moved because Settings needed to edit cycle length and the obvious
 * candidate, `Stepper`, takes a list of discrete `options` — correct for a
 * five-point scale, wrong for a 21-35 range, which would have rendered fifteen
 * segments across a phone. Rather than duplicate the dial or bend the Stepper,
 * the control that was already right for the job stopped being private to one
 * screen.
 *
 * Nobody should have to type "28" on a numeric keyboard to answer a question
 * the app could ask with two buttons.
 */


/**
 * Tactile number input: big tabular value, − / + round buttons with a spring
 * press and a haptic per step, and a range track that fills as the value moves.
 * Replaces the numeric keyboard for cycle & period length — nobody should have
 * to type "28".
 */
function NumberDial({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  const { colors: c } = useTheme();
  const fillPct = useSharedValue((value - min) / (max - min));
  const pop = useSharedValue(0);

  useEffect(() => {
    fillPct.value = withSpring((value - min) / (max - min), MOTION.springSoft);
  }, [value, min, max, fillPct]);

  const bump = (dir: 1 | -1) => {
    const next = Math.min(max, Math.max(min, value + dir));
    if (next === value) return;
    Haptics.selectionAsync().catch(() => {});
    pop.value = withSequence(withSpring(1, MOTION.springSnap), withSpring(0, MOTION.spring));
    onChange(next);
  };

  const trackStyle = useAnimatedStyle(() => ({ width: `${fillPct.value * 100}%` }));
  const valueStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + pop.value * 0.05 }] }));

  return (
    <View style={styles.dial}>
      <Text variant="overline" tone="secondary">
        {label}
      </Text>
      <View style={styles.dialRow}>
        <DialButton icon="minus" label={`Decrease ${label}`} disabled={value <= min} onPress={() => bump(-1)} />
        <Animated.View style={[styles.dialValue, valueStyle]}>
          <Text variant="display" tabular style={TABULAR}>
            {value}
          </Text>
          <Text variant="caption" tone="secondary" style={{ marginTop: -2 }}>
            {unit}
          </Text>
        </Animated.View>
        <DialButton icon="plus" label={`Increase ${label}`} disabled={value >= max} onPress={() => bump(1)} />
      </View>
      <View style={[styles.dialTrack, { backgroundColor: c.trackNeutral }]}>
        <Animated.View style={[styles.dialFill, { backgroundColor: COLORS.primary }, trackStyle]} />
      </View>
      <View style={styles.dialBounds}>
        <Text variant="caption" tone="tertiary" tabular>
          {min}
        </Text>
        <Text variant="caption" tone="tertiary" tabular>
          {max}
        </Text>
      </View>
    </View>
  );
}

function DialButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: IconName;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const { isDark } = useTheme();
  const press = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 - press.value * 0.08 }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPressIn={() => (press.value = withSpring(1, MOTION.springSnap))}
      onPressOut={() => (press.value = withSpring(0, MOTION.spring))}
      onPress={onPress}
      hitSlop={6}
    >
      <Animated.View
        style={[
          styles.dialBtn,
          { backgroundColor: isDark ? 'rgba(217,124,155,0.16)' : COLORS.primarySoft, opacity: disabled ? 0.35 : 1 },
          style,
        ]}
      >
        <Icon name={icon} size={18} color={isDark ? COLORS.primary : COLORS.primaryDark} />
      </Animated.View>
    </Pressable>
  );
}

/* ------------------------------ Progress dots ----------------------------- */

/**
 * Progress, as a row of petals.
 *
 * ── A design decision that got reversed, and why ──────────────────────────
 *
 * The first version of this was a *rosette*: six petals arranged in a ring
 * that filled as you advanced, so by the final page the indicator became the
 * Mensia mark. It read beautifully in description and failed on the device.
 *
 * Two reasons, both instructive:
 *
 *   1. **Progress is inherently linear and a ring is not.** "Step 2 of 6" is a
 *      position along a path. A ring has no start, so the eye cannot tell 2/6
 *      from 5/6 without counting — which is exactly the work a progress
 *      indicator exists to remove.
 *   2. At the ~50px a header allows, six petals around a hub is *smaller than
 *      the smallest legible flower*. It landed as a stray asterisk near the
 *      top of the page, which is worse than no indicator at all.
 *
 * So: a row. Left to right, filled behind you, folded ahead — the same
 * vocabulary as the Bloom Ring, in the one geometry that suits the job.
 * Brand should lose to legibility every time it is a real contest, and this
 * was one.
 */

export default NumberDial;

const styles = StyleSheet.create({
  dialCard: { gap: SPACE.xs },
  dialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACE.sm,
  },
  dialValue: { alignItems: 'center', minWidth: 120 },
  dialBtn: {
    width: MIN_TAP,
    height: MIN_TAP,
    borderRadius: MIN_TAP / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dial: { paddingVertical: SPACE.xs },
  dialTrack: { height: 4, borderRadius: 2, marginTop: SPACE.lg, overflow: 'hidden' },
  dialFill: { height: 4, borderRadius: 2 },
  dialBounds: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACE.xs },
  dialDivider: { height: StyleSheet.hairlineWidth, marginVertical: SPACE.lg },
});
