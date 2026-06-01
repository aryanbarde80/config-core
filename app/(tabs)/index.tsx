/**
 * Home Screen - Production Dashboard
 */

import { View, Text, ScrollView, ActivityIndicator, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "expo-router";
import { Button } from "@/components/button";
import { apiService } from "@/lib/api-service";
import { useColors } from "@/hooks/use-colors";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, COLORS, RADIUS, SHADOWS } from "@/lib/design-tokens";
import * as Haptics from "expo-haptics";

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const [stats, setStats] = useState({
    totalConfigs: 0,
    environments: 0,
    recentChanges: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setError(null);
      const configs = await apiService.getConfigs("dev");
      setStats({
        totalConfigs: Array.isArray(configs) ? configs.length : 0,
        environments: 3,
        recentChanges: Array.isArray(configs) ? Math.min(configs.length, 5) : 0,
      });
    } catch (err) {
      console.error("Failed to fetch stats:", err);
      setError("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  }, [fetchStats]);

  const StatCard = ({
    label,
    value,
    icon,
  }: {
    label: string;
    value: number | string;
    icon: string;
  }) => (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: RADIUS.md,
        borderWidth: 1,
        borderColor: colors.border,
        padding: SPACING.lg,
        alignItems: "center",
        ...SHADOWS.card,
      }}
    >
      <Text
        style={{
          fontSize: 32,
          marginBottom: SPACING.md,
        }}
      >
        {icon}
      </Text>
      <Text
        style={{
          fontSize: TYPOGRAPHY.cardTitle.fontSize,
          fontWeight: TYPOGRAPHY.cardTitle.fontWeight,
          color: colors.foreground,
          marginBottom: SPACING.xs,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontSize: TYPOGRAPHY.label.fontSize,
          fontWeight: TYPOGRAPHY.label.fontWeight,
          color: colors.muted,
          textAlign: "center",
        }}
      >
        {label}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
            paddingTop: SPACING.lg,
            paddingBottom: SPACING.md,
          }}
        >
          <Text
            style={{
              fontSize: TYPOGRAPHY.screenTitle.fontSize,
              fontWeight: TYPOGRAPHY.screenTitle.fontWeight,
              color: colors.foreground,
              marginBottom: SPACING.sm,
            }}
          >
            Config Manager
          </Text>
          <Text
            style={{
              fontSize: TYPOGRAPHY.body.fontSize,
              color: colors.muted,
            }}
          >
            Manage configurations across environments
          </Text>
        </View>

        {/* Error Message */}
        {error && (
          <View
            style={{
              marginHorizontal: SCREEN_PADDING,
              marginBottom: SPACING.lg,
              paddingHorizontal: SPACING.lg,
              paddingVertical: SPACING.md,
              backgroundColor: COLORS.errorLight,
              borderRadius: RADIUS.md,
              borderWidth: 1,
              borderColor: COLORS.error,
            }}
          >
            <Text
              style={{
                fontSize: TYPOGRAPHY.body.fontSize,
                color: COLORS.error,
              }}
            >
              {error}
            </Text>
          </View>
        )}

        {/* Loading State */}
        {loading ? (
          <View
            style={{
              height: 300,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            {/* Stats Cards */}
            <View
              style={{
                paddingHorizontal: SCREEN_PADDING,
                marginBottom: SPACING.xl,
                gap: SPACING.md,
              }}
            >
              <View style={{ flexDirection: "row", gap: SPACING.md }}>
                <StatCard
                  label="Total Configs"
                  value={stats.totalConfigs}
                  icon="⚙️"
                />
                <StatCard
                  label="Environments"
                  value={stats.environments}
                  icon="🌍"
                />
              </View>
              <StatCard
                label="Recent Changes"
                value={stats.recentChanges}
                icon="📝"
              />
            </View>

            {/* Quick Actions */}
            <View
              style={{
                paddingHorizontal: SCREEN_PADDING,
                marginBottom: SPACING.xl,
              }}
            >
              <Text
                style={{
                  fontSize: TYPOGRAPHY.sectionHeader.fontSize,
                  fontWeight: TYPOGRAPHY.sectionHeader.fontWeight,
                  color: colors.foreground,
                  marginBottom: SPACING.lg,
                }}
              >
                Quick Actions
              </Text>
              <View style={{ gap: SPACING.md }}>
                <Button
                  label="View All Configurations"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push("/(tabs)/configs");
                  }}
                  variant="primary"
                  size="lg"
                />
                <Button
                  label="View Audit Log"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push("/(tabs)/audit");
                  }}
                  variant="secondary"
                  size="lg"
                />
                <Button
                  label="Create New Config"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push("/create-config");
                  }}
                  variant="secondary"
                  size="lg"
                />
              </View>
            </View>

            {/* Info Box */}
            <View
              style={{
                marginHorizontal: SCREEN_PADDING,
                marginBottom: SPACING.xl,
                paddingHorizontal: SPACING.lg,
                paddingVertical: SPACING.lg,
                backgroundColor: COLORS.infoLight,
                borderRadius: RADIUS.md,
                borderWidth: 1,
                borderColor: COLORS.info,
              }}
            >
              <Text
                style={{
                  fontSize: TYPOGRAPHY.label.fontSize,
                  fontWeight: TYPOGRAPHY.label.fontWeight,
                  color: COLORS.info,
                  marginBottom: SPACING.sm,
                }}
              >
                📌 Getting Started
              </Text>
              <Text
                style={{
                  fontSize: TYPOGRAPHY.body.fontSize,
                  color: COLORS.info,
                  lineHeight: 20,
                }}
              >
                Start by creating configurations for your services. Each configuration can be versioned and rolled back independently.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
