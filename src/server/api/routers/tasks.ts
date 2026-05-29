import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const tasksRouter = createTRPCRouter({
    listByProject: protectedProcedure
        .input(z.object({ projectId: z.string() }))
        .query(async ({ ctx, input }) => {
            // Verify project belongs to user
            const project = await ctx.db.project.findFirst({
                where: {
                    id: input.projectId,
                    sellerId: ctx.user.id,
                },
            });

            if (!project) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Project not found",
                });
            }

            const tasks = await ctx.db.task.findMany({
                where: { projectId: input.projectId },
                orderBy: [{ status: "asc" }, { order: "asc" }],
                include: {
                    _count: {
                        select: { comments: true, timeEntries: true },
                    },
                },
            });

            return tasks;
        }),

    getById: protectedProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ ctx, input }) => {
            const task = await ctx.db.task.findFirst({
                where: { id: input.id, project: { sellerId: ctx.user.id } },
                include: {
                    project: true,
                    comments: {
                        include: { user: true },
                        orderBy: { createdAt: "desc" },
                    },
                    timeEntries: {
                        orderBy: { startTime: "desc" },
                    },
                    _count: {
                        select: { comments: true, timeEntries: true },
                    },
                },
            });

            if (!task) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Task not found",
                });
            }

            return task;
        }),

    create: protectedProcedure
        .input(
            z.object({
                projectId: z.string(),
                title: z.string().min(1).max(255),
                description: z.string().optional(),
                priority: z
                    .enum(["LOW", "MEDIUM", "HIGH", "URGENT"])
                    .default("MEDIUM"),
                estimatedMinutes: z.number().positive().optional(),
                dueDate: z.date().optional(),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            // Verify project belongs to user
            const project = await ctx.db.project.findFirst({
                where: {
                    id: input.projectId,
                    sellerId: ctx.user.id,
                },
            });

            if (!project) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Project not found",
                });
            }

            // Get next order value
            const lastTask = await ctx.db.task.findFirst({
                where: {
                    projectId: input.projectId,
                    status: "TODO",
                },
                orderBy: { order: "desc" },
            });

            const nextOrder = (lastTask?.order ?? -1) + 1;

            const task = await ctx.db.task.create({
                data: {
                    projectId: input.projectId,
                    title: input.title,
                    description: input.description,
                    priority: input.priority,
                    estimatedMinutes: input.estimatedMinutes,
                    dueDate: input.dueDate,
                    status: "TODO",
                    order: nextOrder,
                },
                include: {
                    _count: {
                        select: { comments: true, timeEntries: true },
                    },
                },
            });

            // Update project task counts
            await ctx.db.project.update({
                where: { id: input.projectId },
                data: {
                    totalTasks: { increment: 1 },
                },
            });

            return task;
        }),

    update: protectedProcedure
        .input(
            z.object({
                id: z.string(),
                title: z.string().min(1).max(255).optional(),
                description: z.string().optional(),
                priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
                estimatedMinutes: z.number().positive().optional(),
                dueDate: z.date().optional().nullable(),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const task = await ctx.db.task.findFirst({
                where: {
                    id: input.id,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!task) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Task not found",
                });
            }

            const updated = await ctx.db.task.update({
                where: { id: input.id },
                data: {
                    ...(input.title !== undefined && { title: input.title }),
                    ...(input.description !== undefined && {
                        description: input.description,
                    }),
                    ...(input.priority !== undefined && { priority: input.priority }),
                    ...(input.estimatedMinutes !== undefined && {
                        estimatedMinutes: input.estimatedMinutes,
                    }),
                    ...(input.dueDate !== undefined && { dueDate: input.dueDate }),
                },
                include: {
                    _count: {
                        select: { comments: true, timeEntries: true },
                    },
                },
            });

            return updated;
        }),

    move: protectedProcedure
        .input(
            z.object({
                id: z.string(),
                status: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "BLOCKED"]),
                order: z.number(),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const task = await ctx.db.task.findFirst({
                where: {
                    id: input.id,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!task) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Task not found",
                });
            }

            // Update task status and order
            const updated = await ctx.db.task.update({
                where: { id: input.id },
                data: {
                    status: input.status,
                    order: input.order,
                },
                include: {
                    _count: {
                        select: { comments: true, timeEntries: true },
                    },
                },
            });

            // If task moved to DONE, increment completed count
            if (input.status === "DONE" && task.status !== "DONE") {
                await ctx.db.project.update({
                    where: { id: task.projectId },
                    data: { completedTasks: { increment: 1 } },
                });
            }
            // If task moved away from DONE, decrement completed count
            else if (input.status !== "DONE" && task.status === "DONE") {
                await ctx.db.project.update({
                    where: { id: task.projectId },
                    data: { completedTasks: { decrement: 1 } },
                });
            }

            return updated;
        }),

    delete: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const task = await ctx.db.task.findFirst({
                where: {
                    id: input.id,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!task) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Task not found",
                });
            }

            await ctx.db.task.delete({
                where: { id: input.id },
            });

            // Update project task counts
            await ctx.db.project.update({
                where: { id: task.projectId },
                data: {
                    totalTasks: { decrement: 1 },
                    ...(task.status === "DONE" && {
                        completedTasks: { decrement: 1 },
                    }),
                },
            });

            return { success: true };
        }),

    addComment: protectedProcedure
        .input(
            z.object({
                taskId: z.string(),
                content: z.string().min(1),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const task = await ctx.db.task.findFirst({
                where: {
                    id: input.taskId,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!task) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Task not found",
                });
            }

            const comment = await ctx.db.comment.create({
                data: {
                    taskId: input.taskId,
                    userId: ctx.user.id,
                    content: input.content,
                },
                include: { user: true },
            });

            return comment;
        }),

    getComments: protectedProcedure
        .input(z.object({ taskId: z.string() }))
        .query(async ({ ctx, input }) => {
            const task = await ctx.db.task.findFirst({
                where: {
                    id: input.taskId,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!task) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Task not found",
                });
            }

            const comments = await ctx.db.comment.findMany({
                where: { taskId: input.taskId },
                include: { user: true },
                orderBy: { createdAt: "desc" },
            });

            return comments;
        }),

    deleteComment: protectedProcedure
        .input(z.object({ commentId: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const comment = await ctx.db.comment.findFirst({
                where: {
                    id: input.commentId,
                    userId: ctx.user.id,
                },
            });

            if (!comment) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "Cannot delete this comment",
                });
            }

            await ctx.db.comment.delete({
                where: { id: input.commentId },
            });

            return { success: true };
        }),
});
