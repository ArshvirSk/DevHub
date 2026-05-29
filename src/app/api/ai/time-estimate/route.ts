import { estimateTime } from "@/lib/ai-services";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const { userId: clerkId } = await auth();

        if (!clerkId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { title, description, projectType, complexity, existingCodebase, techStack } = body;

        if (!title || !description) {
            return NextResponse.json(
                { error: "Title and description are required" },
                { status: 400 }
            );
        }

        // Generate time estimate
        const estimate = await estimateTime({
            title,
            description,
            projectType: projectType || "Web Development",
            complexity,
            existingCodebase,
            techStack,
        });

        return NextResponse.json({ estimate });
    } catch (error) {
        console.error("Error generating time estimate:", error);
        return NextResponse.json(
            { error: "Failed to generate estimate" },
            { status: 500 }
        );
    }
}
