import type {
    InvoiceData,
    MessageData,
    NotificationData,
    ProjectUpdateData,
    TaskUpdateData,
    TimerSyncData,
} from "@/hooks/use-pusher";
import { prisma } from "@/lib/db";
import { CHANNELS, EVENTS, pusherServer } from "@/lib/pusher";

// Send a notification to a user and store it in the database
export async function sendNotification(
    userId: string,
    notification: Omit<NotificationData, "id" | "createdAt">
) {
    // Store in database
    const dbNotification = await prisma.notification.create({
        data: {
            userId,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            linkUrl: notification.link,
        },
    });

    // Send via Pusher
    const notificationData: NotificationData = {
        id: dbNotification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        link: notification.link,
        createdAt: dbNotification.createdAt.toISOString(),
    };

    await pusherServer.trigger(
        CHANNELS.user(userId),
        EVENTS.NOTIFICATION,
        notificationData
    );

    return dbNotification;
}

// Send a message notification to a client portal
export async function sendPortalMessage(
    clientId: string,
    message: MessageData
) {
    await pusherServer.trigger(
        CHANNELS.portal(clientId),
        EVENTS.MESSAGE_NEW,
        message
    );
}

// Send project update to client portal
export async function sendProjectUpdate(
    clientId: string,
    update: ProjectUpdateData
) {
    await pusherServer.trigger(
        CHANNELS.portal(clientId),
        EVENTS.PROJECT_UPDATE,
        update
    );
}

// Send task update to project channel
export async function sendTaskUpdate(
    projectId: string,
    update: TaskUpdateData
) {
    await pusherServer.trigger(
        CHANNELS.project(projectId),
        EVENTS.TASK_UPDATE,
        update
    );
}

// Send invoice notification to client portal
export async function sendInvoiceNotification(
    clientId: string,
    invoice: InvoiceData,
    eventType: typeof EVENTS.INVOICE_SENT | typeof EVENTS.INVOICE_PAID | typeof EVENTS.INVOICE_VIEWED
) {
    await pusherServer.trigger(
        CHANNELS.portal(clientId),
        eventType,
        invoice
    );
}

// Sync timer state across devices
export async function syncTimer(
    userId: string,
    timerData: TimerSyncData
) {
    await pusherServer.trigger(
        CHANNELS.timer(userId),
        timerData.action === "start"
            ? EVENTS.TIMER_START
            : timerData.action === "stop"
                ? EVENTS.TIMER_STOP
                : EVENTS.TIMER_SYNC,
        timerData
    );
}

// Helper to get user's Clerk ID from database user ID
export async function getUserClerkId(userId: string): Promise<string | null> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { clerkId: true },
    });
    return user?.clerkId || null;
}

// Helper to notify developer when client performs an action
export async function notifyDeveloper(
    developerId: string,
    notification: {
        type: string;
        title: string;
        message: string;
        link?: string;
    }
) {
    return sendNotification(developerId, notification);
}

// Helper to notify client (via their portal) of updates
export async function notifyClient(
    clientId: string,
    notification: {
        type: string;
        title: string;
        message: string;
        link?: string;
    }
) {
    // Get client to find their developer (for storing notification)
    const client = await prisma.client.findUnique({
        where: { id: clientId },
        select: {
            id: true,
            portalSlug: true,
        },
    });

    if (!client) return null;

    // Send real-time event to portal
    await pusherServer.trigger(
        CHANNELS.portal(clientId),
        EVENTS.NOTIFICATION,
        {
            id: `temp-${Date.now()}`,
            ...notification,
            createdAt: new Date().toISOString(),
        }
    );

    return { portalSlug: client.portalSlug };
}
