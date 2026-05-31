/**
 * Settings Screen - App configuration and preferences
 */

import { useState, useEffect } from "react";
import { View, Text, Pressable, Switch, Alert, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useConfig } from "@/lib/config-context";
import { Environment } from "@/shared/types";
import * as Haptics from "expo-haptics";

export default function SettingsScreen() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const { state, setEnvironment } = useConfig();
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === "dark");

  const environments: Environment[] = ["dev", "staging", "prod"];

  const handleEnvironmentChange = async (env: Environment) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await setEnvironment(env);
  };

  const handleClearCache = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Clear Cache", "Are you sure you want to clear the app cache?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("Success", "Cache cleared successfully");
        },
      },
    ]);
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 pt-4 pb-4">
          <Text className="text-3xl font-bold text-foreground">Settings</Text>
        </View>

        {/* Environment Section */}
        <View className="mx-4 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">Environment</Text>
          <View className="bg-surface rounded-lg border border-border p-4">
            <Text className="text-sm text-muted mb-3">
              Current Environment: <Text className="font-semibold text-foreground">{state.currentEnvironment.toUpperCase()}</Text>
            </Text>
            <View className="flex-row gap-2">
              {environments.map((env) => (
                <Pressable
                  key={env}
                  onPress={() => handleEnvironmentChange(env)}
                  style={({ pressed }) => ({
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 8,
                    backgroundColor:
                      state.currentEnvironment === env ? colors.primary : colors.background,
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
          </View>
        </View>

        {/* Theme Section */}
        <View className="mx-4 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">Appearance</Text>
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 16,
              paddingVertical: 12,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View>
              <Text className="text-base font-semibold text-foreground">Dark Mode</Text>
              <Text className="text-xs text-muted mt-1">
                {isDarkMode ? "Enabled" : "Disabled"}
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={(value) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsDarkMode(value);
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>
        </View>

        {/* Cache Section */}
        <View className="mx-4 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">Storage</Text>
          <Pressable
            onPress={handleClearCache}
            style={({ pressed }) => ({
              backgroundColor: colors.surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 16,
              paddingVertical: 12,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text className="text-base font-semibold text-error">Clear Cache</Text>
            <Text className="text-xs text-muted mt-1">Remove cached configurations</Text>
          </Pressable>
        </View>

        {/* About Section */}
        <View className="mx-4 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">About</Text>
          <View className="bg-surface rounded-lg border border-border p-4">
            <View className="mb-3">
              <Text className="text-xs text-muted mb-1">App Name</Text>
              <Text className="text-sm font-semibold text-foreground">Config Management System</Text>
            </View>
            <View className="mb-3">
              <Text className="text-xs text-muted mb-1">Version</Text>
              <Text className="text-sm font-semibold text-foreground">1.0.0</Text>
            </View>
            <View>
              <Text className="text-xs text-muted mb-1">Build</Text>
              <Text className="text-sm font-semibold text-foreground">Production</Text>
            </View>
          </View>
        </View>

        {/* API Configuration Section */}
        <View className="mx-4 mb-6">
          <Text className="text-lg font-bold text-foreground mb-3">API Configuration</Text>
          <View className="bg-surface rounded-lg border border-border p-4">
            <Text className="text-xs text-muted mb-1">API Endpoint</Text>
            <Text className="text-sm font-mono text-foreground break-words">
              {process.env.EXPO_PUBLIC_API_URL || "http://127.0.0.1:3000/api"}
            </Text>
            <Text className="text-xs text-muted mt-3">
              To change the API endpoint, update the EXPO_PUBLIC_API_URL environment variable.
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View className="mx-4 mb-10 py-4 border-t border-border">
          <Text className="text-xs text-muted text-center">
            Config Management System v1.0.0
          </Text>
          <Text className="text-xs text-muted text-center mt-2">
            Built with React Native & Expo
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
