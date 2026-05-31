/**
 * Edit Config Screen - Form for updating configurations
 */

import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Switch,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useConfig } from "@/lib/config-context";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";

type ValueType = "string" | "boolean" | "number";

export default function EditConfigScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const { state, fetchConfigDetail, updateConfig } = useConfig();

  const [valueType, setValueType] = useState<ValueType>("string");
  const [stringValue, setStringValue] = useState("");
  const [boolValue, setBoolValue] = useState(false);
  const [numberValue, setNumberValue] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchConfigDetail(id);
    }
  }, [id]);

  useEffect(() => {
    const config = state.selectedConfig;
    if (config) {
      const valueTypeOf = typeof config.value;
      if (valueTypeOf === "boolean") {
        setValueType("boolean");
        setBoolValue(config.value as boolean);
      } else if (valueTypeOf === "number") {
        setValueType("number");
        setNumberValue(String(config.value));
      } else {
        setValueType("string");
        setStringValue(String(config.value));
      }
    }
  }, [state.selectedConfig]);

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
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);

    try {
      if (state.selectedConfig) {
        await updateConfig(state.selectedConfig.id, {
          value: getValue(),
        });

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert("Success", "Configuration updated successfully");
        router.back();
      }
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to update configuration");
    } finally {
      setLoading(false);
    }
  };

  const config = state.selectedConfig;

  if (state.loading && !config) {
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
          <Text className="text-2xl font-bold text-foreground">Edit Config</Text>
          <View className="w-12" />
        </View>

        {/* Config Info (Read-only) */}
        <View className="mx-4 mb-4 p-4 bg-surface rounded-lg border border-border">
          <View className="mb-3">
            <Text className="text-xs text-muted mb-1">Service</Text>
            <Text className="text-sm font-semibold text-foreground">{config.service}</Text>
          </View>
          <View className="mb-3">
            <Text className="text-xs text-muted mb-1">Key</Text>
            <Text className="text-sm font-semibold text-foreground">{config.key}</Text>
          </View>
          <View>
            <Text className="text-xs text-muted mb-1">Environment</Text>
            <Text className="text-sm font-semibold text-foreground">{config.env.toUpperCase()}</Text>
          </View>
        </View>

        {/* Form */}
        <View className="mx-4 gap-4 mb-6">
          {/* Value Type Selector */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Value Type *</Text>
            <View className="flex-row gap-2">
              {(["string", "boolean", "number"] as ValueType[]).map((type) => (
                <Pressable
                  key={type}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setValueType(type);
                  }}
                  style={({ pressed }) => ({
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 8,
                    backgroundColor: valueType === type ? colors.primary : colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Text
                    className={`text-center font-semibold text-xs ${
                      valueType === type ? "text-white" : "text-foreground"
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Value Input */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">New Value *</Text>
            {valueType === "string" && (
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
                  placeholder="Enter new string value"
                  placeholderTextColor={colors.muted}
                  value={stringValue}
                  onChangeText={setStringValue}
                  className="py-3 text-foreground"
                  multiline
                />
              </View>
            )}
            {valueType === "number" && (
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
                  placeholder="Enter new number value"
                  placeholderTextColor={colors.muted}
                  value={numberValue}
                  onChangeText={setNumberValue}
                  keyboardType="decimal-pad"
                  className="py-3 text-foreground"
                />
              </View>
            )}
            {valueType === "boolean" && (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: colors.border,
                  paddingHorizontal: 12,
                  paddingVertical: 12,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text className="text-foreground font-semibold">
                  {boolValue ? "Enabled" : "Disabled"}
                </Text>
                <Switch
                  value={boolValue}
                  onValueChange={(value) => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setBoolValue(value);
                  }}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              </View>
            )}
          </View>

          {/* Version Info */}
          <View className="p-3 bg-warning bg-opacity-10 rounded-lg border border-warning">
            <Text className="text-xs font-semibold text-warning mb-1">New Version</Text>
            <Text className="text-sm text-foreground">
              This update will create version {config.version + 1}
            </Text>
          </View>
        </View>

        {/* Error Message */}
        {state.error && (
          <View className="mx-4 mb-4 p-3 bg-error rounded-lg">
            <Text className="text-white text-sm">{state.error}</Text>
          </View>
        )}

        {/* Update Button */}
        <View className="mx-4 mb-6">
          <Pressable
            onPress={handleUpdate}
            disabled={loading}
            style={({ pressed }) => ({
              backgroundColor: colors.primary,
              paddingVertical: 14,
              borderRadius: 8,
              opacity: pressed || loading ? 0.8 : 1,
            })}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-center text-white font-bold text-lg">Update Configuration</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
