import { generateTaskSuggestions } from "@/lib/ai-services";
import { prisma } from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const { userId: clerkId } = await auth();

        if (!clerkId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { projectId, count = 5 } = body;

        if (!projectId) {
            return NextResponse.json(
                { error: "Project ID is required" },
                { status: 400 }
            );
        }

        // Get the project with its tasks and milestones
        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: {
                tasks: { select: { title: true, status: true } },
                milestones: { select: { title: true, status: true } },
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

        // Generate task suggestions
        const suggestions = await generateTaskSuggestions(
            {
                name: project.name,
                description: project.description || "",
                type: project.type,
                existingTasks: project.tasks,
                milestones: project.milestones.map((m) => ({ name: m.title, status: m.status })),
                deadline: project.deadline?.toISOString(),
            },
            count
        );

        return NextResponse.json({ suggestions });
    } catch (error) {
        console.error("Error generating task suggestions:", error);
        return NextResponse.json(
            { error: "Failed to generate suggestions" },
            { status: 500 }
        );
    }
}
