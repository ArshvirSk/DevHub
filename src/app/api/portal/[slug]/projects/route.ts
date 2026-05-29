import { db } from "@/server/db";
import { NextRequest, NextResponse } from "next/server";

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

        const projects = await db.project.findMany({
            where: { clientId: client.id },
            select: {
                id: true,
                name: true,
                description: true,
                status: true,
                priority: true,
                progress: true,
                startDate: true,
                deadline: true,
            },
            orderBy: { updatedAt: "desc" },
        });

        return NextResponse.json({ projects });
    } catch (error) {
        console.error("Portal projects error:", error);
        return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
}
