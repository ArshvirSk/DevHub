import { pusherServer } from "@/lib/pusher";
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const { userId } = await auth();
        const user = await currentUser();

        if (!userId || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await request.formData();
        const socketId = formData.get("socket_id") as string;
        const channelName = formData.get("channel_name") as string;

        if (!socketId || !channelName) {
            return NextResponse.json(
                { error: "Missing socket_id or channel_name" },
                { status: 400 }
            );
        }

        // Handle presence channels (for timer sync)
        if (channelName.startsWith("presence-")) {
            const presenceData = {
                user_id: userId,
                user_info: {
                    name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.emailAddresses[0]?.emailAddress,
                    email: user.emailAddresses[0]?.emailAddress,
                    imageUrl: user.imageUrl,
                },
            };

            const authResponse = pusherServer.authorizeChannel(
                socketId,
                channelName,
                presenceData
            );

            return NextResponse.json(authResponse);
        }

        // Handle private channels
        if (channelName.startsWith("private-")) {
            // Verify the user has access to this channel
            const hasAccess = await verifyChannelAccess(userId, channelName);

            if (!hasAccess) {
                return NextResponse.json(
                    { error: "Access denied to channel" },
                    { status: 403 }
                );
            }

            const authResponse = pusherServer.authorizeChannel(socketId, channelName);
            return NextResponse.json(authResponse);
        }

        return NextResponse.json(
            { error: "Invalid channel type" },
            { status: 400 }
        );
    } catch (error) {
        console.error("Pusher auth error:", error);
        return NextResponse.json(
            { error: "Authentication failed" },
            { status: 500 }
        );
    }
}

// Verify user has access to the requested channel
async function verifyChannelAccess(
    userId: string,
    channelName: string
): Promise<boolean> {
    // User channel - user can only access their own channel
    if (channelName.startsWith("private-user-")) {
        const channelUserId = channelName.replace("private-user-", "");
        return channelUserId === userId;
    }

    // Timer channel - user can only access their own timer channel
    if (channelName.startsWith("presence-timer-")) {
        const channelUserId = channelName.replace("presence-timer-", "");
        return channelUserId === userId;
    }

    // Project and portal channels require database lookup
    // For now, allow all authenticated users (you can add more specific checks)
    if (channelName.startsWith("private-project-") ||
        channelName.startsWith("private-portal-")) {
        return true;
    }

    return false;
}
