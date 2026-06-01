/**
 * Configurations List Screen - Production Ready
 */

import { useEffect, useState, useCallback } from "react";
import {
  FlatList,
  View,
  Text,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ConfigCard } from "@/components/config-card";
import { Button } from "@/components/button";
import { TextInput } from "@/components/text-input";
import { apiService } from "@/lib/api-service";
import { useColors } from "@/hooks/use-colors";
import { Environment } from "@/shared/types";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, COLORS, RADIUS } from "@/lib/design-tokens";
import * as Haptics from "expo-haptics";

const ENVIRONMENTS: Environment[] = ["dev", "staging", "prod"];

export default function ConfigsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [configs, setConfigs] = useState<any[]>([]);
  const [currentEnv, setCurrentEnv] = useState<Environment>("dev");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConfigs = useCallback(async () => {
    try {
      setError(null);
      const data = await apiService.getConfigs(currentEnv);
      setConfigs(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to fetch configs:", err);
      setError(err.message || "Failed to load configurations");
      setConfigs([]);
    } finally {
      setLoading(false);
    }
  }, [currentEnv]);

  useEffect(() => {
    setLoading(true);
    fetchConfigs();
  }, [currentEnv]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchConfigs();
    setRefreshing(false);
  }, [fetchConfigs]);

  const filteredConfigs = configs.filter((config) => {
    const query = searchQuery.toLowerCase();
    return (
      config.service?.toLowerCase().includes(query) ||
      config.key?.toLowerCase().includes(query)
    );
  });

  const handleConfigPress = (configId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/config-detail/${configId}`);
  };

  const handleEnvironmentChange = async (env: Environment) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCurrentEnv(env);
  };

  const handleCreateConfig = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/create-config");
  };

  const renderConfigItem = ({ item }: any) => (
    <ConfigCard
      service={item.service}
      key={item.key}
      value={item.value}
      environment={item.env || currentEnv}
      version={item.version || 1}
      onPress={() => handleConfigPress(item.id)}
    />
  );

  const renderEmptyState = () => (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: SCREEN_PADDING,
      }}
    >
      <Text
        style={{
          fontSize: TYPOGRAPHY.sectionHeader.fontSize,
          fontWeight: TYPOGRAPHY.sectionHeader.fontWeight,
          color: colors.foreground,
          marginBottom: SPACING.md,
          textAlign: "center",
        }}
      >
        {searchQuery ? "No Configs Found" : "No Configurations"}
      </Text>
      <Text
        style={{
          fontSize: TYPOGRAPHY.body.fontSize,
          color: colors.muted,
          textAlign: "center",
          marginBottom: SPACING.xl,
          lineHeight: 20,
        }}
      >
        {searchQuery
          ? "Try adjusting your search"
          : "Create your first configuration to get started"}
      </Text>
      {!searchQuery && (
        <Button
          label="Create Configuration"
          onPress={handleCreateConfig}
          size="lg"
        />
      )}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header Section */}
      <View
        style={{
          paddingHorizontal: SCREEN_PADDING,
          paddingTop: SPACING.lg,
          paddingBottom: SPACING.md,
        }}
      >
        {/* Title + Primary Action */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: SPACING.xl,
          }}
        >
          <Text
            style={{
              fontSize: TYPOGRAPHY.screenTitle.fontSize,
              fontWeight: TYPOGRAPHY.screenTitle.fontWeight,
              color: colors.foreground,
            }}
          >
            Configurations
          </Text>
          <Button
            label="New"
            onPress={handleCreateConfig}
            size="sm"
            variant="primary"
          />
        </View>

        {/* Environment Tabs */}
        <View
          style={{
            flexDirection: "row",
            gap: SPACING.sm,
            marginBottom: SPACING.lg,
          }}
        >
          {ENVIRONMENTS.map((env) => (
            <Button
              key={env}
              label={env.charAt(0).toUpperCase() + env.slice(1)}
              onPress={() => handleEnvironmentChange(env)}
              variant={currentEnv === env ? "primary" : "secondary"}
              size="sm"
              style={{ flex: 1 }}
            />
          ))}
        </View>

        {/* Search Input */}
        <TextInput
          placeholder="Search configs..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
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

      {/* Config List */}
      {loading && !refreshing ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : filteredConfigs.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={filteredConfigs}
          renderItem={renderConfigItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          contentContainerStyle={{ paddingBottom: SPACING.xl }}
          scrollIndicatorInsets={{ right: 1 }}
        />
      )}
    </SafeAreaView>
  );
}
