import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Text from './Text';
import Icon, { IconName } from './Icon';
import { useTheme } from '../theme/useTheme';
import { RADIUS, SHADOW, SHADOW_DARK, SPACE, MOTION } from '../theme/tokens';
import { GRADIENT } from '../constants';

/**
 * The one filled, saturated card on a screen.
 *
 * ── Budget: one per screen, same as `Surface variant="hero"` ───────────────
 *
 * Every reference kit leads with exactly one of these and keeps every other
 * surface flat, and that restraint is what makes it work. A gradient is an
 * attention device; two of them on a page means neither is the hero and the
 * screen just looks loud. If a layout seems to want a second, the second one
 * is a `card`.
 *
 * ── White text is the constraint that picks the ramp ───────────────────────
 *
 * Everything here sits on filled brand colour, so `ramp` is restricted to the
 * audited `HERO_RAMPS` — `contrast.test.ts` walks every stop of those against
 * white. That check exists because the failure is invisible in review: whoever
 * picks a ramp looks at the stop under the headline and never at the far end,
 * which is exactly where the small eyebrow label sits. The first draft of
 * `ember` used `coral.deep` because it is the prettier orange, and measured
 * 3.99:1.
 *
 * The decorative bloom in the corner is two overlapping translucent circles at
 * low alpha — not an image, and not an `Illustration`. It reads as light
 * catching the card rather than as a picture on it, and it costs two views.
 */

type HeroRamp = 'ember' | 'heroBloom' | 'bloomInk';

interface GradientHeroProps {
  /** Small label above the value. Sentence case. */
  eyebrow?: string;
  /** The headline. Usually a number and a unit — "5 Days". */
  title: string;
  /** One supporting line. Keep it to a clause. */
  subtitle?: string;
  ramp?: HeroRamp;
  icon?: IconName;
  onPress?: () => void;
  /** Replaces the trailing icon — a chevron, a small control. */
  accessory?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const GradientHero = ({
  eyebrow,
  title,
  subtitle,
  ramp = 'heroBloom',
  icon,
  onPress,
  accessory,
  style,
}: GradientHeroProps) => {
  const { colors: c, isDark } = useTheme();
  const press = useSharedValue(0);

  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.value * 0.014 }],
  }));

  /**
   * At night, amber becomes rose.
   *
   * `ember` is the right hero in daylight — it is the warm card the reference
   * kits lead with, and it sits happily on a warm blush canvas. On the plum-
   * indigo night canvas the same orange is the only warm object on the screen,
   * and a single warm rectangle among cool violets does not read as an accent;
   * it reads as a different app pasted in. That was the "too many colour
   * differences" in dark mode, and it was almost entirely this one card.
   *
   * `heroBloom` is rose→plum, so at night the hero stays the brightest thing on
   * the page while belonging to the same family as everything around it.
   *
   * Same shape of decision as `NO_NIGHT_WASH` in constants: a hue that is
   * correct in one theme is not automatically correct in the other, and the
   * substitution belongs in one place rather than in every screen that reaches
   * for it. Phase hues are deliberately NOT flattened this way — those carry
   * meaning, and `PhaseMark` exists precisely so they never have to carry it
   * alone.
   */
  const litRamp = isDark && ramp === 'ember' ? 'heroBloom' : ramp;

  const card = (
    <Animated.View style={[styles.wrap, isDark ? SHADOW_DARK.lg : SHADOW.lg, animated, style]}>
      <LinearGradient
        colors={GRADIENT[litRamp] as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Light on the card, not a picture on it. */}
      <View pointerEvents="none" style={[styles.bloom, styles.bloomA]} />
      <View pointerEvents="none" style={[styles.bloom, styles.bloomB]} />

      <View style={styles.row}>
        <View style={styles.body}>
          {eyebrow ? (
            // `glow` earns its keep here and almost nowhere else: this label
            // sits on a gradient, so its backdrop is not a single known colour.
            <Text variant="overline" tone="onAccent" glow style={styles.eyebrow}>
              {eyebrow}
            </Text>
          ) : null}
          <Text variant="display" tone="onAccent" tabular numberOfLines={1} adjustsFontSizeToFit>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="callout" tone="onAccent" style={styles.subtitle}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {accessory ??
          (icon ? (
            <View style={styles.iconWell}>
              <Icon name={icon} size={26} color={c.onAccent} />
            </View>
          ) : null)}
      </View>
    </Animated.View>
  );

  if (!onPress) return card;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[eyebrow, title, subtitle].filter(Boolean).join(', ')}
      onPressIn={() => {
        press.value = withSpring(1, MOTION.springSnap);
        Haptics.selectionAsync().catch(() => {});
      }}
      onPressOut={() => {
        press.value = withSpring(0, MOTION.spring);
      }}
      onPress={onPress}
    >
      {card}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrap: {
    borderRadius: RADIUS.hero,
    padding: SPACE.xxl,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.lg },
  body: { flex: 1 },
  eyebrow: { marginBottom: SPACE.xs, opacity: 0.92 },
  subtitle: { marginTop: SPACE.xs, opacity: 0.88 },
  iconWell: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  bloom: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.10)' },
  bloomA: { width: 190, height: 190, right: -58, top: -76 },
  bloomB: { width: 120, height: 120, right: 34, bottom: -62 },
});

export default GradientHero;
