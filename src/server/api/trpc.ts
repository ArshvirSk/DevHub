import { db } from "@/server/db";
import { auth, currentUser } from "@clerk/nextjs/server";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";

/**
 * Context creation for tRPC
 */
export const createTRPCContext = async (opts: { headers: Headers }) => {
    const { userId } = await auth();

    return {
        db,
        userId,
        ...opts,
    };
};

/**
 * Initialize tRPC
 */
const t = initTRPC.context<typeof createTRPCContext>().create({
    transformer: superjson,
    errorFormatter({ shape, error }) {
        return {
            ...shape,
            data: {
                ...shape.data,
                zodError:
                    error.cause instanceof ZodError ? error.cause.flatten() : null,
            },
        };
    },
});

/**
 * Create tRPC router and procedure helpers
 */
export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;

/**
 * Public (unauthenticated) procedure
 */
export const publicProcedure = t.procedure;

/**
 * Protected (authenticated) procedure
 */
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
    if (!ctx.userId) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
    }

    // Get or create user from database
    let user = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
    });

    if (!user) {
        // Auto-create user from Clerk data on first access
        const clerkUser = await currentUser();

        if (!clerkUser) {
            throw new TRPCError({
                code: "UNAUTHORIZED",
                message: "Unable to fetch user data from Clerk.",
            });
        }

        const email = clerkUser.emailAddresses[0]?.emailAddress;
        if (!email) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "User email is required.",
            });
        }

        // Use upsert to handle race conditions from concurrent requests
        user = await ctx.db.user.upsert({
            where: { clerkId: clerkUser.id },
            update: {
                email: email,
                firstName: clerkUser.firstName,
                lastName: clerkUser.lastName,
                imageUrl: clerkUser.imageUrl,
            },
            create: {
                clerkId: clerkUser.id,
                email: email,
                firstName: clerkUser.firstName,
                lastName: clerkUser.lastName,
                imageUrl: clerkUser.imageUrl,
            },
        });

        console.log(`✅ User synced: ${email}`);
    }

    return next({
        ctx: {
            ...ctx,
            userId: ctx.userId,
            user,
        },
    });
});

/**
 * Seller-only procedure (service providers)
 */
export const sellerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
    if (ctx.user.role !== "SELLER" && ctx.user.role !== "ADMIN") {
        throw new TRPCError({
            code: "FORBIDDEN",
            message: "This action requires seller access",
        });
    }

    return next({ ctx });
});
