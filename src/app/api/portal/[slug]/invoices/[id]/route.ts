import { db } from "@/server/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string; id: string }> }
) {
    try {
        const { slug, id } = await params;

        const client = await db.client.findUnique({
            where: { portalSlug: slug },
            select: { id: true, status: true },
        });

        if (!client || client.status !== "ACTIVE") {
            return NextResponse.json({ error: "Portal not found" }, { status: 404 });
        }

        const invoice = await db.invoice.findUnique({
            where: { id, clientId: client.id },
            select: {
                id: true,
                invoiceNumber: true,
                status: true,
                items: true,
                subtotal: true,
                tax: true,
                total: true,
                dueDate: true,
                createdAt: true,
                paidAt: true,
                notes: true,
                seller: {
                    select: {
                        businessName: true,
                        firstName: true,
                        lastName: true,
                        businessEmail: true,
                        email: true,
                    },
                },
            },
        });

        if (!invoice) {
            return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
        }

        // Mark as viewed if sent
        if (invoice.status === "SENT") {
            await db.invoice.update({
                where: { id },
                data: { status: "VIEWED" },
            });
        }

        return NextResponse.json(invoice);
    } catch (error) {
        console.error("Portal invoice detail error:", error);
        return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
}
