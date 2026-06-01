/**
 * Audit Log Screen - Production Ready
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
import { TextInput } from "@/components/text-input";
import { apiService } from "@/lib/api-service";
import { useColors } from "@/hooks/use-colors";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, RADIUS, SHADOWS, COLORS } from "@/lib/design-tokens";

const ACTION_COLORS: Record<string, string> = {
  create: COLORS.success,
  update: COLORS.info,
  rollback: COLORS.warning,
  delete: COLORS.error,
};

export default function AuditScreen() {
  const colors = useColors();
  const [logs, setLogs] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    try {
      setError(null);
      const data = await apiService.getAuditLogs("dev");
      setLogs(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to fetch audit logs:", err);
      setError(err.message || "Failed to load audit logs");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchLogs();
    setRefreshing(false);
  }, [fetchLogs]);

  const filteredLogs = logs.filter((log) => {
    const query = searchQuery.toLowerCase();
    return (
      log.service?.toLowerCase().includes(query) ||
      log.key?.toLowerCase().includes(query) ||
      log.author?.toLowerCase().includes(query)
    );
  });

  const renderAuditItem = ({ item }: { item: any }) => (
    <View
      style={{
        marginHorizontal: SCREEN_PADDING,
        marginVertical: SPACING.md,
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
          backgroundColor: ACTION_COLORS[item.action] || COLORS.primary,
        }}
      />

      {/* Content */}
      <View style={{ padding: SPACING.lg }}>
        {/* Header: Service + Action Badge */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: SPACING.md,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: TYPOGRAPHY.cardTitle.fontSize,
                fontWeight: TYPOGRAPHY.cardTitle.fontWeight,
                color: colors.foreground,
              }}
              numberOfLines={1}
            >
              {item.service}
            </Text>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.muted,
                marginTop: SPACING.xs,
              }}
              numberOfLines={1}
            >
              {item.key}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: ACTION_COLORS[item.action] || COLORS.primary,
              paddingHorizontal: SPACING.md,
              paddingVertical: SPACING.xs,
              borderRadius: RADIUS.full,
              marginLeft: SPACING.md,
            }}
          >
            <Text
              style={{
                fontSize: TYPOGRAPHY.meta.fontSize,
                fontWeight: "600",
                color: "#ffffff",
              }}
            >
              {item.action?.toUpperCase() || "ACTION"}
            </Text>
          </View>
        </View>

        {/* Value Changes */}
        <View
          style={{
            backgroundColor: colors.background,
            borderRadius: RADIUS.sm,
            padding: SPACING.md,
            marginBottom: SPACING.md,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <View style={{ marginBottom: SPACING.md }}>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.muted,
                marginBottom: SPACING.xs,
              }}
            >
              Old Value
            </Text>
            <Text
              style={{
                fontSize: TYPOGRAPHY.body.fontSize,
                fontWeight: "500",
                color: colors.foreground,
                fontFamily: "Courier New",
              }}
            >
              {item.oldValue ? String(item.oldValue) : "—"}
            </Text>
          </View>

          <View
            style={{
              height: 1,
              backgroundColor: colors.border,
              marginBottom: SPACING.md,
            }}
          />

          <View>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.muted,
                marginBottom: SPACING.xs,
              }}
            >
              New Value
            </Text>
            <Text
              style={{
                fontSize: TYPOGRAPHY.body.fontSize,
                fontWeight: "500",
                color: colors.foreground,
                fontFamily: "Courier New",
              }}
            >
              {String(item.newValue)}
            </Text>
          </View>
        </View>

        {/* Footer: Author + Timestamp */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: TYPOGRAPHY.meta.fontSize,
              fontWeight: TYPOGRAPHY.meta.fontWeight,
              color: colors.muted,
            }}
          >
            {item.author || "System"}
          </Text>
          <Text
            style={{
              fontSize: TYPOGRAPHY.meta.fontSize,
              fontWeight: TYPOGRAPHY.meta.fontWeight,
              color: colors.muted,
            }}
          >
            {item.timestamp
              ? new Date(item.timestamp).toLocaleString()
              : "N/A"}
          </Text>
        </View>
      </View>
    </View>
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
        {searchQuery ? "No Audit Logs Found" : "No Changes Yet"}
      </Text>
      <Text
        style={{
          fontSize: TYPOGRAPHY.body.fontSize,
          color: colors.muted,
          textAlign: "center",
          lineHeight: 20,
        }}
      >
        {searchQuery
          ? "Try adjusting your search"
          : "Configuration changes will appear here"}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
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
            marginBottom: SPACING.lg,
          }}
        >
          Audit Log
        </Text>

        {/* Search Input */}
        <TextInput
          placeholder="Search by service, key, or author..."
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

      {/* Audit Log List */}
      {loading && !refreshing ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : filteredLogs.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={filteredLogs}
          renderItem={renderAuditItem}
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
