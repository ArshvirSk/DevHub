import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const projectsRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z
        .object({
          search: z.string().optional(),
          status: z
            .enum([
              "PLANNING",
              "IN_PROGRESS",
              "REVIEW",
              "DELIVERED",
              "COMPLETED",
              "ON_HOLD",
              "CANCELLED",
            ])
            .optional(),
          clientId: z.string().optional(),
          limit: z.number().min(1).max(50).default(20),
          cursor: z.string().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const limit = input?.limit ?? 20;
      const search = input?.search;
      const status = input?.status;
      const clientId = input?.clientId;
      const cursor = input?.cursor;

      const where: any = {
        sellerId: ctx.user.id,
      };

      if (status) where.status = status;
      if (clientId) where.clientId = clientId;
      if (search) {
        where.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ];
      }

      const projects = await ctx.db.project.findMany({
        where,
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: { createdAt: "desc" },
        include: {
          client: {
            select: { id: true, name: true, company: true },
          },
          _count: {
            select: { timeEntries: true, invoices: true },
          },
        },
      });

      let nextCursor: string | undefined = undefined;
      if (projects.length > limit) {
        const nextItem = projects.pop();
        nextCursor = nextItem!.id;
      }

      return {
        projects,
        nextCursor,
      };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.db.project.findFirst({
        where: { id: input.id, sellerId: ctx.user.id },
        include: {
          client: true,
          milestones: {
            orderBy: { dueDate: "asc" },
          },
          timeEntries: {
            orderBy: { startTime: "desc" },
            take: 5,
          },
          invoices: {
            orderBy: { createdAt: "desc" },
            take: 5,
          },
        },
      });

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found",
        });
      }

      return project;
    }),

  getStats: protectedProcedure.query(async ({ ctx }) => {
    const [totalProjects, activeProjects, completedProjects] =
      await Promise.all([
        ctx.db.project.count({ where: { sellerId: ctx.user.id } }),
        ctx.db.project.count({
          where: {
            sellerId: ctx.user.id,
            status: { in: ["IN_PROGRESS", "REVIEW"] },
          },
        }),
        ctx.db.project.count({
          where: { sellerId: ctx.user.id, status: "COMPLETED" },
        }),
      ]);

    return {
      totalProjects: totalProjects,
      activeProjects: activeProjects,
      completedProjects: completedProjects,
      projectsOnTrack: activeProjects, // Simplified for now
    };
  }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2),
        description: z.string().optional(),
        clientId: z.string(),
        type: z
          .enum([
            "WEB_APP",
            "MOBILE_APP",
            "WEBSITE",
            "API",
            "CONSULTING",
            "MAINTENANCE",
            "OTHER",
          ])
          .default("OTHER"),
        status: z
          .enum([
            "PLANNING",
            "IN_PROGRESS",
            "REVIEW",
            "DELIVERED",
            "COMPLETED",
            "ON_HOLD",
            "CANCELLED",
          ])
          .default("PLANNING"),
        priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
        billingType: z
          .enum(["FIXED", "HOURLY", "RETAINER", "MILESTONE"])
          .default("FIXED"),
        budget: z.number().optional(),
        startDate: z.date().optional(),
        deadline: z.date().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Verify client belongs to user
      const client = await ctx.db.client.findFirst({
        where: { id: input.clientId, sellerId: ctx.user.id },
      });

      if (!client) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Invalid client" });
      }

      return ctx.db.project.create({
        data: {
          sellerId: ctx.user.id,
          clientId: input.clientId,
          name: input.name,
          description: input.description,
          type: input.type,
          status: input.status,
          priority: input.priority,
          billingType: input.billingType,
          budget: input.budget,
          startDate: input.startDate,
          deadline: input.deadline,
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(2).optional(),
        description: z.string().optional(),
        type: z
          .enum([
            "WEB_APP",
            "MOBILE_APP",
            "WEBSITE",
            "API",
            "CONSULTING",
            "MAINTENANCE",
            "OTHER",
          ])
          .optional(),
        status: z
          .enum([
            "PLANNING",
            "IN_PROGRESS",
            "REVIEW",
            "DELIVERED",
            "COMPLETED",
            "ON_HOLD",
            "CANCELLED",
          ])
          .optional(),
        priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
        billingType: z
          .enum(["FIXED", "HOURLY", "RETAINER", "MILESTONE"])
          .optional(),
        budget: z.number().optional(),
        progress: z.number().min(0).max(100).optional(),
        startDate: z.date().optional(),
        deadline: z.date().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.db.project.findFirst({
        where: { id: input.id, sellerId: ctx.user.id },
      });

      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found",
        });
      }

      const { id, ...data } = input;

      return ctx.db.project.update({
        where: { id },
        data,
      });
    }),
});
