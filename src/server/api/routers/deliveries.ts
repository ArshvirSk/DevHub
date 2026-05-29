import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const deliveriesRouter = createTRPCRouter({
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

            const deliveries = await ctx.db.projectDelivery.findMany({
                where: { projectId: input.projectId },
                orderBy: { submittedAt: "desc" },
                include: {
                    milestone: true,
                    _count: {
                        select: { revisions: true, comments: true },
                    },
                },
            });

            return deliveries;
        }),

    getById: protectedProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ ctx, input }) => {
            const delivery = await ctx.db.projectDelivery.findFirst({
                where: { id: input.id, project: { sellerId: ctx.user.id } },
                include: {
                    project: true,
                    milestone: true,
                    revisions: {
                        include: {
                            comments: {
                                include: { author: true },
                                orderBy: { createdAt: "desc" },
                            },
                        },
                        orderBy: { createdAt: "desc" },
                    },
                    comments: {
                        include: { author: true },
                        orderBy: { createdAt: "desc" },
                    },
                    _count: {
                        select: { revisions: true, comments: true },
                    },
                },
            });

            if (!delivery) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Delivery not found",
                });
            }

            return delivery;
        }),

    create: protectedProcedure
        .input(
            z.object({
                projectId: z.string(),
                title: z.string().min(1),
                description: z.string().optional(),
                milestoneId: z.string().optional(),
                previewUrl: z.string().url().optional(),
                liveUrl: z.string().url().optional(),
                files: z
                    .array(
                        z.object({
                            name: z.string(),
                            url: z.string().url(),
                            size: z.number(),
                            type: z.string(),
                        }),
                    )
                    .optional(),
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

            // Verify milestone if provided
            if (input.milestoneId) {
                const milestone = await ctx.db.milestone.findFirst({
                    where: {
                        id: input.milestoneId,
                        projectId: input.projectId,
                    },
                });

                if (!milestone) {
                    throw new TRPCError({
                        code: "NOT_FOUND",
                        message: "Milestone not found",
                    });
                }
            }

            const delivery = await ctx.db.projectDelivery.create({
                data: {
                    projectId: input.projectId,
                    title: input.title,
                    description: input.description,
                    milestoneId: input.milestoneId,
                    previewUrl: input.previewUrl,
                    files: input.files ? JSON.stringify(input.files) : undefined,
                    status: "SUBMITTED",
                },
                include: {
                    milestone: true,
                    _count: {
                        select: { revisions: true, comments: true },
                    },
                },
            });

            return delivery;
        }),

    updateStatus: protectedProcedure
        .input(
            z.object({
                id: z.string(),
                status: z.enum([
                    "SUBMITTED",
                    "UNDER_REVIEW",
                    "REVISION_REQUESTED",
                    "APPROVED",
                    "COMPLETED",
                    "REJECTED",
                ]),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const delivery = await ctx.db.projectDelivery.findFirst({
                where: {
                    id: input.id,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!delivery) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Delivery not found",
                });
            }

            const updated = await ctx.db.projectDelivery.update({
                where: { id: input.id },
                data: { status: input.status },
                include: {
                    milestone: true,
                    _count: {
                        select: { revisions: true, comments: true },
                    },
                },
            });

            return updated;
        }),

    addComment: protectedProcedure
        .input(
            z.object({
                deliveryId: z.string(),
                content: z.string().min(1),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const delivery = await ctx.db.projectDelivery.findFirst({
                where: {
                    id: input.deliveryId,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!delivery) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Delivery not found",
                });
            }

            const comment = await ctx.db.projectDeliveryComment.create({
                data: {
                    deliveryId: input.deliveryId,
                    authorId: ctx.user.id,
                    content: input.content,
                },
                include: { author: true },
            });

            return comment;
        }),

    // REVISIONS

    createRevision: protectedProcedure
        .input(
            z.object({
                deliveryId: z.string(),
                title: z.string().min(1),
                description: z.string().min(1),
                priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
                screenshotUrl: z.string().url().optional(),
                pageUrl: z.string().url().optional(),
                elementSelector: z.string().optional(),
                annotations: z
                    .array(
                        z.object({
                            x: z.number(),
                            y: z.number(),
                            color: z.string(),
                            text: z.string().optional(),
                            type: z.enum(["circle", "arrow", "text", "highlight"]),
                        }),
                    )
                    .optional(),
                coordinates: z
                    .object({
                        x: z.number(),
                        y: z.number(),
                        width: z.number(),
                        height: z.number(),
                    })
                    .optional(),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const delivery = await ctx.db.projectDelivery.findFirst({
                where: {
                    id: input.deliveryId,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!delivery) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Delivery not found",
                });
            }

            const revision = await ctx.db.projectRevision.create({
                data: {
                    deliveryId: input.deliveryId,
                    title: input.title,
                    description: input.description,
                    priority: input.priority,
                    screenshotUrl: input.screenshotUrl,
                    pageUrl: input.pageUrl,
                    elementSelector: input.elementSelector,
                    annotations: input.annotations ? JSON.stringify(input.annotations) : undefined,
                    coordinates: input.coordinates ? JSON.stringify(input.coordinates) : undefined,
                    status: "PENDING",
                },
                include: {
                    comments: {
                        include: { author: true },
                    },
                },
            });

            // Update delivery status
            await ctx.db.projectDelivery.update({
                where: { id: input.deliveryId },
                data: { status: "REVISION_REQUESTED" },
            });

            return revision;
        }),

    getRevisions: protectedProcedure
        .input(z.object({ deliveryId: z.string() }))
        .query(async ({ ctx, input }) => {
            const delivery = await ctx.db.projectDelivery.findFirst({
                where: {
                    id: input.deliveryId,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!delivery) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Delivery not found",
                });
            }

            const revisions = await ctx.db.projectRevision.findMany({
                where: { deliveryId: input.deliveryId },
                include: {
                    comments: {
                        include: { author: true },
                        orderBy: { createdAt: "desc" },
                    },
                },
                orderBy: { createdAt: "desc" },
            });

            return revisions;
        }),

    updateRevisionStatus: protectedProcedure
        .input(
            z.object({
                revisionId: z.string(),
                status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "DECLINED"]),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const revision = await ctx.db.projectRevision.findFirst({
                where: {
                    id: input.revisionId,
                    delivery: {
                        project: { sellerId: ctx.user.id },
                    },
                },
            });

            if (!revision) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Revision not found",
                });
            }

            const updated = await ctx.db.projectRevision.update({
                where: { id: input.revisionId },
                data: {
                    status: input.status,
                    ...(input.status === "COMPLETED" && { resolvedAt: new Date() }),
                },
                include: {
                    comments: {
                        include: { author: true },
                    },
                },
            });

            return updated;
        }),

    respondToRevision: protectedProcedure
        .input(
            z.object({
                revisionId: z.string(),
                response: z.string().min(1),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const revision = await ctx.db.projectRevision.findFirst({
                where: {
                    id: input.revisionId,
                    delivery: {
                        project: { sellerId: ctx.user.id },
                    },
                },
            });

            if (!revision) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Revision not found",
                });
            }

            const updated = await ctx.db.projectRevision.update({
                where: { id: input.revisionId },
                data: {
                    sellerResponse: input.response,
                    respondedAt: new Date(),
                    status: "IN_PROGRESS",
                },
                include: {
                    comments: {
                        include: { author: true },
                    },
                },
            });

            return updated;
        }),

    addRevisionComment: protectedProcedure
        .input(
            z.object({
                revisionId: z.string(),
                content: z.string().min(1),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const revision = await ctx.db.projectRevision.findFirst({
                where: {
                    id: input.revisionId,
                    delivery: {
                        project: { sellerId: ctx.user.id },
                    },
                },
            });

            if (!revision) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Revision not found",
                });
            }

            const comment = await ctx.db.projectRevisionComment.create({
                data: {
                    revisionId: input.revisionId,
                    authorId: ctx.user.id,
                    content: input.content,
                },
                include: { author: true },
            });

            return comment;
        }),

    approveDelivery: protectedProcedure
        .input(
            z.object({
                deliveryId: z.string(),
                feedback: z.string().optional(),
            }),
        )
        .mutation(async ({ ctx, input }) => {
            const delivery = await ctx.db.projectDelivery.findFirst({
                where: {
                    id: input.deliveryId,
                    project: { sellerId: ctx.user.id },
                },
            });

            if (!delivery) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Delivery not found",
                });
            }

            const updated = await ctx.db.projectDelivery.update({
                where: { id: input.deliveryId },
                data: {
                    status: "APPROVED",
                    clientApprovedAt: new Date(),
                    clientFeedback: input.feedback,
                },
                include: {
                    milestone: true,
                    _count: {
                        select: { revisions: true, comments: true },
                    },
                },
            });

            return updated;
        }),
});
