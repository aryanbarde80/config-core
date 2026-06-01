/**
 * tRPC API Routes for Config Management System
 */

import { z } from "zod";
import { router, publicProcedure } from "./_core/trpc";
import * as db from "./db";

export const appRouter = router({
  // Health check
  health: publicProcedure.query(() => ({ status: "ok" })),

  // Auth endpoints (placeholder)
  auth: router({
    logout: publicProcedure.mutation(async ({ ctx }) => {
      // Placeholder for logout - would clear session in real app
      return { success: true };
    }),
  }),

  // Config endpoints
  configs: router({
    list: publicProcedure
      .input(z.object({ env: z.string().default("dev") }))
      .query(({ input }) => {
        return db.getConfigs(input.env);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => {
        return db.getConfigById(input.id);
      }),

    create: publicProcedure
      .input(
        z.object({
          service: z.string().min(1),
          key: z.string().min(1),
          env: z.enum(["dev", "staging", "prod"]),
          value: z.any(),
        })
      )
      .mutation(({ input }) => {
        return db.createConfig(input);
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.number(),
          value: z.any(),
          reason: z.string().optional(),
        })
      )
      .mutation(({ input }) => {
        return db.updateConfig(input.id, {
          value: input.value,
          reason: input.reason,
        });
      }),

    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => {
        return db.deleteConfig(input.id);
      }),
  }),

  // Version endpoints
  versions: router({
    list: publicProcedure
      .input(z.object({ configId: z.number() }))
      .query(({ input }) => {
        return db.getVersions(input.configId);
      }),

    rollback: publicProcedure
      .input(z.object({ configId: z.number(), version: z.number() }))
      .mutation(({ input }) => {
        return db.rollbackToVersion(input.configId, input.version);
      }),
  }),

  // Audit log endpoints
  auditLogs: router({
    list: publicProcedure
      .input(z.object({ env: z.string().default("dev") }))
      .query(({ input }) => {
        return db.getAuditLogs(input.env);
      }),

    getByConfig: publicProcedure
      .input(z.object({ configId: z.number() }))
      .query(({ input }) => {
        return db.getConfigAuditLogs(input.configId);
      }),
  }),
});

// Export types for client
export type AppRouter = typeof appRouter;
