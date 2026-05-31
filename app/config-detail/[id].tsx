/**
 * Config Detail Screen - Redesigned with better visual hierarchy
 */

import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { Button } from "@/components/button";
import { useConfig } from "@/lib/config-context";
import { useColors } from "@/hooks/use-colors";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, ENVIRONMENT_COLORS, RADIUS, SHADOWS } from "@/lib/design-tokens";
import * as Haptics from "expo-haptics";

export default function ConfigDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const { state, fetchConfigDetail, deleteConfig } = useConfig();
  const [showVersions, setShowVersions] = useState(false);

  useEffect(() => {
    if (id) {
      fetchConfigDetail(id);
    }
  }, [id]);

  const config = state.selectedConfig;

  const handleEdit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (config) {
      router.push({
        pathname: "/edit-config/[id]",
        params: { id: config.id },
      });
    }
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Delete Configuration", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (config) {
            try {
              await deleteConfig(config.id);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.back();
            } catch (error) {
              Alert.alert("Error", "Failed to delete configuration");
            }
          }
        },
      },
    ]);
  };

  if (state.loading) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!config) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <Text
          style={{
            fontSize: TYPOGRAPHY.body.fontSize,
            color: colors.muted,
          }}
        >
          Configuration not found
        </Text>
      </ScreenContainer>
    );
  }

  const accentColor = ENVIRONMENT_COLORS[config.env];

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
            paddingTop: SPACING.lg,
            paddingBottom: SPACING.md,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Button
            label="← Back"
            onPress={() => router.back()}
            variant="ghost"
            size="sm"
          />
          <Text
            style={{
              fontSize: TYPOGRAPHY.screenTitle.fontSize,
              fontWeight: TYPOGRAPHY.screenTitle.fontWeight,
              color: colors.foreground,
            }}
          >
            Details
          </Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Main Config Card */}
        <View
          style={{
            marginHorizontal: SCREEN_PADDING,
            marginBottom: SPACING.xl,
            borderRadius: RADIUS.md,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            overflow: "hidden",
            ...SHADOWS.card,
          }}
        >
          {/* Accent Bar */}
          <View
            style={{
              height: 4,
              backgroundColor: accentColor,
            }}
          />

          {/* Content */}
          <View style={{ padding: SPACING.lg }}>
            {/* Service & Environment */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: SPACING.lg,
              }}
            >
              <Text
                style={{
                  fontSize: TYPOGRAPHY.cardTitle.fontSize,
                  fontWeight: TYPOGRAPHY.cardTitle.fontWeight,
                  color: colors.foreground,
                  flex: 1,
                }}
              >
                {config.service}
              </Text>
              <View
                style={{
                  backgroundColor: accentColor,
                  paddingHorizontal: SPACING.md,
                  paddingVertical: SPACING.xs,
                  borderRadius: 999,
                }}
              >
                <Text
                  style={{
                    fontSize: TYPOGRAPHY.meta.fontSize,
                    fontWeight: "600",
                    color: "#ffffff",
                  }}
                >
                  {config.env.toUpperCase()}
                </Text>
              </View>
            </View>

            {/* Key */}
            <View style={{ marginBottom: SPACING.lg }}>
              <Text
                style={{
                  fontSize: TYPOGRAPHY.label.fontSize,
                  fontWeight: TYPOGRAPHY.label.fontWeight,
                  color: colors.muted,
                  marginBottom: SPACING.xs,
                }}
              >
                Key
              </Text>
              <Text
                style={{
                  fontSize: TYPOGRAPHY.body.fontSize,
                  fontWeight: "500",
                  color: colors.foreground,
                  fontFamily: "Courier New",
                }}
              >
                {config.key}
              </Text>
            </View>

            {/* Value */}
            <View>
              <Text
                style={{
                  fontSize: TYPOGRAPHY.label.fontSize,
                  fontWeight: TYPOGRAPHY.label.fontWeight,
                  color: colors.muted,
                  marginBottom: SPACING.xs,
                }}
              >
                Current Value (v{config.version})
              </Text>
              <View
                style={{
                  backgroundColor: colors.background,
                  borderRadius: RADIUS.sm,
                  padding: SPACING.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text
                  style={{
                    fontSize: TYPOGRAPHY.body.fontSize,
                    fontWeight: "500",
                    color: colors.foreground,
                    fontFamily: "Courier New",
                  }}
                >
                  {typeof config.value === "string"
                    ? config.value
                    : JSON.stringify(config.value)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Metadata Card */}
        <View
          style={{
            marginHorizontal: SCREEN_PADDING,
            marginBottom: SPACING.xl,
            borderRadius: RADIUS.md,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            padding: SPACING.lg,
          }}
        >
          <Text
            style={{
              fontSize: TYPOGRAPHY.label.fontSize,
              fontWeight: TYPOGRAPHY.label.fontWeight,
              color: colors.muted,
              marginBottom: SPACING.sm,
            }}
          >
            Created
          </Text>
          <Text
            style={{
              fontSize: TYPOGRAPHY.body.fontSize,
              color: colors.foreground,
              marginBottom: SPACING.lg,
            }}
          >
            {new Date(config.createdAt).toLocaleString()}
          </Text>

          <Text
            style={{
              fontSize: TYPOGRAPHY.label.fontSize,
              fontWeight: TYPOGRAPHY.label.fontWeight,
              color: colors.muted,
              marginBottom: SPACING.sm,
            }}
          >
            Last Updated
          </Text>
          <Text
            style={{
              fontSize: TYPOGRAPHY.body.fontSize,
              color: colors.foreground,
            }}
          >
            {new Date(config.updatedAt).toLocaleString()}
          </Text>
        </View>

        {/* Action Buttons */}
        <View
          style={{
            marginHorizontal: SCREEN_PADDING,
            marginBottom: SPACING.xl,
            gap: SPACING.md,
          }}
        >
          <Button
            label="Edit Configuration"
            onPress={handleEdit}
            variant="primary"
            size="lg"
          />
          <Button
            label="Delete"
            onPress={handleDelete}
            variant="danger"
            size="lg"
          />
        </View>

        {/* Version History Section */}
        <View
          style={{
            marginHorizontal: SCREEN_PADDING,
            marginBottom: SPACING.xl,
          }}
        >
          <Button
            label={showVersions ? "Hide Version History" : "Show Version History"}
            onPress={() => setShowVersions(!showVersions)}
            variant="secondary"
            size="lg"
          />

          {showVersions && (
            <View
              style={{
                marginTop: SPACING.lg,
                borderRadius: RADIUS.md,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                padding: SPACING.lg,
              }}
            >
              <Text
                style={{
                  fontSize: TYPOGRAPHY.body.fontSize,
                  color: colors.muted,
                  textAlign: "center",
              }}
              >
                Version history and rollback features coming soon
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
