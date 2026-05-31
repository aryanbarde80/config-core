/**
 * Audit Log Screen - View all configuration changes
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
import { ScreenContainer } from "@/components/screen-container";
import { useConfig } from "@/lib/config-context";
import { useColors } from "@/hooks/use-colors";
import { AuditLog } from "@/shared/types";
import * as Haptics from "expo-haptics";

const ACTION_COLORS: Record<string, string> = {
  create: "#22C55E",
  update: "#3B82F6",
  rollback: "#F59E0B",
  delete: "#EF4444",
};

export default function AuditScreen() {
  const colors = useColors();
  const { state, fetchAuditLogs } = useConfig();
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAuditLogs();
  }, [state.currentEnvironment]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchAuditLogs();
    } finally {
      setRefreshing(false);
    }
  }, [fetchAuditLogs]);

  const filteredLogs = state.auditLogs.filter((log) => {
    const query = searchQuery.toLowerCase();
    return (
      log.service.toLowerCase().includes(query) ||
      log.key.toLowerCase().includes(query) ||
      log.author.toLowerCase().includes(query)
    );
  });

  const renderAuditItem = ({ item }: { item: AuditLog }) => (
    <Pressable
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
        <View className="flex-1">
          <Text className="text-lg font-semibold text-foreground">{item.service}</Text>
          <Text className="text-sm text-muted">{item.key}</Text>
        </View>
        <View
          style={{
            backgroundColor: ACTION_COLORS[item.action] || colors.primary,
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 6,
          }}
        >
          <Text className="text-xs font-semibold text-white">{item.action.toUpperCase()}</Text>
        </View>
      </View>

      <View className="mb-3 p-3 bg-background rounded">
        <Text className="text-xs text-muted mb-1">Old Value</Text>
        <Text className="text-xs font-mono text-foreground mb-2">
          {item.oldValue ? String(item.oldValue) : "—"}
        </Text>
        <Text className="text-xs text-muted mb-1">New Value</Text>
        <Text className="text-xs font-mono text-foreground">
          {String(item.newValue)}
        </Text>
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-xs text-muted">{item.author}</Text>
        <Text className="text-xs text-muted">
          {new Date(item.timestamp).toLocaleString()}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-4">
        <Text className="text-3xl font-bold text-foreground mb-4">Audit Logs</Text>

        {/* Search Input */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 12,
          }}
        >
          <TextInput
            placeholder="Search by service, key, or author..."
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

      {/* Audit Log List */}
      {state.loading && !refreshing ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : filteredLogs.length === 0 ? (
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-lg font-semibold text-foreground mb-2">No Audit Logs Found</Text>
          <Text className="text-center text-muted">
            {searchQuery ? "Try adjusting your search" : "No configuration changes yet"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredLogs}
          renderItem={renderAuditItem}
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
