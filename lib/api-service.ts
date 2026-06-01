/**
 * Production API Service
 * Wrapper around tRPC for easier use in non-hook contexts
 */

import axios from "axios";

// Hardcoded backend URL for direct HTTP calls
const API_BASE_URL = "http://127.0.0.1:3000/api/trpc";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Helper to make tRPC calls
async function trpcCall<T>(procedure: string, input?: any): Promise<T> {
  try {
    const response = await client.post(procedure, { json: input });
    return response.data.result.data;
  } catch (error: any) {
    console.error(`tRPC call failed for ${procedure}:`, error.message);
    throw new Error(`Failed to call ${procedure}: ${error.message}`);
  }
}

class ApiService {
  // Config endpoints
  async getConfigs(environment: string) {
    try {
      const result = await trpcCall("configs.list", { env: environment });
      return result || [];
    } catch (error) {
      console.error("Failed to fetch configs:", error);
      throw error;
    }
  }

  async getConfigById(id: string) {
    try {
      const result = await trpcCall("configs.getById", { id: parseInt(id) });
      return result;
    } catch (error) {
      console.error("Failed to fetch config:", error);
      throw error;
    }
  }

  async createConfig(data: {
    service: string;
    key: string;
    env: string;
    value: any;
  }) {
    try {
      const result = await trpcCall("configs.create", {
        service: data.service,
        key: data.key,
        env: data.env,
        value: data.value,
      });
      return result;
    } catch (error) {
      console.error("Failed to create config:", error);
      throw error;
    }
  }

  async updateConfig(
    id: string,
    data: { value: any; reason?: string }
  ) {
    try {
      const result = await trpcCall("configs.update", {
        id: parseInt(id),
        value: data.value,
        reason: data.reason,
      });
      return result;
    } catch (error) {
      console.error("Failed to update config:", error);
      throw error;
    }
  }

  async deleteConfig(id: string) {
    try {
      const result = await trpcCall("configs.delete", { id: parseInt(id) });
      return result;
    } catch (error) {
      console.error("Failed to delete config:", error);
      throw error;
    }
  }

  // Audit log endpoints
  async getAuditLogs(environment: string) {
    try {
      const result = await trpcCall("auditLogs.list", { env: environment });
      return result || [];
    } catch (error) {
      console.error("Failed to fetch audit logs:", error);
      throw error;
    }
  }

  // Version endpoints
  async getVersions(configId: string) {
    try {
      const result = await trpcCall("versions.list", { configId: parseInt(configId) });
      return result || [];
    } catch (error) {
      console.error("Failed to fetch versions:", error);
      throw error;
    }
  }

  async rollbackToVersion(configId: string, versionId: string) {
    try {
      const result = await trpcCall("versions.rollback", {
        configId: parseInt(configId),
        version: parseInt(versionId),
      });
      return result;
    } catch (error) {
      console.error("Failed to rollback:", error);
      throw error;
    }
  }
}

export const apiService = new ApiService();
