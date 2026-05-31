/**
 * Config List Screen - Main screen for viewing all configurations
 */

import { useEffect, useState, useCallback } from "react";
import {
  FlatList,
  View,
  Text,
  Pressable,
  RefreshControl,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useConfig } from "@/lib/config-context";
import { useColors } from "@/hooks/use-colors";
import { Environment } from "@/shared/types";
import * as Haptics from "expo-haptics";

const ENVIRONMENTS: Environment[] = ["dev", "staging", "prod"];
const ENV_COLORS: Record<string, string> = {
  dev: "#3B82F6",
  staging: "#F59E0B",
  prod: "#EF4444",
};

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
    <Pressable
      onPress={() => handleConfigPress(item.id)}
      style={({ pressed }) => [
        {
          backgroundColor: colors.surface,
          borderRadius: 12,
          marginHorizontal: 16,
          marginVertical: 8,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-lg font-semibold text-foreground flex-1">{item.service}</Text>
        <View
          style={{
            backgroundColor: ENV_COLORS[item.env],
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 6,
          }}
        >
          <Text className="text-xs font-semibold text-white">{item.env.toUpperCase()}</Text>
        </View>
      </View>
      <Text className="text-sm text-muted mb-2">{item.key}</Text>
      <Text className="text-sm text-foreground font-mono">
        {typeof item.value === "string" ? item.value.substring(0, 50) : String(item.value)}
        {typeof item.value === "string" && item.value.length > 50 ? "..." : ""}
      </Text>
      <Text className="text-xs text-muted mt-2">v{item.version}</Text>
    </Pressable>
  );

  return (
    <ScreenContainer className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-2">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-3xl font-bold text-foreground">Configs</Text>
          <Pressable
            onPress={handleCreateConfig}
            style={({ pressed }) => ({
              backgroundColor: colors.primary,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 8,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text className="text-white font-semibold">+ New</Text>
          </Pressable>
        </View>

        {/* Environment Switcher */}
        <View className="flex-row gap-2 mb-4">
          {ENVIRONMENTS.map((env) => (
            <Pressable
              key={env}
              onPress={() => handleEnvironmentChange(env)}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 8,
                backgroundColor:
                  state.currentEnvironment === env ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text
                className={`text-center font-semibold text-sm ${
                  state.currentEnvironment === env ? "text-white" : "text-foreground"
                }`}
              >
                {env.charAt(0).toUpperCase() + env.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Search Input */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 12,
            marginBottom: 16,
          }}
        >
          <TextInput
            placeholder="Search by service or key..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="py-3 text-foreground"
          />
        </View>
      </View>

      {/* Error Message */}
      {state.error && (
        <View className="mx-4 mb-4 p-3 bg-error rounded-lg">
          <Text className="text-white text-sm">{state.error}</Text>
        </View>
      )}

      {/* Config List */}
      {state.loading && !refreshing ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : filteredConfigs.length === 0 ? (
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-lg font-semibold text-foreground mb-2">No Configs Found</Text>
          <Text className="text-center text-muted">
            {searchQuery
              ? "Try adjusting your search"
              : "Create your first configuration to get started"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredConfigs}
          renderItem={renderConfigItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </ScreenContainer>
  );
}
