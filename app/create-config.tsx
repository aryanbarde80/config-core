/**
 * Create Config Screen - Production Ready
 */

import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Button } from "@/components/button";
import { TextInput } from "@/components/text-input";
import { apiService } from "@/lib/api-service";
import { useColors } from "@/hooks/use-colors";
import { Environment } from "@/shared/types";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, RADIUS, COLORS } from "@/lib/design-tokens";
import * as Haptics from "expo-haptics";

type ValueType = "string" | "boolean" | "number";

export default function CreateConfigScreen() {
  const router = useRouter();
  const colors = useColors();

  const [service, setService] = useState("");
  const [key, setKey] = useState("");
  const [environment, setEnvironment] = useState<Environment>("dev");
  const [valueType, setValueType] = useState<ValueType>("string");
  const [stringValue, setStringValue] = useState("");
  const [boolValue, setBoolValue] = useState(false);
  const [numberValue, setNumberValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const environments: Environment[] = ["dev", "staging", "prod"];

  const getValue = () => {
    switch (valueType) {
      case "boolean":
        return boolValue;
      case "number":
        return numberValue ? parseFloat(numberValue) : 0;
      case "string":
      default:
        return stringValue;
    }
  };

  const handleCreate = async () => {
    if (!service.trim() || !key.trim()) {
      Alert.alert("Validation Error", "Service and Key are required");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setError(null);

    try {
      await apiService.createConfig({
        service: service.trim(),
        key: key.trim(),
        env: environment,
        value: getValue(),
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", "Configuration created successfully");
      router.back();
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const errorMsg = err.message || "Failed to create configuration";
      setError(errorMsg);
      Alert.alert("Error", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
            paddingTop: SPACING.lg,
            paddingBottom: SPACING.md,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Button
            label="← Back"
            onPress={() => router.back()}
            variant="ghost"
            size="sm"
          />
          <Text
            style={{
              fontSize: TYPOGRAPHY.screenTitle.fontSize,
              fontWeight: TYPOGRAPHY.screenTitle.fontWeight,
              color: colors.foreground,
            }}
          >
            New Config
          </Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Form */}
        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
            marginBottom: SPACING.xl,
            gap: SPACING.lg,
          }}
        >
          {/* Service Input */}
          <TextInput
            label="Service Name"
            placeholder="e.g., payment-service"
            value={service}
            onChangeText={setService}
          />

          {/* Key Input */}
          <TextInput
            label="Configuration Key"
            placeholder="e.g., enable_new_checkout"
            value={key}
            onChangeText={setKey}
          />

          {/* Environment Selector */}
          <View>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.foreground,
                marginBottom: SPACING.md,
              }}
            >
              Environment
            </Text>
            <View style={{ flexDirection: "row", gap: SPACING.sm }}>
              {environments.map((env) => (
                <Button
                  key={env}
                  label={env.charAt(0).toUpperCase() + env.slice(1)}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setEnvironment(env);
                  }}
                  variant={environment === env ? "primary" : "secondary"}
                  size="sm"
                  style={{ flex: 1 }}
                />
              ))}
            </View>
          </View>

          {/* Value Type Selector */}
          <View>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.foreground,
                marginBottom: SPACING.md,
              }}
            >
              Value Type
            </Text>
            <View style={{ flexDirection: "row", gap: SPACING.sm }}>
              {(["string", "boolean", "number"] as ValueType[]).map((type) => (
                <Button
                  key={type}
                  label={type.charAt(0).toUpperCase() + type.slice(1)}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setValueType(type);
                  }}
                  variant={valueType === type ? "primary" : "secondary"}
                  size="sm"
                  style={{ flex: 1 }}
                />
              ))}
            </View>
          </View>

          {/* Value Input */}
          <View>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.foreground,
                marginBottom: SPACING.md,
              }}
            >
              Value
            </Text>

            {valueType === "string" && (
              <TextInput
                placeholder="Enter string value"
                value={stringValue}
                onChangeText={setStringValue}
                multiline
              />
            )}

            {valueType === "number" && (
              <TextInput
                placeholder="Enter number value"
                value={numberValue}
                onChangeText={setNumberValue}
                keyboardType="decimal-pad"
              />
            )}

            {valueType === "boolean" && (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  backgroundColor: colors.surface,
                  borderRadius: RADIUS.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                  paddingHorizontal: SPACING.lg,
                  paddingVertical: SPACING.md,
                }}
              >
                <Text
                  style={{
                    fontSize: TYPOGRAPHY.body.fontSize,
                    fontWeight: "500",
                    color: colors.foreground,
                  }}
                >
                  {boolValue ? "Enabled" : "Disabled"}
                </Text>
                <Switch
                  value={boolValue}
                  onValueChange={(value) => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setBoolValue(value);
                  }}
                  trackColor={{ false: colors.border, true: COLORS.primary }}
                />
              </View>
            )}
          </View>

          {/* Info Box */}
          <View
            style={{
              backgroundColor: COLORS.infoLight,
              borderRadius: RADIUS.md,
              borderWidth: 1,
              borderColor: COLORS.info,
              padding: SPACING.lg,
            }}
          >
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: COLORS.info,
                marginBottom: SPACING.xs,
              }}
            >
              📝 New Version
            </Text>
            <Text
              style={{
                fontSize: TYPOGRAPHY.body.fontSize,
                color: COLORS.info,
                lineHeight: 20,
              }}
            >
              This configuration will be created as version 1. Future updates will create new versions.
            </Text>
          </View>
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

        {/* Create Button */}
        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
            marginBottom: SPACING.xl,
          }}
        >
          <Button
            label="Create Configuration"
            onPress={handleCreate}
            loading={loading}
            size="lg"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
