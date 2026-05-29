import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const clientsRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z
        .object({
          search: z.string().optional(),
          status: z
            .enum(["ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"])
            .optional(),
          limit: z.number().min(1).max(50).default(20),
          cursor: z.string().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const limit = input?.limit ?? 20;
      const search = input?.search;
      const status = input?.status;
      const cursor = input?.cursor;

      const where: any = {
        sellerId: ctx.user.id,
      };

      if (status) where.status = status;
      if (search) {
        where.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { company: { contains: search, mode: "insensitive" } },
        ];
      }

      const clients = await ctx.db.client.findMany({
        where,
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { projects: true, invoices: true },
          },
        },
      });

      let nextCursor: string | undefined = undefined;
      if (clients.length > limit) {
        const nextItem = clients.pop();
        nextCursor = nextItem!.id;
      }

      return {
        clients,
        nextCursor,
      };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const client = await ctx.db.client.findFirst({
        where: { id: input.id, sellerId: ctx.user.id },
        include: {
          projects: {
            orderBy: { createdAt: "desc" },
            take: 5,
          },
          invoices: {
            orderBy: { createdAt: "desc" },
            take: 5,
          },
          _count: {
            select: { projects: true, invoices: true },
          },
        },
      });

      if (!client) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Client not found",
        });
      }

      return client;
    }),

  getStats: protectedProcedure.query(async ({ ctx }) => {
    const [totalClients, activeClients, completedProjects] = await Promise.all([
      ctx.db.client.count({ where: { sellerId: ctx.user.id } }),
      ctx.db.client.count({
        where: { sellerId: ctx.user.id, status: "ACTIVE" },
      }),
      ctx.db.project.count({
        where: { sellerId: ctx.user.id, status: "COMPLETED" },
      }),
    ]);

    return {
      totalClients: totalClients,
      activeClients: activeClients,
      completedProjects,
      totalRevenue: 0, // Simplified for now
    };
  }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2),
        email: z.string().email(),
        company: z.string().optional(),
        phone: z.string().optional(),
        website: z.string().optional(),
        address: z.string().optional(),
        billingType: z
          .enum(["HOURLY", "PROJECT", "RETAINER"])
          .default("HOURLY"),
        hourlyRate: z.number().optional(),
        notes: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.client.create({
        data: {
          sellerId: ctx.user.id,
          name: input.name,
          email: input.email,
          company: input.company,
          phone: input.phone,
          website: input.website,
          address: input.address,
          billingType: input.billingType,
          hourlyRate: input.hourlyRate,
          notes: input.notes,
          status: "ACTIVE",
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(2).optional(),
        email: z.string().email().optional(),
        company: z.string().optional(),
        phone: z.string().optional(),
        website: z.string().optional(),
        address: z.string().optional(),
        billingType: z.enum(["HOURLY", "PROJECT", "RETAINER"]).optional(),
        hourlyRate: z.number().optional(),
        notes: z.string().optional(),
        status: z
          .enum(["ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"])
          .optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const client = await ctx.db.client.findFirst({
        where: { id: input.id, sellerId: ctx.user.id },
      });

      if (!client) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Client not found" });
      }

      const { id, ...data } = input;

      return ctx.db.client.update({
        where: { id },
        data,
      });
    }),
});
