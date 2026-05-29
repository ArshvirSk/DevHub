import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc";

export const listingsRouter = createTRPCRouter({
    // Get all active listings (public marketplace)
    browse: publicProcedure
        .input(
            z.object({
                type: z.enum([
                    "WEBSITE_TEMPLATE",
                    "CUSTOM_WEBSITE",
                    "WEB_APP",
                    "LANDING_PAGE",
                    "MAINTENANCE",
                    "CONSULTATION",
                    "OTHER",
                ]).optional(),
                category: z.string().optional(),
                minPrice: z.number().optional(),
                maxPrice: z.number().optional(),
                search: z.string().optional(),
                sortBy: z.enum(["newest", "price_low", "price_high", "popular", "rating"]).optional(),
                limit: z.number().min(1).max(50).default(20),
                cursor: z.string().optional(),
            })
        )
        .query(async ({ ctx, input }) => {
            const { type, category, minPrice, maxPrice, search, sortBy, limit, cursor } = input;

            const where: any = {
                isActive: true,
                status: "ACTIVE",
            };

            if (type) where.type = type;
            if (category) where.category = category;
            if (minPrice || maxPrice) {
                where.price = {};
                if (minPrice) where.price.gte = minPrice;
                if (maxPrice) where.price.lte = maxPrice;
            }
            if (search) {
                where.OR = [
                    { title: { contains: search, mode: "insensitive" } },
                    { description: { contains: search, mode: "insensitive" } },
                    { shortDescription: { contains: search, mode: "insensitive" } },
                ];
            }

            let orderBy: any = { createdAt: "desc" };
            if (sortBy === "price_low") orderBy = { price: "asc" };
            if (sortBy === "price_high") orderBy = { price: "desc" };
            if (sortBy === "popular") orderBy = { orderCount: "desc" };
            if (sortBy === "rating") orderBy = { rating: "desc" };

            const listings = await ctx.db.listing.findMany({
                where,
                orderBy,
                take: limit + 1,
                cursor: cursor ? { id: cursor } : undefined,
                include: {
                    seller: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            businessName: true,
                            imageUrl: true,
                            rating: true,
                            reviewCount: true,
                            isVerified: true,
                        },
                    },
                    _count: {
                        select: { reviews: true },
                    },
                },
            });

            let nextCursor: string | undefined;
            if (listings.length > limit) {
                const nextItem = listings.pop();
                nextCursor = nextItem!.id;
            }

            return {
                listings,
                nextCursor,
            };
        }),

    // Get a single listing by slug (public)
    getBySlug: publicProcedure
        .input(z.object({ slug: z.string() }))
        .query(async ({ ctx, input }) => {
            const listing = await ctx.db.listing.findUnique({
                where: { slug: input.slug },
                include: {
                    seller: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            businessName: true,
                            bio: true,
                            imageUrl: true,
                            rating: true,
                            reviewCount: true,
                            isVerified: true,
                            portfolio: true,
                            createdAt: true,
                        },
                    },
                    reviews: {
                        take: 10,
                        orderBy: { createdAt: "desc" },
                        include: {
                            author: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                    imageUrl: true,
                                },
                            },
                        },
                    },
                    _count: {
                        select: { reviews: true, orders: true },
                    },
                },
            });

            if (!listing) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Listing not found",
                });
            }

            // Increment view count
            await ctx.db.listing.update({
                where: { id: listing.id },
                data: { views: { increment: 1 } },
            });

            return listing;
        }),

    // Seller: Get my listings
    getMyListings: protectedProcedure
        .input(
            z.object({
                status: z.enum(["DRAFT", "PENDING_REVIEW", "ACTIVE", "PAUSED", "REJECTED"]).optional(),
            }).optional()
        )
        .query(async ({ ctx }) => {
            try {
                return ctx.db.listing.findMany({
                    where: { sellerId: ctx.user.id },
                    orderBy: { updatedAt: "desc" },
                    include: {
                        _count: {
                            select: { orders: true, reviews: true },
                        },
                    },
                });
            } catch (error) {
                return [];
            }
        }),

    // Seller: Create a listing
    create: protectedProcedure
        .input(
            z.object({
                title: z.string().min(3).max(100),
                description: z.string().min(50),
                shortDescription: z.string().max(200).optional(),
                type: z.enum([
                    "WEBSITE_TEMPLATE",
                    "CUSTOM_WEBSITE",
                    "WEB_APP",
                    "LANDING_PAGE",
                    "MAINTENANCE",
                    "CONSULTATION",
                    "OTHER",
                ]),
                category: z.string(),
                tags: z.array(z.string()).optional(),
                price: z.number().min(100), // Min $1 (stored in cents)
                pricingType: z.enum(["FIXED", "HOURLY", "MONTHLY", "CUSTOM"]).default("FIXED"),
                packages: z.array(z.object({
                    name: z.string(),
                    price: z.number(),
                    features: z.array(z.string()),
                    deliveryDays: z.number(),
                    revisions: z.number(),
                })).optional(),
                thumbnailUrl: z.string().optional(),
                images: z.array(z.string()).optional(),
                previewUrl: z.string().optional(),
                demoUrl: z.string().optional(),
                features: z.array(z.string()).optional(),
                requirements: z.string().optional(),
                deliveryDays: z.number().min(1).default(7),
                revisions: z.number().min(0).default(2),
            })
        )
        .mutation(async ({ ctx, input }) => {
            // Update user role to SELLER if not already
            if (ctx.user.role !== "SELLER" && ctx.user.role !== "ADMIN") {
                await ctx.db.user.update({
                    where: { id: ctx.user.id },
                    data: { role: "SELLER" },
                });
            }

            // Generate slug
            const baseSlug = input.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");

            // Check for existing slugs
            const existingSlugs = await ctx.db.listing.findMany({
                where: { slug: { startsWith: baseSlug } },
                select: { slug: true },
            });

            let slug = baseSlug;
            if (existingSlugs.length > 0) {
                slug = `${baseSlug}-${existingSlugs.length + 1}`;
            }

            return ctx.db.listing.create({
                data: {
                    sellerId: ctx.user.id,
                    title: input.title,
                    slug,
                    description: input.description,
                    shortDescription: input.shortDescription,
                    type: input.type,
                    category: input.category,
                    tags: input.tags || [],
                    price: input.price,
                    pricingType: input.pricingType,
                    packages: input.packages || [],
                    thumbnailUrl: input.thumbnailUrl,
                    images: input.images || [],
                    previewUrl: input.previewUrl,
                    demoUrl: input.demoUrl,
                    features: input.features || [],
                    requirements: input.requirements,
                    deliveryDays: input.deliveryDays,
                    revisions: input.revisions,
                    status: "DRAFT",
                },
            });
        }),

    // Seller: Update a listing
    update: protectedProcedure
        .input(
            z.object({
                id: z.string(),
                title: z.string().min(3).max(100).optional(),
                description: z.string().min(50).optional(),
                shortDescription: z.string().max(200).optional(),
                type: z.enum([
                    "WEBSITE_TEMPLATE",
                    "CUSTOM_WEBSITE",
                    "WEB_APP",
                    "LANDING_PAGE",
                    "MAINTENANCE",
                    "CONSULTATION",
                    "OTHER",
                ]).optional(),
                category: z.string().optional(),
                tags: z.array(z.string()).optional(),
                price: z.number().min(100).optional(),
                pricingType: z.enum(["FIXED", "HOURLY", "MONTHLY", "CUSTOM"]).optional(),
                packages: z.array(z.object({
                    name: z.string(),
                    price: z.number(),
                    features: z.array(z.string()),
                    deliveryDays: z.number(),
                    revisions: z.number(),
                })).optional(),
                thumbnailUrl: z.string().optional(),
                images: z.array(z.string()).optional(),
                previewUrl: z.string().optional(),
                demoUrl: z.string().optional(),
                features: z.array(z.string()).optional(),
                requirements: z.string().optional(),
                deliveryDays: z.number().min(1).optional(),
                revisions: z.number().min(0).optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const listing = await ctx.db.listing.findFirst({
                where: { id: input.id, sellerId: ctx.user.id },
            });

            if (!listing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Listing not found" });
            }

            const { id, ...data } = input;

            return ctx.db.listing.update({
                where: { id },
                data,
            });
        }),

    // Seller: Publish a listing
    publish: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const listing = await ctx.db.listing.findFirst({
                where: { id: input.id, sellerId: ctx.user.id },
            });

            if (!listing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Listing not found" });
            }

            return ctx.db.listing.update({
                where: { id: input.id },
                data: {
                    status: "ACTIVE",
                    isActive: true,
                    publishedAt: new Date(),
                },
            });
        }),

    // Seller: Pause/unpause a listing
    toggleActive: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const listing = await ctx.db.listing.findFirst({
                where: { id: input.id, sellerId: ctx.user.id },
            });

            if (!listing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Listing not found" });
            }

            return ctx.db.listing.update({
                where: { id: input.id },
                data: {
                    isActive: !listing.isActive,
                    status: listing.isActive ? "PAUSED" : "ACTIVE",
                },
            });
        }),

    // Seller: Delete a listing
    delete: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const listing = await ctx.db.listing.findFirst({
                where: { id: input.id, sellerId: ctx.user.id },
            });

            if (!listing) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Listing not found" });
            }

            // Check if there are active orders
            const activeOrders = await ctx.db.order.count({
                where: {
                    listingId: input.id,
                    status: { notIn: ["COMPLETED", "CANCELLED"] },
                },
            });

            if (activeOrders > 0) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Cannot delete listing with active orders",
                });
            }

            return ctx.db.listing.delete({
                where: { id: input.id },
            });
        }),

    // Get categories
    getCategories: publicProcedure.query(async ({ ctx }) => {
        const categories = await ctx.db.category.findMany({
            orderBy: { order: "asc" },
        });

        // If no categories exist, return defaults
        if (categories.length === 0) {
            return [
                { id: "1", name: "Business Websites", slug: "business", description: "Professional business websites" },
                { id: "2", name: "E-Commerce", slug: "ecommerce", description: "Online stores and shops" },
                { id: "3", name: "Landing Pages", slug: "landing-pages", description: "High-converting landing pages" },
                { id: "4", name: "Portfolios", slug: "portfolios", description: "Portfolio and personal sites" },
                { id: "5", name: "Web Applications", slug: "web-apps", description: "Full-featured web applications" },
                { id: "6", name: "Blogs", slug: "blogs", description: "Blog and content sites" },
            ];
        }

        return categories;
    }),
});
