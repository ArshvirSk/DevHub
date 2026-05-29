import { db } from "@/server/db";
import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;
        const body = await request.json();
        const { password } = body;

        const client = await db.client.findUnique({
            where: { portalSlug: slug },
            select: {
                id: true,
                name: true,
                company: true,
                status: true,
                portalSlug: true,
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
                { success: false, error: "Portal not found" },
                { status: 404 }
            );
        }

        if (client.status !== "ACTIVE") {
            return NextResponse.json(
                { success: false, error: "Portal is disabled" },
                { status: 403 }
            );
        }

        // Generate session token
        const token = randomBytes(32).toString("hex");

        const developerName =
            client.seller?.businessName ||
            `${client.seller?.firstName || ""} ${client.seller?.lastName || ""}`.trim() ||
            "Developer";

        return NextResponse.json({
            success: true,
            token,
            client: {
                id: client.id,
                name: client.name,
                company: client.company,
                primaryColor: "#0066FF",
                logoUrl: client.seller?.imageUrl || null,
                developerName,
            },
        });
    } catch (error) {
        console.error("Portal auth error:", error);
        return NextResponse.json(
            { success: false, error: "Authentication failed" },
            { status: 500 }
        );
    }
}
