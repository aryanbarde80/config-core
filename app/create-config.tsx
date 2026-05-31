/**
 * Create Config Screen - Form for creating new configurations
 */

import { useState } from "react";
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
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useConfig } from "@/lib/config-context";
import { useColors } from "@/hooks/use-colors";
import { Environment } from "@/shared/types";
import * as Haptics from "expo-haptics";

type ValueType = "string" | "boolean" | "number";

export default function CreateConfigScreen() {
  const router = useRouter();
  const colors = useColors();
  const { state, createConfig } = useConfig();

  const [service, setService] = useState("");
  const [key, setKey] = useState("");
  const [environment, setEnvironment] = useState<Environment>("dev");
  const [valueType, setValueType] = useState<ValueType>("string");
  const [stringValue, setStringValue] = useState("");
  const [boolValue, setBoolValue] = useState(false);
  const [numberValue, setNumberValue] = useState("");
  const [loading, setLoading] = useState(false);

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

    try {
      await createConfig({
        service: service.trim(),
        key: key.trim(),
        env: environment,
        value: getValue(),
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", "Configuration created successfully");
      router.back();
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to create configuration");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 pt-4 pb-4 flex-row items-center justify-between">
          <Pressable onPress={() => router.back()}>
            <Text className="text-lg font-semibold text-primary">← Back</Text>
          </Pressable>
          <Text className="text-2xl font-bold text-foreground">Create Config</Text>
          <View className="w-12" />
        </View>

        {/* Form */}
        <View className="mx-4 gap-4 mb-6">
          {/* Service Input */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Service Name *</Text>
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
                placeholder="e.g., payment-service"
                placeholderTextColor={colors.muted}
                value={service}
                onChangeText={setService}
                className="py-3 text-foreground"
              />
            </View>
          </View>

          {/* Key Input */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Key *</Text>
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
                placeholder="e.g., enable_new_checkout"
                placeholderTextColor={colors.muted}
                value={key}
                onChangeText={setKey}
                className="py-3 text-foreground"
              />
            </View>
          </View>

          {/* Environment Selector */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Environment *</Text>
            <View className="flex-row gap-2">
              {environments.map((env) => (
                <Pressable
                  key={env}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setEnvironment(env);
                  }}
                  style={({ pressed }) => ({
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 8,
                    backgroundColor: environment === env ? colors.primary : colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Text
                    className={`text-center font-semibold text-sm ${
                      environment === env ? "text-white" : "text-foreground"
                    }`}
                  >
                    {env.charAt(0).toUpperCase() + env.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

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
            <Text className="text-sm font-semibold text-foreground mb-2">Value *</Text>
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
                  placeholder="Enter string value"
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
                  placeholder="Enter number value"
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
        </View>

        {/* Error Message */}
        {state.error && (
          <View className="mx-4 mb-4 p-3 bg-error rounded-lg">
            <Text className="text-white text-sm">{state.error}</Text>
          </View>
        )}

        {/* Create Button */}
        <View className="mx-4 mb-6">
          <Pressable
            onPress={handleCreate}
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
              <Text className="text-center text-white font-bold text-lg">Create Configuration</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
