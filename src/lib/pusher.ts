import Pusher from "pusher";
import PusherClient from "pusher-js";

// Server-side Pusher client (for triggering events)
export const pusherServer = new Pusher({
    appId: process.env.PUSHER_APP_ID!,
    key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
    secret: process.env.PUSHER_SECRET!,
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    useTLS: true,
});

// Client-side Pusher singleton
let pusherClientInstance: PusherClient | null = null;

export const getPusherClient = () => {
    if (typeof window === "undefined") {
        return null;
    }

    if (!pusherClientInstance) {
        pusherClientInstance = new PusherClient(
            process.env.NEXT_PUBLIC_PUSHER_KEY!,
            {
                cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
                authEndpoint: "/api/pusher/auth",
            }
        );
    }

    return pusherClientInstance;
};

// Channel names
export const CHANNELS = {
    // Private channel for a specific user
    user: (userId: string) => `private-user-${userId}`,

    // Private channel for a specific client portal
    portal: (clientId: string) => `private-portal-${clientId}`,

    // Private channel for project updates
    project: (projectId: string) => `private-project-${projectId}`,

    // Presence channel for timer sync
    timer: (userId: string) => `presence-timer-${userId}`,
} as const;

// Event types
export const EVENTS = {
    // Notifications
    NOTIFICATION: "notification",

    // Messages
    MESSAGE_NEW: "message:new",
    MESSAGE_READ: "message:read",

    // Projects
    PROJECT_UPDATE: "project:update",
    TASK_UPDATE: "task:update",
    MILESTONE_UPDATE: "milestone:update",

    // Invoices
    INVOICE_SENT: "invoice:sent",
    INVOICE_PAID: "invoice:paid",
    INVOICE_VIEWED: "invoice:viewed",

    // Change Requests
    CHANGE_REQUEST_NEW: "change-request:new",
    CHANGE_REQUEST_UPDATE: "change-request:update",

    // Timer
    TIMER_START: "timer:start",
    TIMER_STOP: "timer:stop",
    TIMER_SYNC: "timer:sync",
} as const;

// Helper types for events
export type EventType = (typeof EVENTS)[keyof typeof EVENTS];
export type ChannelType = (typeof CHANNELS)[keyof typeof CHANNELS];
