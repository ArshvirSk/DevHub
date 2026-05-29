import { db } from "@/server/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;

        const client = await db.client.findUnique({
            where: { portalSlug: slug },
            select: {
                id: true,
                name: true,
                company: true,
                status: true,
                seller: {
                    select: {
                        firstName: true,
                        lastName: true,
                        businessName: true,
                        imageUrl: true,
                    },
                },
            },
        });

        if (!client) {
            return NextResponse.json(
                { error: "Portal not found" },
                { status: 404 }
            );
        }

        if (client.status !== "ACTIVE") {
            return NextResponse.json(
                { error: "Portal is disabled" },
                { status: 403 }
            );
        }

        const developerName =
            client.seller?.businessName ||
            `${client.seller?.firstName || ""} ${client.seller?.lastName || ""}`.trim() ||
            "Developer";

        return NextResponse.json({
            name: client.name,
            company: client.company,
            primaryColor: "#0066FF",
            logoUrl: client.seller?.imageUrl || null,
            developerName,
            requiresPassword: false,
        });
    } catch (error) {
        console.error("Portal info error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
