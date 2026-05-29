import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { nanoid } from "nanoid";
import { NextResponse } from "next/server";

// Generate a feedback link for a project
export async function POST(request: Request) {
    try {
        const { userId: clerkId } = await auth();

        if (!clerkId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { projectId, targetUrl, expiresInDays = 30 } = body;

        if (!projectId || !targetUrl) {
            return NextResponse.json(
                { error: "Project ID and target URL are required" },
                { status: 400 }
            );
        }

        // Verify user owns this project (match by sellerId for current schema)
        const project = await prisma.project.findFirst({
            where: { id: projectId, sellerId: clerkId },
            include: { client: { select: { id: true, name: true, email: true } } },
        });

        if (!project) {
            return NextResponse.json(
                { error: "Project not found" },
                { status: 404 }
            );
        }

        // Generate unique token
        const token = nanoid(32);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + expiresInDays);

        // NOTE: project.settings no longer exists in the Prisma schema;
        // Persisting feedback links is omitted for now — return the generated URL.

        const feedbackUrl = `${process.env.NEXT_PUBLIC_APP_URL}/feedback/${projectId}/${token}`;

        return NextResponse.json({
            success: true,
            feedbackUrl,
            token,
            expiresAt: expiresAt.toISOString(),
            project: {
                id: project.id,
                name: project.name,
                client: project.client,
            },
        });
    } catch (error) {
        console.error("Error creating feedback link:", error);
        return NextResponse.json(
            { error: "Failed to create feedback link" },
            { status: 500 }
        );
    }
}

// Get all feedback links for a project
export async function GET(request: Request) {
    try {
        const { userId: clerkId } = await auth();

        if (!clerkId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const projectId = searchParams.get("projectId");

        if (!projectId) {
            return NextResponse.json(
                { error: "Project ID is required" },
                { status: 400 }
            );
        }

        const project = await prisma.project.findFirst({
            where: {
                id: projectId,
                sellerId: clerkId,
            },
        });

        if (!project) {
            return NextResponse.json(
                { error: "Project not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            feedbackLinks: [],
        });
    } catch (error) {
        console.error("Error fetching feedback links:", error);
        return NextResponse.json(
            { error: "Failed to fetch feedback links" },
            { status: 500 }
        );
    }
}
