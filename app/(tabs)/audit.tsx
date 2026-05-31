/**
 * Audit Log Screen - Redesigned with better visual hierarchy
 */

import { useEffect, useState, useCallback } from "react";
import {
  FlatList,
  View,
  Text,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { TextInput } from "@/components/text-input";
import { useConfig } from "@/lib/config-context";
import { useColors } from "@/hooks/use-colors";
import { AuditLog } from "@/shared/types";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, RADIUS, SHADOWS, COLORS } from "@/lib/design-tokens";

const ACTION_COLORS: Record<string, string> = {
  create: COLORS.success,
  update: COLORS.info,
  rollback: COLORS.warning,
  delete: COLORS.error,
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
              {item.action.toUpperCase()}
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
            {item.author}
          </Text>
          <Text
            style={{
              fontSize: TYPOGRAPHY.meta.fontSize,
              fontWeight: TYPOGRAPHY.meta.fontWeight,
              color: colors.muted,
            }}
          >
            {new Date(item.timestamp).toLocaleString()}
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
    <ScreenContainer className="flex-1 bg-background">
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
      {state.error && (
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
            {state.error}
          </Text>
        </View>
      )}

      {/* Audit Log List */}
      {state.loading && !refreshing ? (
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
    </ScreenContainer>
  );
}
