import { ReactNode } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Text from './Text';
import Icon, { IconName } from './Icon';
import IconChip, { CHIP_SIZES } from './IconChip';
import { useTheme } from '../theme/useTheme';
import { SPACE, MIN_TAP } from '../theme/tokens';

interface RowProps {
  label: string;
  description?: string;
  icon?: IconName;
  iconTint?: string;
  /** Right-hand content: a Toggle, a value, etc. */
  accessory?: ReactNode;
  /** Shows a chevron and makes the row tappable. */
  onPress?: () => void;
  value?: string;
  destructive?: boolean;
  last?: boolean;
}

/**
 * Grouped-list row, iOS Settings style.
 *
 * The leading icon sits in a soft tinted tile — the detail that makes a settings
 * list read as designed rather than generated. Rows own their own separator and
 * inset it past the icon, so a group needs no divider bookkeeping.
 */
const Row = ({
  label,
  description,
  icon,
  iconTint,
  accessory,
  onPress,
  value,
  destructive,
  last,
}: RowProps) => {
  const { colors: c } = useTheme();

  const content = (
    <View style={styles.row}>
      {/*
        The tile used to be built inline here with its own size, radius and
        tint maths — one of three such copies in the app, which is why the same
        glyph looked slightly different depending on the screen. IconChip owns
        it now, including the light/dark tint inversion.
      */}
      {icon && <IconChip icon={icon} hue={iconTint} size="sm" />}

      <View style={styles.labels}>
        <Text variant="body" color={destructive ? '#C4566E' : undefined}>
          {label}
        </Text>
        {description ? (
          <Text variant="caption" tone="tertiary" style={{ marginTop: 1 }}>
            {description}
          </Text>
        ) : null}
      </View>

      {value ? (
        <Text variant="callout" tone="tertiary">
          {value}
        </Text>
      ) : null}
      {accessory}
      {onPress && !accessory ? <Icon name="chevronRight" size={17} color={c.textTertiary} /> : null}
    </View>
  );

  return (
    <View>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          android_ripple={{ color: c.fill }}
          onPress={onPress}
        >
          {content}
        </Pressable>
      ) : (
        content
      )}
      {!last && (
        <View
          style={[
            styles.sep,
            // Inset past the chip so the rule starts at the label, not the
            // screen edge. Read from CHIP_SIZES rather than a literal 30, or
            // resizing the chip silently leaves the separator behind.
            {
              backgroundColor: c.separator,
              marginLeft: icon ? CHIP_SIZES.sm.box + SPACE.md : 0,
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: MIN_TAP + 6,
    paddingVertical: SPACE.sm,
  },
  labels: { flex: 1 },
  sep: { height: StyleSheet.hairlineWidth },
});

export default Row;
