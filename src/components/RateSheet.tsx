import { useState } from 'react';
import { View, StyleSheet, Pressable, Linking } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Surface from './Surface';
import Text from './Text';
import Button from './Button';
import Icon from './Icon';
import MoodBloom from './MoodBloom';
import PetalBurst from './PetalBurst';
import { useTheme } from '../theme/useTheme';
import { RATING_LABELS, responseFor, shouldRoute } from '../utils/rating';
import { PHASE_INK } from '../constants';
import { MOTION, RADIUS, SPACE } from '../theme/tokens';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * RATE SHEET
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * ── Flowers, not stars ────────────────────────────────────────────────────
 *
 * Five stars is the most generic control in software, and it carries a
 * particular feeling: a *rating*, a judgement handed down. This app already
 * owns a better vocabulary for "how do you feel about this" — `MoodBloom`,
 * nine feelings drawn as flowers whose **petals change shape with the mood**,
 * not just their colour. Reusing it here means the question reads as a
 * feeling rather than a score, and it comes with the colour-blind story
 * already solved: the five options differ by silhouette, so they survive
 * greyscale and any colour vision. Five identical gold stars do not.
 *
 * The moods are picked to walk a real emotional gradient — sad, anxious,
 * calm, happy, loved — rather than five sizes of the same face.
 *
 * ── Why it is glass ──────────────────────────────────────────────────────
 *
 * It sits over a live screen with the atmosphere still moving behind it, which
 * is the one condition under which glass is worth its blur pass (see the note
 * in `constants/GLASS`). It also keeps the app visible underneath, which
 * matters for an interruption: a modal that blacks out what you were doing
 * feels like being stopped, and this is a favour being asked, not a demand.
 *
 * ── The dismissal is real ────────────────────────────────────────────────
 *
 * The scrim closes it, there is a visible close control, and closing counts as
 * an answer — `onDismiss` marks it asked, so it never returns. There is no
 * "remind me later", which is a way of asking again while appearing not to.
 */

/** Five moods across a genuine gradient, low to high. */
const FACES = ['sad', 'anxious', 'calm', 'happy', 'loved'] as const;

interface RateSheetProps {
  visible: boolean;
  /** Called on close, whatever happened. The prompt never returns after this. */
  onDismiss: () => void;
  /** Where a happy rater goes. Store listing URL. */
  storeUrl?: string;
  /** Where an unhappy rater goes. A mailto, so it needs no backend. */
  feedbackUrl?: string;
}

const RateSheet = ({ visible, onDismiss, storeUrl, feedbackUrl }: RateSheetProps) => {
  const { colors: c } = useTheme();
  const [score, setScore] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);

  if (!visible) return null;

  const pick = (n: number) => {
    setScore(n);
    Haptics.selectionAsync().catch(() => {});
    if (n >= 4) setBurst((b) => b + 1);
  };

  const act = () => {
    if (score === null) return;
    const url = shouldRoute(score) === 'store' ? storeUrl : feedbackUrl;
    if (url) Linking.openURL(url).catch(() => {});
    onDismiss();
  };

  const answer = score === null ? null : responseFor(score);

  return (
    <Animated.View
      entering={FadeIn.duration(MOTION.fast)}
      exiting={FadeOut.duration(MOTION.instant)}
      style={StyleSheet.absoluteFill}
    >
      {/* Scrim. Pressable, because a sheet you cannot dismiss by tapping away
          is a sheet that has trapped you. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        onPress={onDismiss}
        style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }]}
      />

      <View style={styles.dock} pointerEvents="box-none">
        <Animated.View entering={SlideInDown.duration(MOTION.base)}>
          <Surface variant="glass" style={styles.sheet}>
            <PetalBurst trigger={burst} originY={0.3} />

            <View style={styles.head}>
              <Text variant="title3" style={{ flex: 1 }}>
                {answer ? answer.title : 'How is Mensia treating you?'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                hitSlop={12}
                onPress={onDismiss}
                style={[styles.close, { backgroundColor: c.fill }]}
              >
                <Icon name="close" size={16} color={c.textSecondary} />
              </Pressable>
            </View>

            <Text variant="callout" tone="secondary" style={styles.lead}>
              {answer ? answer.body : 'Pick the flower that fits. It takes a second and it is anonymous.'}
            </Text>

            <View
              style={styles.faces}
              accessibilityRole="radiogroup"
              accessibilityLabel="How is Mensia treating you"
            >
              {FACES.map((mood, i) => (
                <Petal
                  key={mood}
                  mood={mood}
                  index={i}
                  selected={score === i + 1}
                  onPress={() => pick(i + 1)}
                />
              ))}
            </View>

            {score !== null && (
              <Animated.View entering={FadeIn.duration(MOTION.fast)}>
                <Button label={answer!.cta} onPress={act} accent={PHASE_INK.menstrual} />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Not now"
                  onPress={onDismiss}
                  style={styles.notNow}
                >
                  <Text variant="caption" tone="tertiary">
                    Not now
                  </Text>
                </Pressable>
              </Animated.View>
            )}
          </Surface>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

/**
 * One flower. Unselected ones fade back rather than greying out — the point is
 * that the chosen one comes forward, not that the others are disabled.
 */
const Petal = ({
  mood,
  index,
  selected,
  onPress,
}: {
  mood: (typeof FACES)[number];
  index: number;
  selected: boolean;
  onPress: () => void;
}) => {
  const press = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 - press.value * 0.08 }] }));

  return (
    <Animated.View style={style}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={RATING_LABELS[index]}
        onPressIn={() => (press.value = withSpring(1, MOTION.springSnap))}
        onPressOut={() => (press.value = withSpring(0, MOTION.spring))}
        onPress={onPress}
        style={styles.face}
      >
        {/*
          `showLabel={false}`: MoodBloom names the *feeling* ("Anxious"), which
          is the right word in the mood tracker and the wrong one here — this
          scale is about the app, not the user. The rating label goes below
          instead, so the flower keeps its shape language and the copy says
          what is actually being asked.
        */}
        <MoodBloom mood={mood} selected={selected} onPress={onPress} size={54} showLabel={false} />
        {/* Two lines, not one. Five slots across a phone leave ~62pt each,
            and "Not for me" truncates to "Not for …" at one line — which turns
            the label into a puzzle at the moment it exists to remove one.
            Wrapping costs a few points of height and nothing else. */}
        <Text
          variant="caption"
          tone={selected ? 'primary' : 'tertiary'}
          numberOfLines={2}
          style={styles.faceLabel}
        >
          {RATING_LABELS[index]}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  dock: { flex: 1, justifyContent: 'flex-end', padding: SPACE.lg },
  sheet: { borderRadius: RADIUS.sheet },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.md },
  close: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  lead: { marginTop: SPACE.sm },
  faces: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACE.xl,
    marginBottom: SPACE.xl,
  },
  face: { alignItems: 'center', width: 66 },
  faceLabel: { marginTop: SPACE.xs, textAlign: 'center' },
  notNow: { alignItems: 'center', paddingVertical: SPACE.md },
});

export default RateSheet;
