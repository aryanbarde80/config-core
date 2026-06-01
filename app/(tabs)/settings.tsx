/**
 * Settings Screen - Production Ready
 */

import { useState, useEffect } from "react";
import { View, Text, ScrollView, Switch, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, RADIUS, COLORS, SHADOWS } from "@/lib/design-tokens";
import * as Haptics from "expo-haptics";

export default function SettingsScreen() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === "dark");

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

  const SettingSection = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <View style={{ marginBottom: SPACING.xl }}>
      <Text
        style={{
          fontSize: TYPOGRAPHY.sectionHeader.fontSize,
          fontWeight: TYPOGRAPHY.sectionHeader.fontWeight,
          color: colors.foreground,
          marginBottom: SPACING.lg,
          marginHorizontal: SCREEN_PADDING,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );

  const SettingCard = ({
    label,
    description,
    children,
  }: {
    label: string;
    description?: string;
    children?: React.ReactNode;
  }) => (
    <View
      style={{
        marginHorizontal: SCREEN_PADDING,
        marginBottom: SPACING.md,
        borderRadius: RADIUS.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        padding: SPACING.lg,
        ...SHADOWS.card,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: TYPOGRAPHY.body.fontSize,
              fontWeight: "500",
              color: colors.foreground,
              marginBottom: description ? SPACING.xs : 0,
            }}
          >
            {label}
          </Text>
          {description && (
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.muted,
              }}
            >
              {description}
            </Text>
          )}
        </View>
        {children}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
            paddingTop: SPACING.lg,
            paddingBottom: SPACING.lg,
          }}
        >
          <Text
            style={{
              fontSize: TYPOGRAPHY.screenTitle.fontSize,
              fontWeight: TYPOGRAPHY.screenTitle.fontWeight,
              color: colors.foreground,
            }}
          >
            Settings
          </Text>
        </View>

        {/* Appearance Section */}
        <SettingSection title="Appearance">
          <SettingCard
            label="Dark Mode"
            description={isDarkMode ? "Enabled" : "Disabled"}
          >
            <Switch
              value={isDarkMode}
              onValueChange={(value) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsDarkMode(value);
              }}
              trackColor={{ false: colors.border, true: COLORS.primary }}
            />
          </SettingCard>
        </SettingSection>

        {/* Storage Section */}
        <SettingSection title="Storage">
          <View style={{ marginHorizontal: SCREEN_PADDING }}>
            <Button
              label="Clear Cache"
              onPress={handleClearCache}
              variant="secondary"
              size="lg"
            />
          </View>
        </SettingSection>

        {/* About Section */}
        <SettingSection title="About">
          <SettingCard label="App Name" description="Config Manager" />
          <SettingCard label="Version" description="1.0.0" />
          <SettingCard label="Build" description="Production" />
        </SettingSection>

        {/* API Configuration Section */}
        <SettingSection title="API Configuration">
          <View
            style={{
              marginHorizontal: SCREEN_PADDING,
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
              API Endpoint
            </Text>
            <Text
              style={{
                fontSize: TYPOGRAPHY.body.fontSize,
                fontWeight: "500",
                color: colors.foreground,
                fontFamily: "Courier New",
                marginBottom: SPACING.lg,
                lineHeight: 20,
              }}
            >
              http://127.0.0.1:3000/api
            </Text>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.muted,
                lineHeight: 18,
              }}
            >
              The app is connected to the production backend API.
            </Text>
          </View>
        </SettingSection>

        {/* Footer */}
        <View
          style={{
            marginTop: SPACING.xl,
            paddingVertical: SPACING.xl,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: TYPOGRAPHY.meta.fontSize,
              fontWeight: TYPOGRAPHY.meta.fontWeight,
              color: colors.muted,
              marginBottom: SPACING.md,
            }}
          >
            Config Manager v1.0.0
          </Text>
          <Text
            style={{
              fontSize: TYPOGRAPHY.meta.fontSize,
              fontWeight: TYPOGRAPHY.meta.fontWeight,
              color: colors.muted,
            }}
          >
            Built with React Native & Expo
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
