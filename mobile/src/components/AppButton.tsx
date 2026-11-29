import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { colors, radius, spacing, TOUCH_TARGET, typography } from '../theme';

type Variant = 'primary' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  /** `true`: tam genişlik (form butonları); `false`: içerik kadar (kart butonu) */
  block?: boolean;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

/**
 * Primary: dolu mavi (Giriş Yap, Kaydet). Danger: kırmızı çerçeveli (Takipten Çıkar).
 * İstek sürerken buton devre dışı kalır ve ilerleme göstergesi gösterir (S1, S4).
 */
export function AppButton({
  label,
  onPress,
  variant = 'primary',
  block = true,
  loading = false,
  disabled = false,
  style,
}: Props) {
  const inactive = disabled || loading;
  const isPrimary = variant === 'primary';
  // Yükleniyor durumu kendi rengini korur (spinner görünür kalır); yalnızca `disabled` griye döner.
  // Opaklık kullanılmaz: saydamlık etiketin kontrastını 2,6:1'e düşürüyordu (#76).
  const variantStyle = isPrimary ? styles.primary : styles.danger;
  const pressedStyle = isPrimary ? styles.primaryPressed : styles.dangerPressed;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        block ? styles.block : styles.inline,
        variantStyle,
        pressed && !inactive ? pressedStyle : null,
        disabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={disabled ? colors.textSecondary : isPrimary ? colors.onPrimary : colors.danger}
        />
      ) : (
        <Text
          style={[
            styles.label,
            isPrimary ? styles.primaryLabel : styles.dangerLabel,
            disabled ? styles.disabledLabel : null,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TOUCH_TARGET,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  block: {
    alignSelf: 'stretch',
  },
  inline: {
    alignSelf: 'flex-end',
  },
  primary: {
    backgroundColor: colors.primary,
  },
  primaryPressed: {
    backgroundColor: colors.primaryPressed,
  },
  danger: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.danger,
  },
  dangerPressed: {
    backgroundColor: colors.dangerSoft,
  },
  // Pasif buton: gri zemin + koyu gri etiket (6,90:1); her iki varyantta aynı görünür.
  disabled: {
    backgroundColor: colors.neutralSoft,
    borderColor: colors.border,
  },
  disabledLabel: {
    color: colors.textSecondary,
  },
  label: {
    ...typography.body,
    fontWeight: '500',
  },
  primaryLabel: {
    color: colors.onPrimary,
  },
  dangerLabel: {
    color: colors.danger,
  },
});
