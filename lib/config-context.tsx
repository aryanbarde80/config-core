/**
 * Config Context - Global state management for CMS
 * Manages configs, audit logs, and environment selection
 */

import React, { createContext, useContext, useReducer, useCallback, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Config, AuditLog, Environment, AppState } from "@/shared/types";
import { configAPI } from "./api-client";

type ConfigAction =
  | { type: "SET_ENVIRONMENT"; payload: Environment }
  | { type: "SET_CONFIGS"; payload: Config[] }
  | { type: "SET_SELECTED_CONFIG"; payload: Config | null }
  | { type: "SET_AUDIT_LOGS"; payload: AuditLog[] }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "ADD_CONFIG"; payload: Config }
  | { type: "UPDATE_CONFIG"; payload: Config }
  | { type: "DELETE_CONFIG"; payload: string }
  | { type: "RESET" };

const initialState: AppState = {
  currentEnvironment: "dev",
  configs: [],
  selectedConfig: null,
  auditLogs: [],
  loading: false,
  error: null,
};

function configReducer(state: AppState, action: ConfigAction): AppState {
  switch (action.type) {
    case "SET_ENVIRONMENT":
      return { ...state, currentEnvironment: action.payload };
    case "SET_CONFIGS":
      return { ...state, configs: action.payload };
    case "SET_SELECTED_CONFIG":
      return { ...state, selectedConfig: action.payload };
    case "SET_AUDIT_LOGS":
      return { ...state, auditLogs: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "ADD_CONFIG":
      return { ...state, configs: [...state.configs, action.payload] };
    case "UPDATE_CONFIG":
      return {
        ...state,
        configs: state.configs.map((c) => (c.id === action.payload.id ? action.payload : c)),
        selectedConfig:
          state.selectedConfig?.id === action.payload.id ? action.payload : state.selectedConfig,
      };
    case "DELETE_CONFIG":
      return {
        ...state,
        configs: state.configs.filter((c) => c.id !== action.payload),
        selectedConfig: state.selectedConfig?.id === action.payload ? null : state.selectedConfig,
      };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

interface ConfigContextType {
  state: AppState;
  setEnvironment: (env: Environment) => Promise<void>;
  fetchConfigs: () => Promise<void>;
  fetchConfigDetail: (id: string) => Promise<void>;
  createConfig: (data: any) => Promise<void>;
  updateConfig: (id: string, data: any) => Promise<void>;
  deleteConfig: (id: string) => Promise<void>;
  rollbackConfig: (service: string, key: string, env: Environment, version: number) => Promise<void>;
  fetchAuditLogs: () => Promise<void>;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export function ConfigProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(configReducer, initialState);

  // Load environment preference on mount
  useEffect(() => {
    const loadEnvironment = async () => {
      try {
        const saved = await AsyncStorage.getItem("cms_environment");
        if (saved) {
          dispatch({ type: "SET_ENVIRONMENT", payload: saved as Environment });
        }
      } catch (error) {
        console.error("Failed to load environment preference:", error);
      }
    };
    loadEnvironment();
  }, []);

  const setEnvironment = useCallback(
    async (env: Environment) => {
      dispatch({ type: "SET_ENVIRONMENT", payload: env });
      try {
        await AsyncStorage.setItem("cms_environment", env);
      } catch (error) {
        console.error("Failed to save environment preference:", error);
      }
    },
    []
  );

  const fetchConfigs = useCallback(async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      const response = await configAPI.listConfigs({
        env: state.currentEnvironment,
        pageSize: 100,
      });
      dispatch({ type: "SET_CONFIGS", payload: response.data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch configs";
      dispatch({ type: "SET_ERROR", payload: message });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, [state.currentEnvironment]);

  const fetchConfigDetail = useCallback(async (id: string) => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      const response = await configAPI.getConfig(id);
      dispatch({ type: "SET_SELECTED_CONFIG", payload: response.data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch config";
      dispatch({ type: "SET_ERROR", payload: message });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const createConfig = useCallback(async (data: any) => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      const newConfig = await configAPI.createConfig(data);
      dispatch({ type: "ADD_CONFIG", payload: newConfig });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create config";
      dispatch({ type: "SET_ERROR", payload: message });
      throw error;
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const updateConfig = useCallback(async (id: string, data: any) => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      const updated = await configAPI.updateConfig(id, data);
      dispatch({ type: "UPDATE_CONFIG", payload: updated });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update config";
      dispatch({ type: "SET_ERROR", payload: message });
      throw error;
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const deleteConfig = useCallback(async (id: string) => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      await configAPI.deleteConfig(id);
      dispatch({ type: "DELETE_CONFIG", payload: id });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete config";
      dispatch({ type: "SET_ERROR", payload: message });
      throw error;
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const rollbackConfig = useCallback(
    async (service: string, key: string, env: Environment, version: number) => {
      dispatch({ type: "SET_LOADING", payload: true });
      dispatch({ type: "SET_ERROR", payload: null });
      try {
        const updated = await configAPI.rollbackConfig({
          service,
          key,
          env,
          version,
        });
        dispatch({ type: "UPDATE_CONFIG", payload: updated });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to rollback config";
        dispatch({ type: "SET_ERROR", payload: message });
        throw error;
      } finally {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    },
    []
  );

  const fetchAuditLogs = useCallback(async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      const response = await configAPI.getAuditLogs({
        env: state.currentEnvironment,
        pageSize: 100,
      });
      dispatch({ type: "SET_AUDIT_LOGS", payload: response.data });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch audit logs";
      dispatch({ type: "SET_ERROR", payload: message });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, [state.currentEnvironment]);

  const value: ConfigContextType = {
    state,
    setEnvironment,
    fetchConfigs,
    fetchConfigDetail,
    createConfig,
    updateConfig,
    deleteConfig,
    rollbackConfig,
    fetchAuditLogs,
  };

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used within ConfigProvider");
  }
  return context;
}
