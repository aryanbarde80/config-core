/**
 * Config Detail Screen - Production Ready
 */

import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button } from "@/components/button";
import { apiService } from "@/lib/api-service";
import { useColors } from "@/hooks/use-colors";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, ENVIRONMENT_COLORS, RADIUS, SHADOWS } from "@/lib/design-tokens";
import * as Haptics from "expo-haptics";

export default function ConfigDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      if (!id) return;
      try {
        setError(null);
        const data = await apiService.getConfigById(id);
        setConfig(data);
      } catch (err: any) {
        console.error("Failed to fetch config:", err);
        setError(err.message || "Failed to load configuration");
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, [id]);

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
              await apiService.deleteConfig(config.id);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.back();
            } catch (error: any) {
              Alert.alert("Error", error.message || "Failed to delete configuration");
            }
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!config) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text
            style={{
              fontSize: TYPOGRAPHY.body.fontSize,
              color: colors.muted,
            }}
          >
            {error || "Configuration not found"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const accentColor = ENVIRONMENT_COLORS[config.env as keyof typeof ENVIRONMENT_COLORS] || ENVIRONMENT_COLORS.dev;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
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
                  {config.env?.toUpperCase() || "DEV"}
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
                Current Value (v{config.version || 1})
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
            {config.createdAt
              ? new Date(config.createdAt).toLocaleString()
              : "N/A"}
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
            {config.updatedAt
              ? new Date(config.updatedAt).toLocaleString()
              : "N/A"}
          </Text>
        </View>

        {/* Action Buttons */}
        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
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
      </ScrollView>
    </SafeAreaView>
  );
}
