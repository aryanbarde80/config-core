/**
 * Config List Screen - Redesigned with visual hierarchy
 */

import { useEffect, useState, useCallback } from "react";
import {
  FlatList,
  View,
  Text,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { ConfigCard } from "@/components/config-card";
import { Button } from "@/components/button";
import { TextInput } from "@/components/text-input";
import { useConfig } from "@/lib/config-context";
import { useColors } from "@/hooks/use-colors";
import { Environment } from "@/shared/types";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, ENVIRONMENT_COLORS } from "@/lib/design-tokens";
import * as Haptics from "expo-haptics";

const ENVIRONMENTS: Environment[] = ["dev", "staging", "prod"];

export default function ConfigsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { state, setEnvironment, fetchConfigs } = useConfig();
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchConfigs();
  }, [state.currentEnvironment]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchConfigs();
    } finally {
      setRefreshing(false);
    }
  }, [fetchConfigs]);

  const filteredConfigs = state.configs.filter((config) => {
    const query = searchQuery.toLowerCase();
    return (
      config.service.toLowerCase().includes(query) ||
      config.key.toLowerCase().includes(query)
    );
  });

  const handleConfigPress = (configId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/config-detail/${configId}`);
  };

  const handleEnvironmentChange = async (env: Environment) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await setEnvironment(env);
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
      environment={item.env}
      version={item.version}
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
    <ScreenContainer className="flex-1 bg-background">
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
              variant={state.currentEnvironment === env ? "primary" : "secondary"}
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
      {state.error && (
        <View
          style={{
            marginHorizontal: SCREEN_PADDING,
            marginBottom: SPACING.lg,
            paddingHorizontal: SPACING.lg,
            paddingVertical: SPACING.md,
            backgroundColor: ENVIRONMENT_COLORS.prod,
            borderRadius: 8,
          }}
        >
          <Text
            style={{
              fontSize: TYPOGRAPHY.body.fontSize,
              color: "#ffffff",
            }}
          >
            {state.error}
          </Text>
        </View>
      )}

      {/* Config List */}
      {state.loading && !refreshing ? (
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
    </ScreenContainer>
  );
}
