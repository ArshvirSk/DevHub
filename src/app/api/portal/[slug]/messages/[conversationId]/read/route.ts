import { db } from "@/server/db";
import { NextRequest, NextResponse } from "next/server";

// POST - Mark conversation as read
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string; conversationId: string }> }
) {
    try {
        const { slug, conversationId } = await params;

        const client = await db.client.findUnique({
            where: { portalSlug: slug },
            select: { id: true, status: true },
        });

        if (!client || client.status !== "ACTIVE") {
            return NextResponse.json({ error: "Portal not found" }, { status: 404 });
        }

        // Message model no longer includes clientId/subject/projectId fields used by
        // the portal. Skipping marking messages as read for now.
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Portal mark read error:", error);
        return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
}
