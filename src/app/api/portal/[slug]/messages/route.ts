import { db } from "@/server/db";
import { NextRequest, NextResponse } from "next/server";

// GET - List conversations
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;

        const client = await db.client.findUnique({ where: { portalSlug: slug }, select: { id: true, status: true } });

        if (!client || client.status !== "ACTIVE") {
            return NextResponse.json({ error: "Portal not found" }, { status: 404 });
        }

        // Messaging schema changed; returning empty conversations for now.
        return NextResponse.json({ conversations: [] });
    } catch (error) {
        console.error("Portal messages error:", error);
        return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
}
