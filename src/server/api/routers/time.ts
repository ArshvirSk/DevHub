import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const timeRouter = createTRPCRouter({
  getRunning: protectedProcedure.query(async ({ ctx }) => {
    const runningTimer = await ctx.db.timeEntry.findFirst({
      where: {
        userId: ctx.user.id,
        isRunning: true,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            client: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!runningTimer) {
      return null;
    }

    // Add task stub as requested by the components (the TimeEntry model doesn't link to Task yet)
    return {
      ...runningTimer,
      task: runningTimer.taskId
        ? { title: runningTimer.description || "Task" }
        : null,
      project: runningTimer.project || {
        name: "General",
        client: { name: "Internal" },
      },
    };
  }),

  list: protectedProcedure
    .input(
      z
        .object({
          limit: z.number().min(1).max(50).default(20),
          cursor: z.string().optional(),
          projectId: z.string().optional(),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const limit = input?.limit ?? 20;
      const cursor = input?.cursor;
      const projectId = input?.projectId;
      const startDate = input?.startDate;
      const endDate = input?.endDate;

      const where: any = {
        userId: ctx.user.id,
        isRunning: false,
      };

      if (projectId) where.projectId = projectId;

      if (startDate || endDate) {
        where.startTime = {};
        if (startDate) where.startTime.gte = startDate;
        if (endDate) where.startTime.lte = endDate;
      }

      const entries = await ctx.db.timeEntry.findMany({
        where,
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: { startTime: "desc" },
        include: {
          project: {
            select: {
              id: true,
              name: true,
              client: { select: { id: true, name: true } },
            },
          },
        },
      });

      let nextCursor: string | undefined = undefined;
      if (entries.length > limit) {
        const nextItem = entries.pop();
        nextCursor = nextItem!.id;
      }

      // Map project data to satisfy frontend expectations if project is missing
      const formattedEntries = entries.map((entry) => ({
        ...entry,
        task: entry.taskId ? { title: entry.description || "Task" } : null,
        project: entry.project || {
          name: "General",
          client: { name: "Internal" },
        },
      }));

      return {
        entries: formattedEntries,
        nextCursor,
      };
    }),

  getWeeklySummary: protectedProcedure.query(async ({ ctx }) => {
    // Calculate the start of the current week (Sunday)
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const entries = await ctx.db.timeEntry.findMany({
      where: {
        userId: ctx.user.id,
        startTime: { gte: startOfWeek },
        isRunning: false,
      },
      select: {
        duration: true,
        isBillable: true,
        hourlyRate: true,
      },
    });

    let totalSeconds = 0;
    let billableSeconds = 0;
    let projectedEarnings = 0;

    for (const entry of entries) {
      totalSeconds += entry.duration;
      if (entry.isBillable) {
        billableSeconds += entry.duration;
        // Calculate earnings using a fallback rate if none is set on the entry
        const rate = entry.hourlyRate || 5000; // Default $50/hr assumed layout
        projectedEarnings += (entry.duration / 3600) * rate;
      }
    }

    return {
      totalMinutes: Math.floor(totalSeconds / 60),
      billableMinutes: Math.floor(billableSeconds / 60),
      efficiency:
        totalSeconds > 0
          ? Math.round((billableSeconds / totalSeconds) * 100)
          : 0,
      billableAmount: projectedEarnings,
    };
  }),

  start: protectedProcedure
    .input(
      z.object({
        projectId: z.string().optional(),
        taskId: z.string().optional(),
        description: z.string().optional(),
        isBillable: z.boolean().default(true),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Stop any currently running timer
      await ctx.db.timeEntry.updateMany({
        where: { userId: ctx.user.id, isRunning: true },
        data: {
          isRunning: false,
          endTime: new Date(),
          // Basic rough calc since duration needs precise tracking
        },
      });

      // Clean up improperly stopped ones with a sweep just in case
      const stillRunning = await ctx.db.timeEntry.findMany({
        where: { userId: ctx.user.id, isRunning: true },
      });

      for (const r of stillRunning) {
        const duration =
          Math.floor((new Date().getTime() - r.startTime.getTime()) / 1000) -
          r.pausedDuration * 60;
        await ctx.db.timeEntry.update({
          where: { id: r.id },
          data: {
            isRunning: false,
            endTime: new Date(),
            duration: Math.max(0, duration),
          },
        });
      }

      return ctx.db.timeEntry.create({
        data: {
          userId: ctx.user.id,
          projectId: input.projectId,
          taskId: input.taskId,
          description: input.description,
          isBillable: input.isBillable,
          startTime: new Date(),
          isRunning: true,
        },
      });
    }),

  stop: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const timer = await ctx.db.timeEntry.findFirst({
        where: { id: input.id, userId: ctx.user.id },
      });

      if (!timer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Timer not found" });
      }

      const endTime = new Date();
      let durationSeconds = 0;

      if (timer.isRunning) {
        durationSeconds =
          Math.floor((endTime.getTime() - timer.startTime.getTime()) / 1000) -
          timer.pausedDuration * 60;
      } else {
        durationSeconds = timer.duration;
      }

      return ctx.db.timeEntry.update({
        where: { id: input.id },
        data: {
          isRunning: false,
          endTime,
          duration: Math.max(0, durationSeconds),
          pausedAt: null,
        },
      });
    }),

  pause: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const timer = await ctx.db.timeEntry.findFirst({
        where: { id: input.id, userId: ctx.user.id, isRunning: true },
      });

      if (!timer || timer.pausedAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Timer is not running or already paused",
        });
      }

      return ctx.db.timeEntry.update({
        where: { id: input.id },
        data: {
          pausedAt: new Date(),
        },
      });
    }),

  resume: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const timer = await ctx.db.timeEntry.findFirst({
        where: { id: input.id, userId: ctx.user.id, isRunning: true },
      });

      if (!timer || !timer.pausedAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Timer is not paused",
        });
      }

      const now = new Date();
      const pauseTimeMinutes = Math.floor(
        (now.getTime() - timer.pausedAt.getTime()) / 60000,
      );

      return ctx.db.timeEntry.update({
        where: { id: input.id },
        data: {
          pausedAt: null,
          pausedDuration: timer.pausedDuration + pauseTimeMinutes,
        },
      });
    }),
});
