import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Text from './Text';
import IconChip from './IconChip';
import { IconName } from './Icon';
import { SPACE, MIN_TAP_COMFORT } from '../theme/tokens';

/**
 * A row of circular icon chips with two-line labels beneath.
 *
 * ── Why a row and not the grid this replaces ───────────────────────────────
 *
 * Home previously carried three full-width action cards. Three cards is three
 * *decisions*, each the size of a content block, in a stack that already had
 * eight of them — so the quick actions read as more content rather than as a
 * toolbar. Every reference kit solves this the same way: shrink the actions to
 * chips and lay them on one line, so the whole cluster costs one row of
 * attention instead of three.
 *
 * ── Circles, because these navigate ────────────────────────────────────────
 *
 * `IconChip`'s round variant is reserved for things that take you somewhere,
 * rounded squares for things that label content. Holding that split is what
 * lets someone tell an action from a heading without reading either.
 */

export interface QuickAction {
  key: string;
  label: string;
  icon: IconName;
  /** A brand pastel. */
  hue?: string;
  onPress: () => void;
  /**
   * Marks the action as already done today. Shown as a state, never a score —
   * see the note on `TodaysGarden`: nothing in this app carries a number that
   * can go down, and a "2 of 3 complete" row is a streak wearing a hat.
   */
  done?: boolean;
}

interface QuickActionsProps {
  actions: QuickAction[];
  style?: StyleProp<ViewStyle>;
}

const QuickActions = ({ actions, style }: QuickActionsProps) => (
  <View style={[styles.row, style]}>
    {actions.map((a) => (
      <Pressable
        key={a.key}
        accessibilityRole="button"
        accessibilityLabel={a.done ? `${a.label}, logged today` : a.label}
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
          a.onPress();
        }}
        style={styles.item}
      >
        <IconChip icon={a.icon} hue={a.hue} size="lg" round solid={a.done} />
        {/*
          Two lines allowed, centred. "Log Symptoms" and "Health Topics" both
          wrap, and letting them do so keeps every chip the same width — an
          ellipsis here would make the row look broken rather than tidy.
        */}
        <Text variant="caption" tone="secondary" numberOfLines={2} style={styles.label}>
          {a.label}
        </Text>
      </Pressable>
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: SPACE.sm },
  item: { flex: 1, alignItems: 'center', minHeight: MIN_TAP_COMFORT },
  label: { marginTop: SPACE.sm, textAlign: 'center' },
});

export default QuickActions;
