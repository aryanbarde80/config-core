/**
 * Button - Reusable button component with variants
 */

import { Pressable, Text, ActivityIndicator, StyleProp, ViewStyle } from "react-native";
import { BUTTON_HEIGHT, SPACING, RADIUS, TYPOGRAPHY, COLORS, ANIMATION } from "@/lib/design-tokens";
import * as Haptics from "expo-haptics";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
}

const variantStyles: Record<ButtonVariant, { bg: string; text: string; border?: string }> = {
  primary: {
    bg: COLORS.primary,
    text: "#ffffff",
  },
  secondary: {
    bg: COLORS.surface,
    text: COLORS.foreground,
    border: COLORS.border,
  },
  danger: {
    bg: COLORS.error,
    text: "#ffffff",
  },
  ghost: {
    bg: "transparent",
    text: COLORS.primary,
  },
};

const sizeStyles: Record<ButtonSize, { height: number; paddingH: number; fontSize: number }> = {
  sm: { height: 36, paddingH: SPACING.md, fontSize: 12 },
  md: { height: BUTTON_HEIGHT, paddingH: SPACING.lg, fontSize: TYPOGRAPHY.button.fontSize },
  lg: { height: 56, paddingH: SPACING.xl, fontSize: 16 },
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  style,
  haptic = true,
}: ButtonProps) {
  const variantStyle = variantStyles[variant];
  const sizeStyle = sizeStyles[size];

  const handlePress = () => {
    if (haptic && !disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          height: sizeStyle.height,
          paddingHorizontal: sizeStyle.paddingH,
          borderRadius: RADIUS.md,
          backgroundColor: variantStyle.bg,
          borderWidth: variant === "secondary" ? 1 : 0,
          borderColor: variantStyle.border,
          justifyContent: "center",
          alignItems: "center",
          opacity: pressed && !disabled ? ANIMATION.buttonScale : disabled ? 0.5 : 1,
          transform: pressed && !disabled ? [{ scale: ANIMATION.buttonScale }] : [],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.text} size="small" />
      ) : (
        <Text
          style={{
            fontSize: sizeStyle.fontSize,
            fontWeight: TYPOGRAPHY.button.fontWeight,
            color: variantStyle.text,
          }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}
