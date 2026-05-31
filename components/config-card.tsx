/**
 * ConfigCard - Reusable card component for displaying configurations
 * Features: accent bar, proper spacing, visual hierarchy
 */

import { View, Text, Pressable, StyleProp, ViewStyle } from "react-native";
import { SPACING, RADIUS, CARD_PADDING, TYPOGRAPHY, ENVIRONMENT_COLORS, COLORS, SHADOWS } from "@/lib/design-tokens";
import { useColors } from "@/hooks/use-colors";

interface ConfigCardProps {
  service: string;
  key: string;
  value: string | boolean | number;
  environment: "dev" | "staging" | "prod";
  version: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ConfigCard({
  service,
  key,
  value,
  environment,
  version,
  onPress,
  style,
}: ConfigCardProps) {
  const colors = useColors();
  const accentColor = ENVIRONMENT_COLORS[environment];

  const valuePreview =
    typeof value === "string"
      ? value.length > 40
        ? value.substring(0, 40) + "..."
        : value
      : String(value);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          marginHorizontal: SPACING.lg,
          marginVertical: SPACING.md,
          borderRadius: RADIUS.md,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: "hidden",
          opacity: pressed ? 0.7 : 1,
          ...SHADOWS.card,
        },
        style,
      ]}
    >
      {/* Left Accent Bar */}
      <View
        style={{
          width: 4,
          backgroundColor: accentColor,
        }}
      />

      {/* Content */}
      <View
        style={{
          flex: 1,
          padding: CARD_PADDING,
          paddingLeft: SPACING.lg,
        }}
      >
        {/* Header: Service + Environment Badge */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: SPACING.sm,
          }}
        >
          <Text
            style={{
              fontSize: TYPOGRAPHY.cardTitle.fontSize,
              fontWeight: TYPOGRAPHY.cardTitle.fontWeight,
              color: colors.foreground,
              flex: 1,
            }}
            numberOfLines={1}
          >
            {service}
          </Text>
          <View
            style={{
              backgroundColor: accentColor,
              paddingHorizontal: SPACING.sm,
              paddingVertical: 3,
              borderRadius: RADIUS.full,
              marginLeft: SPACING.md,
            }}
          >
            <Text
              style={{
                fontSize: TYPOGRAPHY.meta.fontSize,
                fontWeight: TYPOGRAPHY.meta.fontWeight,
                color: "#ffffff",
              }}
            >
              {environment.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Key */}
        <Text
          style={{
            fontSize: TYPOGRAPHY.label.fontSize,
            fontWeight: TYPOGRAPHY.label.fontWeight,
            color: colors.muted,
            marginBottom: SPACING.xs,
          }}
          numberOfLines={1}
        >
          {key}
        </Text>

        {/* Value */}
        <Text
          style={{
            fontSize: TYPOGRAPHY.body.fontSize,
            fontWeight: "500",
            color: colors.foreground,
            fontFamily: "Courier New",
            marginBottom: SPACING.sm,
          }}
          numberOfLines={1}
        >
          {valuePreview}
        </Text>

        {/* Metadata: Version */}
        <Text
          style={{
            fontSize: TYPOGRAPHY.meta.fontSize,
            fontWeight: TYPOGRAPHY.meta.fontWeight,
            color: colors.muted,
          }}
        >
          v{version}
        </Text>
      </View>
    </Pressable>
  );
}
