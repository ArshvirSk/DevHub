import { generateProjectInsights } from "@/lib/ai-services";
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { differenceInDays } from "date-fns";
import { NextResponse } from "next/server";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId: clerkId } = await auth();
        const { id: projectId } = await params;

        if (!clerkId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Get the project with full details
        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: {
                tasks: { select: { title: true, status: true, dueDate: true } },
                milestones: { select: { title: true, status: true, dueDate: true } },
                seller: { select: { clerkId: true } },
            },
        });

        if (!project) {
            return NextResponse.json(
                { error: "Project not found" },
                { status: 404 }
            );
        }

        // Verify user owns this project
        if (project.seller?.clerkId !== clerkId) {
            return NextResponse.json(
                { error: "Access denied" },
                { status: 403 }
            );
        }

        // Calculate days since last activity
        const lastActivityDays = differenceInDays(
            new Date(),
            project.updatedAt
        );

        // Generate insights
        const insights = await generateProjectInsights({
            name: project.name,
            description: project.description || "",
            status: project.status,
            progress: project.progress,
            deadline: project.deadline?.toISOString(),
            budget: project.budget || undefined,
            spent: project.spent || undefined,
            tasks: project.tasks.map((t) => ({
                title: t.title,
                status: t.status,
                dueDate: t.dueDate?.toISOString(),
            })),
            milestones: project.milestones.map((m) => ({
                name: m.title,
                status: m.status,
                dueDate: m.dueDate?.toISOString(),
            })),
            lastActivityDays,
        });

        return NextResponse.json({ insights });
    } catch (error) {
        console.error("Error generating project insights:", error);
        return NextResponse.json(
            { error: "Failed to generate insights" },
            { status: 500 }
        );
    }
}
