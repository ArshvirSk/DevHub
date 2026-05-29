import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const invoicesRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z
        .object({
          search: z.string().optional(),
          status: z
            .enum(["DRAFT", "SENT", "VIEWED", "PAID", "OVERDUE", "CANCELLED"])
            .optional(),
          clientId: z.string().optional(),
          projectId: z.string().optional(),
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
      const projectId = input?.projectId;
      const cursor = input?.cursor;

      const where: any = {
        sellerId: ctx.user.id,
      };

      if (status) where.status = status;
      if (clientId) where.clientId = clientId;
      if (projectId) where.projectId = projectId;

      if (search) {
        where.OR = [
          { invoiceNumber: { contains: search, mode: "insensitive" } },
          {
            client: {
              name: { contains: search, mode: "insensitive" },
            },
          },
        ];
      }

      const invoices = await ctx.db.invoice.findMany({
        where,
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: { createdAt: "desc" },
        include: {
          client: {
            select: { id: true, name: true, company: true, email: true },
          },
          project: {
            select: { id: true, name: true },
          },
        },
      });

      let nextCursor: string | undefined = undefined;
      if (invoices.length > limit) {
        const nextItem = invoices.pop();
        nextCursor = nextItem!.id;
      }

      return {
        invoices,
        nextCursor,
      };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const invoice = await ctx.db.invoice.findFirst({
        where: { id: input.id, sellerId: ctx.user.id },
        include: {
          client: true,
          project: true,
        },
      });

      if (!invoice) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invoice not found",
        });
      }

      // Ensure items is parsed safely
      return {
        ...invoice,
        items: invoice.items as any[],
      };
    }),

  getStats: protectedProcedure.query(async ({ ctx }) => {
    const invoices = await ctx.db.invoice.findMany({
      where: { sellerId: ctx.user.id },
      select: { status: true, total: true },
    });

    let totalOutstanding = 0;
    let totalPaid = 0;
    let overdueCount = 0;
    let draftCount = 0;

    for (const inv of invoices) {
      if (inv.status === "PAID") {
        totalPaid += inv.total;
      } else if (inv.status === "OVERDUE") {
        totalOutstanding += inv.total;
        overdueCount++;
      } else if (inv.status === "SENT" || inv.status === "VIEWED") {
        totalOutstanding += inv.total;
      } else if (inv.status === "DRAFT") {
        draftCount++;
      }
    }

    return {
      outstandingAmount: totalOutstanding,
      totalPaid,
      outstandingCount:
        overdueCount +
        invoices.filter((i) => i.status === "SENT" || i.status === "VIEWED")
          .length,
      totalOverdue: totalOutstanding, // simplified
      paidThisMonth: totalPaid,
      paidThisMonthCount: invoices.filter((i) => i.status === "PAID").length,
      collectionRate: 100,
      overdueCount,
      draftCount,
    };
  }),

  create: protectedProcedure
    .input(
      z.object({
        clientId: z.string(),
        projectId: z.string().optional(),
        invoiceNumber: z.string(),
        status: z
          .enum(["DRAFT", "SENT", "VIEWED", "PAID", "OVERDUE", "CANCELLED"])
          .default("DRAFT"),
        dueDate: z.date().optional(),
        items: z
          .array(
            z.object({
              description: z.string(),
              quantity: z.number(),
              price: z.number(),
              amount: z.number(),
            }),
          )
          .default([]),
        notes: z.string().optional(),
        subtotal: z.number().default(0),
        tax: z.number().default(0),
        total: z.number().default(0),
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

      // Ensure unique invoice number
      const existing = await ctx.db.invoice.findUnique({
        where: { invoiceNumber: input.invoiceNumber },
      });

      if (existing) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invoice number already exists",
        });
      }

      return ctx.db.invoice.create({
        data: {
          sellerId: ctx.user.id,
          clientId: input.clientId,
          projectId: input.projectId,
          invoiceNumber: input.invoiceNumber,
          status: input.status,
          dueDate: input.dueDate,
          items: input.items,
          notes: input.notes,
          subtotal: input.subtotal,
          tax: input.tax,
          total: input.total,
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        status: z
          .enum(["DRAFT", "SENT", "VIEWED", "PAID", "OVERDUE", "CANCELLED"])
          .optional(),
        dueDate: z.date().optional(),
        items: z
          .array(
            z.object({
              description: z.string(),
              quantity: z.number(),
              price: z.number(),
              amount: z.number(),
            }),
          )
          .optional(),
        notes: z.string().optional(),
        subtotal: z.number().optional(),
        tax: z.number().optional(),
        total: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const invoice = await ctx.db.invoice.findFirst({
        where: { id: input.id, sellerId: ctx.user.id },
      });

      if (!invoice) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invoice not found",
        });
      }

      const { id, ...data } = input;

      return ctx.db.invoice.update({
        where: { id },
        data: {
          ...data,
          ...(data.status === "PAID" && invoice.status !== "PAID"
            ? { paidAt: new Date() }
            : {}),
        },
      });
    }),
});
