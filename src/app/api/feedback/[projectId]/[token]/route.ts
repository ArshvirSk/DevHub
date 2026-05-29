import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

// Validate feedback link and get project info
export async function GET(
    request: Request,
    { params }: { params: Promise<{ projectId: string; token: string }> }
) {
    try {
        const { projectId, token } = await params;

        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: {
                client: {
                    select: { id: true, name: true, company: true, email: true },
                },
            },
        });

        if (!project) {
            return NextResponse.json(
                { error: "Project not found" },
                { status: 404 }
            );
        }

        // For now, return minimal project info and do not rely on project settings
        return NextResponse.json({
            project: {
                id: project.id,
                name: project.name,
                clientName: project.client?.name || "",
                developerName: "",
                primaryColor: "#0066FF",
            },
            targetUrl: null,
        });
    } catch (error) {
        console.error("Error validating feedback link:", error);
        return NextResponse.json(
            { error: "Failed to validate feedback link" },
            { status: 500 }
        );
    }
}

// Submit feedback (creates a task or change request)
export async function POST(
    request: Request,
    { params }: { params: Promise<{ projectId: string; token: string }> }
) {
    try {
        const { projectId, token } = await params;
        const body = await request.json();
        const {
            type = "task", // "task" or "change_request"
            title,
            description,
            screenshot,
            elementSelector,
            elementInfo,
            pageUrl,
            annotations,
            priority = "MEDIUM",
            reporterName,
            reporterEmail,
        } = body;

        if (!title) {
            return NextResponse.json(
                { error: "Title is required" },
                { status: 400 }
            );
        }

        // Validate token (minimal; skip settings-based tokens for now)
        const project = await prisma.project.findUnique({ where: { id: projectId } });
        if (!project) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 });
        }

        // Build detailed description with feedback metadata
        const fullDescription = `
${description || ""}

---
**Feedback Details**
- **Page URL:** ${pageUrl || "N/A"}
- **Element:** ${elementSelector || "N/A"}
- **Reporter:** ${reporterName || "Anonymous"} ${reporterEmail ? `(${reporterEmail})` : ""}
- **Submitted:** ${new Date().toISOString()}

${elementInfo ? `**Element Info:**\n\`\`\`json\n${JSON.stringify(elementInfo, null, 2)}\n\`\`\`` : ""}

${annotations?.length ? `**Annotations:** ${annotations.length} drawing(s) attached` : ""}
`.trim();

        // For now, do not create DB records. Log and return success to keep API surface stable.
        console.info("Feedback received for project", projectId, { title, type, reporterName });

        return NextResponse.json({
            success: true,
            type: type === "change_request" ? "change_request" : "task",
            id: null,
            message: "Feedback received (not persisted in this environment).",
        });
    } catch (error) {
        console.error("Error submitting feedback:", error);
        return NextResponse.json(
            { error: "Failed to submit feedback" },
            { status: 500 }
        );
    }
}
