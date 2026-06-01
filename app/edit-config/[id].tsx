/**
 * Edit Config Screen - Production Ready
 */

import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button } from "@/components/button";
import { TextInput } from "@/components/text-input";
import { apiService } from "@/lib/api-service";
import { useColors } from "@/hooks/use-colors";
import { SPACING, TYPOGRAPHY, SCREEN_PADDING, RADIUS, COLORS } from "@/lib/design-tokens";
import * as Haptics from "expo-haptics";

type ValueType = "string" | "boolean" | "number";

export default function EditConfigScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();

  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [valueType, setValueType] = useState<ValueType>("string");
  const [stringValue, setStringValue] = useState("");
  const [boolValue, setBoolValue] = useState(false);
  const [numberValue, setNumberValue] = useState("");

  useEffect(() => {
    const fetchConfig = async () => {
      if (!id) return;
      try {
        setError(null);
        const data = await apiService.getConfigById(id);
        setConfig(data as any);

        // Set initial values based on type
        if (data && typeof (data as any).value === "boolean") {
          setValueType("boolean");
          setBoolValue((data as any).value);
        } else if (data && typeof (data as any).value === "number") {
          setValueType("number");
          setNumberValue(String((data as any).value));
        } else {
          setValueType("string");
          setStringValue(String((data as any).value));
        }
      } catch (err: any) {
        console.error("Failed to fetch config:", err);
        setError(err.message || "Failed to load configuration");
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, [id]);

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

  const handleUpdate = async () => {
    if (!config) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setUpdating(true);
    setError(null);

    try {
      await apiService.updateConfig(config.id, {
        value: getValue(),
        reason: "Updated via mobile app",
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", "Configuration updated successfully");
      router.back();
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const errorMsg = err.message || "Failed to update configuration";
      setError(errorMsg);
      Alert.alert("Error", errorMsg);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!config) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text
            style={{
              fontSize: TYPOGRAPHY.body.fontSize,
              color: colors.muted,
            }}
          >
            {error || "Configuration not found"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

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
            Edit Config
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
          {/* Service (Read-only) */}
          <View>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.muted,
                marginBottom: SPACING.md,
              }}
            >
              Service
            </Text>
            <View
              style={{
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
                {config.service}
              </Text>
            </View>
          </View>

          {/* Key (Read-only) */}
          <View>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.muted,
                marginBottom: SPACING.md,
              }}
            >
              Key
            </Text>
            <View
              style={{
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
                  fontFamily: "Courier New",
                }}
              >
                {config.key}
              </Text>
            </View>
          </View>

          {/* Value Type Selector */}
          <View>
            <Text
              style={{
                fontSize: TYPOGRAPHY.label.fontSize,
                fontWeight: TYPOGRAPHY.label.fontWeight,
                color: colors.muted,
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
                color: colors.muted,
                marginBottom: SPACING.md,
              }}
            >
              New Value
            </Text>

            {valueType === "string" && (
              <TextInput
                placeholder="Enter new string value"
                value={stringValue}
                onChangeText={setStringValue}
                multiline
              />
            )}

            {valueType === "number" && (
              <TextInput
                placeholder="Enter new number value"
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
              This update will create a new version (v{(config.version || 1) + 1}). Previous versions can be rolled back.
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

        {/* Update Button */}
        <View
          style={{
            paddingHorizontal: SCREEN_PADDING,
            marginBottom: SPACING.xl,
          }}
        >
          <Button
            label="Update Configuration"
            onPress={handleUpdate}
            loading={updating}
            size="lg"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
