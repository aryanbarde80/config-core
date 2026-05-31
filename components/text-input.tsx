/**
 * TextInput - Reusable text input component
 */

import { View, TextInput as RNTextInput, Text, StyleProp, ViewStyle, TextInputProps as RNTextInputProps } from "react-native";
import { SPACING, RADIUS, INPUT_HEIGHT, TYPOGRAPHY, COLORS } from "@/lib/design-tokens";
import { useColors } from "@/hooks/use-colors";

interface TextInputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function TextInput({
  label,
  error,
  containerStyle,
  placeholderTextColor,
  ...props
}: TextInputProps) {
  const colors = useColors();

  return (
    <View style={containerStyle}>
      {label && (
        <Text
          style={{
            fontSize: TYPOGRAPHY.label.fontSize,
            fontWeight: TYPOGRAPHY.label.fontWeight,
            color: colors.foreground,
            marginBottom: SPACING.xs,
          }}
        >
          {label}
        </Text>
      )}
      <RNTextInput
        {...props}
        placeholderTextColor={placeholderTextColor || colors.muted}
        style={{
          height: INPUT_HEIGHT,
          borderRadius: RADIUS.md,
          borderWidth: 1,
          borderColor: error ? COLORS.error : colors.border,
          paddingHorizontal: SPACING.lg,
          paddingVertical: SPACING.md,
          fontSize: TYPOGRAPHY.body.fontSize,
          color: colors.foreground,
          backgroundColor: colors.surface,
        }}
      />
      {error && (
        <Text
          style={{
            fontSize: TYPOGRAPHY.meta.fontSize,
            fontWeight: TYPOGRAPHY.meta.fontWeight,
            color: COLORS.error,
            marginTop: SPACING.xs,
          }}
        >
          {error}
        </Text>
      )}
    </View>
  );
}
