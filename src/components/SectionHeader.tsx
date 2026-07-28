import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Text from './Text';
import Icon from './Icon';
import { useTheme } from '../theme/useTheme';
import { MIN_TAP } from '../theme/tokens';

/**
 * `Meditations                              View all →`
 *
 * Three of the four reference kits use this exact row, and it does something
 * the app was doing badly: it gives a section a **name and an edge**. Bloomly's
 * screens previously ran bare overlines with no trailing affordance, so a
 * truncated horizontal list looked like a rendering bug rather than a list you
 * could open.
 *
 * ── Full ink, not secondary ────────────────────────────────────────────────
 *
 * A standalone section heading is the thing you navigate the page by. Greying
 * it puts it visually *behind* the body copy it introduces, which is backwards
 * — and was a real bug on Home. Overlines *inside* a card stay secondary,
 * because there the card's own content is the point. That distinction is why
 * this component exists rather than a shared style.
 */

interface SectionHeaderProps {
  title: string;
  /** Optional supporting line. Keep it to a clause. */
  subtitle?: string;
  /** Renders the trailing affordance. Omit it and there is no action. */
  onAction?: () => void;
  /** Trailing label. "View all" unless the section says otherwise. */
  actionLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const SectionHeader = ({
  title,
  subtitle,
  onAction,
  actionLabel = 'View all',
  style,
}: SectionHeaderProps) => {
  const { colors: c } = useTheme();

  return (
    <View style={[styles.row, style]}>
      <View style={styles.titles}>
        <Text variant="overline">{title}</Text>
        {subtitle ? (
          <Text variant="caption" tone="secondary" style={styles.sub}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}, ${title}`}
          onPress={onAction}
          // The label is small by design, so the tap target is grown with
          // hitSlop rather than padding — padding here would push the text off
          // the optical right edge the section title aligns to.
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.action}
        >
          <Text variant="subhead" color={c.textSecondary}>
            {actionLabel}
          </Text>
          <Icon name="chevronRight" size={15} color={c.textTertiary} />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: MIN_TAP - 12,
  },
  titles: { flex: 1 },
  sub: { marginTop: 2 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});

export default SectionHeader;
