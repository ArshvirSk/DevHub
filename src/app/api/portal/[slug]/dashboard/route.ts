import { db } from "@/server/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;

        const client = await db.client.findUnique({
            where: { portalSlug: slug },
            select: { id: true, status: true },
        });

        if (!client || client.status !== "ACTIVE") {
            return NextResponse.json(
                { error: "Portal not found or disabled" },
                { status: 404 }
            );
        }

        // Get project stats
        const [totalProjects, activeProjects, completedProjects] = await Promise.all([
            db.project.count({ where: { clientId: client.id } }),
            db.project.count({
                where: { clientId: client.id, status: { in: ["PLANNING", "IN_PROGRESS", "REVIEW"] } }
            }),
            db.project.count({ where: { clientId: client.id, status: "COMPLETED" } }),
        ]);

        // Get invoice stats
        const [pendingInvoices, paidInvoices] = await Promise.all([
            db.invoice.aggregate({
                where: {
                    clientId: client.id,
                    status: { in: ["SENT", "VIEWED", "OVERDUE"] }
                },
                _sum: { total: true },
                _count: true,
            }),
            db.invoice.aggregate({
                where: { clientId: client.id, status: "PAID" },
                _sum: { total: true },
                _count: true,
            }),
        ]);

        // Get recent projects
        const recentProjects = await db.project.findMany({
            where: { clientId: client.id },
            select: {
                id: true,
                name: true,
                status: true,
                progress: true,
            },
            orderBy: { updatedAt: "desc" },
            take: 5,
        });

        // Get recent invoices
        const recentInvoices = await db.invoice.findMany({
            where: { clientId: client.id },
            select: {
                id: true,
                invoiceNumber: true,
                total: true,
                status: true,
                dueDate: true,
            },
            orderBy: { createdAt: "desc" },
            take: 5,
        });

        // Get unread messages count
        // Message model no longer stores clientId/isFromClient directly in schema.
        // Fall back to 0 unread messages for the portal summary.
        const unreadMessages = 0;

        return NextResponse.json({
            projectStats: {
                total: totalProjects,
                active: activeProjects,
                completed: completedProjects,
            },
            invoiceStats: {
                pending: pendingInvoices._count,
                pendingAmount: pendingInvoices._sum.total || 0,
                paid: paidInvoices._count,
                paidAmount: paidInvoices._sum.total || 0,
            },
            recentProjects,
            recentInvoices,
            unreadMessages,
        });
    } catch (error) {
        console.error("Portal dashboard error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
