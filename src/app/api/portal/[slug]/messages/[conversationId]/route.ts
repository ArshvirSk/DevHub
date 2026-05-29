import { db } from "@/server/db";
import { NextRequest, NextResponse } from "next/server";

// GET - Get messages for a conversation
export async function GET(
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

        // Messaging schema changed: messages are attached to orders and don't
        // include client-level conversation fields. Return an empty list for now.
        return NextResponse.json({ messages: [] });
    } catch (error) {
        console.error("Portal conversation error:", error);
        return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
}

// POST - Send a new message
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string; conversationId: string }> }
) {
    try {
        const { slug, conversationId } = await params;
        const body = await request.json();
        const { content } = body;

        if (!content?.trim()) {
            return NextResponse.json({ error: "Message content is required" }, { status: 400 });
        }

        // Messaging via portal is not supported with the current schema.
        return NextResponse.json({ error: "Messaging not supported" }, { status: 501 });
    } catch (error) {
        console.error("Portal send message error:", error);
        return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
    }
}
