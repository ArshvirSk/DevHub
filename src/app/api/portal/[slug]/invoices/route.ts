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
            return NextResponse.json({ error: "Portal not found" }, { status: 404 });
        }

        const invoices = await db.invoice.findMany({
            where: { clientId: client.id },
            select: {
                id: true,
                invoiceNumber: true,
                total: true,
                status: true,
                dueDate: true,
                createdAt: true,
                paidAt: true,
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({ invoices });
    } catch (error) {
        console.error("Portal invoices error:", error);
        return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
}
