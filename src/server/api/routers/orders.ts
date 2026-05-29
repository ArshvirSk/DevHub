import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const ordersRouter = createTRPCRouter({
    // Create an order (buyer purchases a listing)
    create: protectedProcedure
        .input(
            z.object({
                listingId: z.string(),
                packageName: z.string().optional(),
                requirements: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const listing = await ctx.db.listing.findUnique({
                where: { id: input.listingId },
                include: { seller: true },
            });

            if (!listing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Listing not found" });
            }

            if (!listing.isActive || listing.status !== "ACTIVE") {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "This listing is not available",
                });
            }

            if (listing.sellerId === ctx.user.id) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "You cannot purchase your own listing",
                });
            }

            // Calculate pricing
            let price = listing.price;
            let deliveryDays = listing.deliveryDays;
            let revisions = listing.revisions;

            // If package selected, use package pricing
            if (input.packageName && listing.packages) {
                const packages = listing.packages as any[];
                const selectedPackage = packages.find(
                    (p) => p.name === input.packageName
                );
                if (selectedPackage) {
                    price = selectedPackage.price;
                    deliveryDays = selectedPackage.deliveryDays;
                    revisions = selectedPackage.revisions;
                }
            }

            // Platform fee (10%)
            const platformFee = Math.round(price * 0.1);
            const sellerEarnings = price - platformFee;

            // Generate order number
            const orderNumber = `ORD-${nanoid(8).toUpperCase()}`;

            // Calculate deadline
            const deadline = new Date();
            deadline.setDate(deadline.getDate() + deliveryDays);

            const order = await ctx.db.order.create({
                data: {
                    orderNumber,
                    buyerId: ctx.user.id,
                    sellerId: listing.sellerId,
                    listingId: listing.id,
                    packageName: input.packageName,
                    title: listing.title,
                    description: listing.shortDescription || listing.description,
                    requirements: input.requirements,
                    amount: price,
                    platformFee,
                    sellerEarnings,
                    deliveryDays,
                    revisions,
                    deadline,
                    status: input.requirements ? "REQUIREMENTS_SUBMITTED" : "PENDING_REQUIREMENTS",
                    paymentStatus: "PENDING", // Will be updated after payment
                },
            });

            // Update listing order count
            await ctx.db.listing.update({
                where: { id: listing.id },
                data: { orderCount: { increment: 1 } },
            });

            // Create notifications
            await ctx.db.notification.create({
                data: {
                    userId: listing.sellerId,
                    type: "NEW_ORDER",
                    title: "New Order Received!",
                    message: `You have a new order for "${listing.title}"`,
                    linkUrl: `/seller/orders/${order.id}`,
                },
            });

            return order;
        }),

    // Get orders for buyer
    getMyOrders: protectedProcedure
        .input(
            z.object({
                status: z.enum([
                    "PENDING_REQUIREMENTS",
                    "REQUIREMENTS_SUBMITTED",
                    "IN_PROGRESS",
                    "DELIVERED",
                    "REVISION_REQUESTED",
                    "COMPLETED",
                    "CANCELLED",
                    "DISPUTED",
                ]).optional(),
            }).optional()
        )
        .query(async ({ ctx, input }) => {
            const where: any = { buyerId: ctx.user.id };
            if (input?.status) where.status = input.status;

            return ctx.db.order.findMany({
                where,
                orderBy: { createdAt: "desc" },
                include: {
                    listing: {
                        select: {
                            id: true,
                            title: true,
                            thumbnailUrl: true,
                            type: true,
                        },
                    },
                    seller: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            businessName: true,
                            imageUrl: true,
                        },
                    },
                    _count: {
                        select: { revisionRequests: true, deliveries: true, messages: true },
                    },
                },
            });
        }),

    // Get orders for seller
    getSellerOrders: protectedProcedure
        .input(
            z.object({
                status: z.enum([
                    "PENDING_REQUIREMENTS",
                    "REQUIREMENTS_SUBMITTED",
                    "IN_PROGRESS",
                    "DELIVERED",
                    "REVISION_REQUESTED",
                    "COMPLETED",
                    "CANCELLED",
                    "DISPUTED",
                ]).optional(),
            }).optional()
        )
        .query(async ({ ctx, input }) => {
            const where: any = { sellerId: ctx.user.id };
            if (input?.status) where.status = input.status;

            return ctx.db.order.findMany({
                where,
                orderBy: { createdAt: "desc" },
                include: {
                    listing: {
                        select: {
                            id: true,
                            title: true,
                            thumbnailUrl: true,
                            type: true,
                        },
                    },
                    buyer: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            imageUrl: true,
                        },
                    },
                    _count: {
                        select: { revisionRequests: true, deliveries: true, messages: true },
                    },
                },
            });
        }),

    // Get a single order
    getById: protectedProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ ctx, input }) => {
            const order = await ctx.db.order.findFirst({
                where: {
                    id: input.id,
                    OR: [{ buyerId: ctx.user.id }, { sellerId: ctx.user.id }],
                },
                include: {
                    listing: true,
                    buyer: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            imageUrl: true,
                        },
                    },
                    seller: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            businessName: true,
                            email: true,
                            imageUrl: true,
                        },
                    },
                    revisionRequests: {
                        orderBy: { createdAt: "desc" },
                    },
                    deliveries: {
                        orderBy: { createdAt: "desc" },
                    },
                    messages: {
                        orderBy: { createdAt: "asc" },
                        include: {
                            sender: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                    imageUrl: true,
                                },
                            },
                        },
                    },
                },
            });

            if (!order) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
            }

            return {
                ...order,
                isBuyer: order.buyerId === ctx.user.id,
                isSeller: order.sellerId === ctx.user.id,
            };
        }),

    // Buyer: Submit requirements
    submitRequirements: protectedProcedure
        .input(
            z.object({
                orderId: z.string(),
                requirements: z.string().min(10),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const order = await ctx.db.order.findFirst({
                where: { id: input.orderId, buyerId: ctx.user.id },
            });

            if (!order) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
            }

            if (order.status !== "PENDING_REQUIREMENTS") {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Requirements already submitted",
                });
            }

            const updated = await ctx.db.order.update({
                where: { id: input.orderId },
                data: {
                    requirements: input.requirements,
                    status: "REQUIREMENTS_SUBMITTED",
                },
            });

            // Notify seller
            await ctx.db.notification.create({
                data: {
                    userId: order.sellerId,
                    type: "ORDER_REQUIREMENTS_SUBMITTED",
                    title: "Requirements Submitted",
                    message: `Buyer has submitted requirements for order ${order.orderNumber}`,
                    linkUrl: `/seller/orders/${order.id}`,
                },
            });

            return updated;
        }),

    // Seller: Start working on order
    startOrder: protectedProcedure
        .input(z.object({ orderId: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const order = await ctx.db.order.findFirst({
                where: { id: input.orderId, sellerId: ctx.user.id },
            });

            if (!order) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
            }

            if (order.status !== "REQUIREMENTS_SUBMITTED") {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Cannot start order in current status",
                });
            }

            const updated = await ctx.db.order.update({
                where: { id: input.orderId },
                data: {
                    status: "IN_PROGRESS",
                    startedAt: new Date(),
                },
            });

            // Notify buyer
            await ctx.db.notification.create({
                data: {
                    userId: order.buyerId,
                    type: "ORDER_STARTED",
                    title: "Work Started",
                    message: `The seller has started working on your order ${order.orderNumber}`,
                    linkUrl: `/orders/${order.id}`,
                },
            });

            return updated;
        }),

    // Seller: Submit delivery
    submitDelivery: protectedProcedure
        .input(
            z.object({
                orderId: z.string(),
                title: z.string(),
                description: z.string().optional(),
                previewUrl: z.string().optional(),
                files: z.array(z.object({
                    name: z.string(),
                    url: z.string(),
                    size: z.number(),
                    type: z.string(),
                })).optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const order = await ctx.db.order.findFirst({
                where: { id: input.orderId, sellerId: ctx.user.id },
            });

            if (!order) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
            }

            if (!["IN_PROGRESS", "REVISION_REQUESTED"].includes(order.status)) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Cannot submit delivery in current status",
                });
            }

            // Get current delivery version
            const deliveryCount = await ctx.db.delivery.count({
                where: { orderId: order.id },
            });

            // Create delivery
            const delivery = await ctx.db.delivery.create({
                data: {
                    orderId: order.id,
                    title: input.title,
                    description: input.description,
                    previewUrl: input.previewUrl,
                    files: input.files || [],
                    version: deliveryCount + 1,
                    status: "SUBMITTED",
                },
            });

            // Update order
            await ctx.db.order.update({
                where: { id: order.id },
                data: {
                    status: "DELIVERED",
                    workspaceUrl: input.previewUrl,
                },
            });

            // Notify buyer
            await ctx.db.notification.create({
                data: {
                    userId: order.buyerId,
                    type: "ORDER_DELIVERED",
                    title: "Delivery Submitted",
                    message: `A new delivery has been submitted for order ${order.orderNumber}`,
                    linkUrl: `/orders/${order.id}`,
                },
            });

            return delivery;
        }),

    // Buyer: Approve delivery (complete order)
    approveDelivery: protectedProcedure
        .input(z.object({ orderId: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const order = await ctx.db.order.findFirst({
                where: { id: input.orderId, buyerId: ctx.user.id },
            });

            if (!order) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
            }

            if (order.status !== "DELIVERED") {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "No delivery to approve",
                });
            }

            // Update latest delivery status
            await ctx.db.delivery.updateMany({
                where: { orderId: order.id, status: "SUBMITTED" },
                data: { status: "APPROVED", reviewedAt: new Date() },
            });

            // Complete order
            const updated = await ctx.db.order.update({
                where: { id: order.id },
                data: {
                    status: "COMPLETED",
                    completedAt: new Date(),
                },
            });

            // Notify seller
            await ctx.db.notification.create({
                data: {
                    userId: order.sellerId,
                    type: "ORDER_COMPLETED",
                    title: "Order Completed! 🎉",
                    message: `The buyer has approved your delivery for order ${order.orderNumber}`,
                    linkUrl: `/seller/orders/${order.id}`,
                },
            });

            return updated;
        }),

    // Buyer: Request revision (with visual feedback)
    requestRevision: protectedProcedure
        .input(
            z.object({
                orderId: z.string(),
                title: z.string(),
                description: z.string(),
                screenshotUrl: z.string().optional(),
                pageUrl: z.string().optional(),
                elementSelector: z.string().optional(),
                annotations: z.any().optional(),
                coordinates: z.any().optional(),
                priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const order = await ctx.db.order.findFirst({
                where: { id: input.orderId, buyerId: ctx.user.id },
            });

            if (!order) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
            }

            if (order.status !== "DELIVERED") {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Can only request revision on delivered order",
                });
            }

            // Check if within included revisions
            const isExtra = order.revisionsUsed >= order.revisions;

            // Create revision request
            const revisionRequest = await ctx.db.revisionRequest.create({
                data: {
                    orderId: order.id,
                    title: input.title,
                    description: input.description,
                    screenshotUrl: input.screenshotUrl,
                    pageUrl: input.pageUrl,
                    elementSelector: input.elementSelector,
                    annotations: input.annotations || [],
                    coordinates: input.coordinates,
                    priority: input.priority,
                    isExtra,
                    status: "PENDING",
                },
            });

            // Update order
            await ctx.db.order.update({
                where: { id: order.id },
                data: {
                    status: "REVISION_REQUESTED",
                    revisionsUsed: { increment: 1 },
                },
            });

            // Update latest delivery status
            await ctx.db.delivery.updateMany({
                where: { orderId: order.id, status: "SUBMITTED" },
                data: { status: "REVISION_REQUESTED", reviewedAt: new Date() },
            });

            // Notify seller
            await ctx.db.notification.create({
                data: {
                    userId: order.sellerId,
                    type: "REVISION_REQUESTED",
                    title: "Revision Requested",
                    message: `A revision has been requested for order ${order.orderNumber}`,
                    linkUrl: `/seller/orders/${order.id}`,
                },
            });

            return revisionRequest;
        }),

    // Send message in order
    sendMessage: protectedProcedure
        .input(
            z.object({
                orderId: z.string(),
                content: z.string().min(1),
                attachments: z.array(z.any()).optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const order = await ctx.db.order.findFirst({
                where: {
                    id: input.orderId,
                    OR: [{ buyerId: ctx.user.id }, { sellerId: ctx.user.id }],
                },
            });

            if (!order) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
            }

            const message = await ctx.db.message.create({
                data: {
                    orderId: order.id,
                    senderId: ctx.user.id,
                    content: input.content,
                    attachments: input.attachments || [],
                },
                include: {
                    sender: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            imageUrl: true,
                        },
                    },
                },
            });

            // Notify the other party
            const recipientId = ctx.user.id === order.buyerId ? order.sellerId : order.buyerId;
            await ctx.db.notification.create({
                data: {
                    userId: recipientId,
                    type: "NEW_MESSAGE",
                    title: "New Message",
                    message: `You have a new message on order ${order.orderNumber}`,
                    linkUrl: ctx.user.id === order.buyerId
                        ? `/seller/orders/${order.id}`
                        : `/orders/${order.id}`,
                },
            });

            return message;
        }),

    // Get seller stats
    getSellerStats: protectedProcedure.query(async ({ ctx }) => {
        try {
            const [
                totalOrders,
                activeOrders,
                completedOrders,
                totalEarnings,
            ] = await Promise.all([
                ctx.db.order.count({ where: { sellerId: ctx.user.id } }),
                ctx.db.order.count({
                    where: {
                        sellerId: ctx.user.id,
                        status: { in: ["REQUIREMENTS_SUBMITTED", "IN_PROGRESS", "DELIVERED", "REVISION_REQUESTED"] },
                    },
                }),
                ctx.db.order.count({
                    where: { sellerId: ctx.user.id, status: "COMPLETED" },
                }),
                ctx.db.order.aggregate({
                    where: { sellerId: ctx.user.id, status: "COMPLETED" },
                    _sum: { sellerEarnings: true },
                }),
            ]);

            return {
                totalOrders,
                activeOrders,
                completedOrders,
                totalEarnings: totalEarnings._sum.sellerEarnings || 0,
                pendingRevisions: 0,
            };
        } catch (error) {
            return {
                totalOrders: 0,
                activeOrders: 0,
                completedOrders: 0,
                totalEarnings: 0,
                pendingRevisions: 0,
            };
        }
    }),

    // Get buyer stats
    getBuyerStats: protectedProcedure.query(async ({ ctx }) => {
        const [totalOrders, activeOrders, completedOrders] = await Promise.all([
            ctx.db.order.count({ where: { buyerId: ctx.user.id } }),
            ctx.db.order.count({
                where: {
                    buyerId: ctx.user.id,
                    status: { in: ["PENDING_REQUIREMENTS", "REQUIREMENTS_SUBMITTED", "IN_PROGRESS", "DELIVERED", "REVISION_REQUESTED"] },
                },
            }),
            ctx.db.order.count({
                where: { buyerId: ctx.user.id, status: "COMPLETED" },
            }),
        ]);

        return {
            totalOrders,
            activeOrders,
            completedOrders,
        };
    }),
});
