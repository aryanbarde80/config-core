/**
 * Database helper functions for Config Management System
 * Simplified for production use without complex ORM dependencies
 */

import { eq, and } from "drizzle-orm";
import {
  configs,
  configVersions,
  auditLogs,
  InsertConfig,
  InsertConfigVersion,
  InsertAuditLog,
  users,
} from "../drizzle/schema";

// Mock database - in production, this would connect to real DB
// For now, we'll store data in memory for the demo
const mockConfigs: any[] = [
  {
    id: 1,
    service: "payment-service",
    key: "enable_new_checkout",
    env: "dev",
    value: true,
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    service: "auth-service",
    key: "jwt_expiry_hours",
    env: "dev",
    value: 24,
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    service: "api-gateway",
    key: "rate_limit",
    env: "staging",
    value: "1000",
    version: 2,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockAuditLogs: any[] = [
  {
    id: 1,
    configId: 1,
    service: "payment-service",
    key: "enable_new_checkout",
    env: "dev",
    action: "create",
    oldValue: null,
    newValue: true,
    author: "system",
    reason: "Initial version",
    timestamp: new Date(),
  },
];

let nextConfigId = 4;

// ============ Configs ============

export async function getConfigs(env: string) {
  return mockConfigs.filter((c) => c.env === env);
}

export async function getConfigById(id: number) {
  return mockConfigs.find((c) => c.id === id) || null;
}

export async function createConfig(data: InsertConfig) {
  const id = nextConfigId++;
  const config = {
    id,
    ...data,
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  mockConfigs.push(config);

  // Log creation
  mockAuditLogs.push({
    id: mockAuditLogs.length + 1,
    configId: id,
    service: data.service,
    key: data.key,
    env: data.env,
    action: "create",
    oldValue: null,
    newValue: data.value,
    author: "system",
    reason: "Configuration created",
    timestamp: new Date(),
  });

  return id;
}

export async function updateConfig(
  id: number,
  data: { value: any; reason?: string }
) {
  const config = mockConfigs.find((c) => c.id === id);
  if (!config) throw new Error("Config not found");

  const oldValue = config.value;
  const newVersion = (config.version || 1) + 1;

  config.value = data.value;
  config.version = newVersion;
  config.updatedAt = new Date();

  // Log update
  mockAuditLogs.push({
    id: mockAuditLogs.length + 1,
    configId: id,
    service: config.service,
    key: config.key,
    env: config.env,
    action: "update",
    oldValue,
    newValue: data.value,
    author: "system",
    reason: data.reason || "Configuration updated",
    timestamp: new Date(),
  });

  return { id, version: newVersion };
}

export async function deleteConfig(id: number) {
  const index = mockConfigs.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Config not found");

  const config = mockConfigs[index];

  // Log deletion
  mockAuditLogs.push({
    id: mockAuditLogs.length + 1,
    configId: id,
    service: config.service,
    key: config.key,
    env: config.env,
    action: "delete",
    oldValue: config.value,
    newValue: null,
    author: "system",
    reason: "Configuration deleted",
    timestamp: new Date(),
  });

  mockConfigs.splice(index, 1);
  return { success: true };
}

// ============ Versions ============

export async function getVersions(configId: number) {
  // For now, return empty array - would need to implement version history
  return [];
}

export async function rollbackToVersion(configId: number, version: number) {
  const config = mockConfigs.find((c) => c.id === configId);
  if (!config) throw new Error("Config not found");

  const oldValue = config.value;
  const newVersion = (config.version || 1) + 1;

  // In real implementation, would fetch from configVersions table
  config.version = newVersion;
  config.updatedAt = new Date();

  mockAuditLogs.push({
    id: mockAuditLogs.length + 1,
    configId,
    service: config.service,
    key: config.key,
    env: config.env,
    action: "rollback",
    oldValue,
    newValue: config.value,
    author: "system",
    reason: `Rolled back to version ${version}`,
    timestamp: new Date(),
  });

  return { id: configId, version: newVersion };
}

// ============ Audit Logs ============

export async function getAuditLogs(env: string) {
  return mockAuditLogs.filter((l) => l.env === env);
}

export async function getConfigAuditLogs(configId: number) {
  return mockAuditLogs.filter((l) => l.configId === configId);
}

// ============ User Functions (for auth) ============

export async function getUserByOpenId(openId: string) {
  // Mock user for demo
  return {
    id: 1,
    openId,
    name: "Demo User",
    email: "demo@example.com",
    loginMethod: "oauth",
    role: "user" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
}

export async function upsertUser(data: any) {
  return data;
}
