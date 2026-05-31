/**
 * Config Detail Screen - View full config details and version history
 */

import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Share,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useConfig } from "@/lib/config-context";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
// import * as Clipboard from "expo-clipboard"; // Will be added after clipboard package installation

const ENV_COLORS: Record<string, string> = {
  dev: "#3B82F6",
  staging: "#F59E0B",
  prod: "#EF4444",
};

const ENV_COLORS_CONFIGS: Record<string, string> = {
  dev: "#3B82F6",
  staging: "#F59E0B",
  prod: "#EF4444",
};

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

  const handleCopyValue = async () => {
    if (config) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      // Clipboard functionality will be added after package installation
      Alert.alert("Copied", "Value: " + String(config.value));
    }
  };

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
    Alert.alert("Delete Config", "Are you sure you want to delete this configuration?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (config) {
            try {
              await deleteConfig(config.id);
              router.back();
            } catch (error) {
              Alert.alert("Error", "Failed to delete configuration");
            }
          }
        },
      },
    ]);
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (config) {
      try {
        await Share.share({
          message: `${config.service}/${config.key}: ${config.value}`,
          title: "Share Config",
        });
      } catch (error) {
        console.error("Share error:", error);
      }
    }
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
        <Text className="text-lg text-muted">Config not found</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 pt-4 pb-4 flex-row items-center justify-between">
          <Pressable onPress={() => router.back()}>
            <Text className="text-lg font-semibold text-primary">← Back</Text>
          </Pressable>
          <Text className="text-2xl font-bold text-foreground">Config Details</Text>
          <View className="w-12" />
        </View>

        {/* Config Info Card */}
        <View className="mx-4 mb-4 p-4 bg-surface rounded-lg border border-border">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-bold text-foreground">{config.service}</Text>
            <View
              style={{
                backgroundColor: ENV_COLORS[config.env],
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 6,
              }}
            >
              <Text className="text-xs font-semibold text-white">{config.env.toUpperCase()}</Text>
            </View>
          </View>

          <View className="mb-3">
            <Text className="text-xs text-muted mb-1">Key</Text>
            <Text className="text-sm font-mono text-foreground">{config.key}</Text>
          </View>

          <View className="mb-3">
            <Text className="text-xs text-muted mb-1">Current Value (v{config.version})</Text>
            <Text className="text-sm font-mono text-foreground bg-background p-2 rounded">
              {typeof config.value === "string" ? config.value : JSON.stringify(config.value)}
            </Text>
          </View>

          <View className="flex-row gap-2">
            <Pressable
              onPress={handleCopyValue}
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: colors.primary,
                paddingVertical: 10,
                borderRadius: 8,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text className="text-center text-white font-semibold">Copy Value</Text>
            </Pressable>
            <Pressable
              onPress={handleShare}
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: colors.surface,
                paddingVertical: 10,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text className="text-center text-foreground font-semibold">Share</Text>
            </Pressable>
          </View>
        </View>

        {/* Metadata */}
        <View className="mx-4 mb-4 p-4 bg-surface rounded-lg border border-border">
          <Text className="text-xs text-muted mb-2">Created</Text>
          <Text className="text-sm text-foreground mb-4">
            {new Date(config.createdAt).toLocaleString()}
          </Text>
          <Text className="text-xs text-muted mb-2">Last Updated</Text>
          <Text className="text-sm text-foreground">
            {new Date(config.updatedAt).toLocaleString()}
          </Text>
        </View>

        {/* Action Buttons */}
        <View className="mx-4 mb-4 gap-2">
          <Pressable
            onPress={handleEdit}
            style={({ pressed }) => ({
              backgroundColor: colors.primary,
              paddingVertical: 12,
              borderRadius: 8,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text className="text-center text-white font-semibold">Edit Config</Text>
          </Pressable>
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => ({
              backgroundColor: colors.error,
              paddingVertical: 12,
              borderRadius: 8,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text className="text-center text-white font-semibold">Delete Config</Text>
          </Pressable>
        </View>

        {/* Version History Toggle */}
        <View className="mx-4 mb-4">
          <Pressable
            onPress={() => setShowVersions(!showVersions)}
            style={({ pressed }) => ({
              backgroundColor: colors.surface,
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text className="text-center text-foreground font-semibold">
              {showVersions ? "Hide" : "Show"} Version History
            </Text>
          </Pressable>
        </View>

        {/* Version History */}
        {showVersions && (
          <View className="mx-4 mb-6">
            <Text className="text-lg font-bold text-foreground mb-3">Version History</Text>
            <Text className="text-sm text-muted mb-4">
              Current version: {config.version} (Latest)
            </Text>
            <View className="bg-surface rounded-lg border border-border p-4">
              <Text className="text-center text-muted">
                Version history and rollback feature coming soon
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
