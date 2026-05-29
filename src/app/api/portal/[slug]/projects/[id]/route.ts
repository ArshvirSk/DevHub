import { db } from "@/server/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string; id: string }> }
) {
    try {
        const { slug, id } = await params;

        const client = await db.client.findUnique({ where: { portalSlug: slug }, select: { id: true, status: true } });

        if (!client || client.status !== "ACTIVE") {
            return NextResponse.json({ error: "Portal not found" }, { status: 404 });
        }

        const project = await db.project.findUnique({
            where: { id, clientId: client.id },
            select: {
                id: true,
                name: true,
                description: true,
                status: true,
                priority: true,
                progress: true,
                startDate: true,
                deadline: true,
                tasks: {
                    select: { id: true, title: true, status: true, priority: true },
                    orderBy: { order: "asc" },
                },
            },
        });

        if (!project) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 });
        }

        return NextResponse.json(project);
    } catch (error) {
        console.error("Portal project detail error:", error);
        return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
}
