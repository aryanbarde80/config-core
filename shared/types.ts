/**
 * Shared types for Config Management System (CMS)
 * Used by both mobile app and backend API
 */

export type Environment = "dev" | "staging" | "prod";

export interface Config {
  id: string;
  service: string;
  env: Environment;
  key: string;
  value: string | boolean | number | Record<string, unknown>;
  version: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface ConfigVersion {
  version: number;
  value: string | boolean | number | Record<string, unknown>;
  timestamp: string;
  author?: string;
}

export interface AuditLog {
  id: string;
  service: string;
  key: string;
  env: Environment;
  oldValue: string | boolean | number | Record<string, unknown> | null;
  newValue: string | boolean | number | Record<string, unknown>;
  author: string;
  timestamp: string;
  action: "create" | "update" | "rollback" | "delete";
}

export interface ConfigResponse {
  data: Config;
  versions: ConfigVersion[];
  auditLogs: AuditLog[];
}

export interface ListConfigsResponse {
  data: Config[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateConfigRequest {
  service: string;
  env: Environment;
  key: string;
  value: string | boolean | number | Record<string, unknown>;
}

export interface UpdateConfigRequest {
  value: string | boolean | number | Record<string, unknown>;
}

export interface RollbackRequest {
  service: string;
  key: string;
  env: Environment;
  version: number;
}

export interface AppState {
  currentEnvironment: Environment;
  configs: Config[];
  selectedConfig: Config | null;
  auditLogs: AuditLog[];
  loading: boolean;
  error: string | null;
}
