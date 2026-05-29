import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;

    try {
        // Get client by portal slug
        const client = await prisma.client.findFirst({
            where: { portalSlug: slug },
            select: { id: true },
        });

        if (!client) {
            return NextResponse.json({ error: "Client not found" }, { status: 404 });
        }

        // Documents endpoint: file/project relations changed in schema.
        // Returning an empty list for now to avoid schema mismatches.
        return NextResponse.json({ documents: [] });
    } catch (error) {
        console.error("Error fetching documents:", error);
        return NextResponse.json(
            { error: "Failed to fetch documents" },
            { status: 500 }
        );
    }
}
