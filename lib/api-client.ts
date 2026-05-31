/**
 * API Client for Config Management System
 * Handles all HTTP requests to the backend
 */

import axios, { AxiosInstance } from "axios";
import {
  Config,
  ConfigResponse,
  ListConfigsResponse,
  CreateConfigRequest,
  UpdateConfigRequest,
  RollbackRequest,
  AuditLog,
  Environment,
} from "@/shared/types";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://127.0.0.1:3000/api";

class ConfigAPIClient {
  private client: AxiosInstance;

  constructor(baseURL: string = API_BASE_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  /**
   * Create a new configuration
   */
  async createConfig(request: CreateConfigRequest): Promise<Config> {
    const response = await this.client.post<Config>("/configs", request);
    return response.data;
  }

  /**
   * Get a specific configuration by ID
   */
  async getConfig(id: string): Promise<ConfigResponse> {
    const response = await this.client.get<ConfigResponse>(`/configs/${id}`);
    return response.data;
  }

  /**
   * List all configurations with optional filters
   */
  async listConfigs(params?: {
    service?: string;
    env?: Environment;
    key?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ListConfigsResponse> {
    const response = await this.client.get<ListConfigsResponse>("/configs", { params });
    return response.data;
  }

  /**
   * Update a configuration (creates new version)
   */
  async updateConfig(id: string, request: UpdateConfigRequest): Promise<Config> {
    const response = await this.client.put<Config>(`/configs/${id}`, request);
    return response.data;
  }

  /**
   * Delete a configuration
   */
  async deleteConfig(id: string): Promise<void> {
    await this.client.delete(`/configs/${id}`);
  }

  /**
   * Get configuration history (versions)
   */
  async getConfigHistory(id: string): Promise<ConfigResponse> {
    const response = await this.client.get<ConfigResponse>(`/configs/${id}/history`);
    return response.data;
  }

  /**
   * Rollback configuration to a previous version
   */
  async rollbackConfig(request: RollbackRequest): Promise<Config> {
    const response = await this.client.post<Config>("/configs/rollback", request);
    return response.data;
  }

  /**
   * Get audit logs with optional filters
   */
  async getAuditLogs(params?: {
    service?: string;
    env?: Environment;
    key?: string;
    author?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ data: AuditLog[]; total: number; page: number; pageSize: number }> {
    const response = await this.client.get("/audit-logs", { params });
    return response.data;
  }

  /**
   * Get audit logs for a specific config
   */
  async getConfigAuditLogs(configId: string): Promise<AuditLog[]> {
    const response = await this.client.get<AuditLog[]>(`/configs/${configId}/audit-logs`);
    return response.data;
  }

  /**
   * Search configurations
   */
  async searchConfigs(query: string): Promise<Config[]> {
    const response = await this.client.get<Config[]>("/configs/search", {
      params: { q: query },
    });
    return response.data;
  }
}

export const configAPI = new ConfigAPIClient();
