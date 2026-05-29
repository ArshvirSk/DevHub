"use client";

import { CHANNELS, EVENTS, getPusherClient } from "@/lib/pusher";
import type { Channel } from "pusher-js";
import { useEffect, useRef, useState } from "react";

// Hook to subscribe to a Pusher channel
export function usePusherChannel(channelName: string) {
    const [channel, setChannel] = useState<Channel | null>(null);
    const pusher = getPusherClient();

    useEffect(() => {
        if (!pusher) return;

        const ch = pusher.subscribe(channelName);
        setChannel(ch);

        return () => {
            pusher.unsubscribe(channelName);
            setChannel(null);
        };
    }, [channelName, pusher]);

    return channel;
}

// Hook to listen for a specific event on a channel
export function usePusherEvent<T>(
    channel: Channel | null,
    eventName: string,
    callback: (data: T) => void
) {
    const callbackRef = useRef(callback);
    callbackRef.current = callback;

    useEffect(() => {
        if (!channel) return;

        const handler = (data: T) => {
            callbackRef.current(data);
        };

        channel.bind(eventName, handler);

        return () => {
            channel.unbind(eventName, handler);
        };
    }, [channel, eventName]);
}

// Hook for user-specific real-time events
export function useUserNotifications(
    userId: string | null,
    onNotification: (notification: NotificationData) => void
) {
    const channelName = userId ? CHANNELS.user(userId) : "";
    const channel = usePusherChannel(channelName);

    usePusherEvent<NotificationData>(channel, EVENTS.NOTIFICATION, onNotification);

    return channel;
}

// Hook for portal-specific events (for clients)
export function usePortalEvents(
    clientId: string | null,
    handlers: {
        onMessage?: (data: MessageData) => void;
        onProjectUpdate?: (data: ProjectUpdateData) => void;
        onInvoice?: (data: InvoiceData) => void;
    }
) {
    const channelName = clientId ? CHANNELS.portal(clientId) : "";
    const channel = usePusherChannel(channelName);

    usePusherEvent<MessageData>(channel, EVENTS.MESSAGE_NEW, (data) => {
        handlers.onMessage?.(data);
    });

    usePusherEvent<ProjectUpdateData>(channel, EVENTS.PROJECT_UPDATE, (data) => {
        handlers.onProjectUpdate?.(data);
    });

    usePusherEvent<InvoiceData>(channel, EVENTS.INVOICE_SENT, (data) => {
        handlers.onInvoice?.(data);
    });

    return channel;
}

// Hook for project-specific events
export function useProjectEvents(
    projectId: string | null,
    handlers: {
        onTaskUpdate?: (data: TaskUpdateData) => void;
        onMilestoneUpdate?: (data: MilestoneUpdateData) => void;
        onChangeRequest?: (data: ChangeRequestData) => void;
    }
) {
    const channelName = projectId ? CHANNELS.project(projectId) : "";
    const channel = usePusherChannel(channelName);

    usePusherEvent<TaskUpdateData>(channel, EVENTS.TASK_UPDATE, (data) => {
        handlers.onTaskUpdate?.(data);
    });

    usePusherEvent<MilestoneUpdateData>(channel, EVENTS.MILESTONE_UPDATE, (data) => {
        handlers.onMilestoneUpdate?.(data);
    });

    usePusherEvent<ChangeRequestData>(channel, EVENTS.CHANGE_REQUEST_NEW, (data) => {
        handlers.onChangeRequest?.(data);
    });

    return channel;
}

// Hook for timer sync (presence channel)
export function useTimerSync(
    userId: string | null,
    onTimerSync: (data: TimerSyncData) => void
) {
    const channelName = userId ? CHANNELS.timer(userId) : "";
    const channel = usePusherChannel(channelName);

    usePusherEvent<TimerSyncData>(channel, EVENTS.TIMER_SYNC, onTimerSync);
    usePusherEvent<TimerSyncData>(channel, EVENTS.TIMER_START, onTimerSync);
    usePusherEvent<TimerSyncData>(channel, EVENTS.TIMER_STOP, onTimerSync);

    return channel;
}

// Type definitions for event data
export interface NotificationData {
    id: string;
    type: string;
    title: string;
    message: string;
    link?: string;
    createdAt: string;
}

export interface MessageData {
    id: string;
    content: string;
    senderId: string;
    senderName: string;
    senderType: "developer" | "client";
    createdAt: string;
}

export interface ProjectUpdateData {
    projectId: string;
    projectName: string;
    type: "status" | "progress" | "milestone";
    oldValue?: string;
    newValue: string;
}

export interface TaskUpdateData {
    taskId: string;
    taskName: string;
    type: "status" | "assignee" | "due_date";
    oldValue?: string;
    newValue: string;
}

export interface MilestoneUpdateData {
    milestoneId: string;
    milestoneName: string;
    type: "status" | "due_date";
    oldValue?: string;
    newValue: string;
}

export interface ChangeRequestData {
    id: string;
    title: string;
    description: string;
    status: string;
    impact: string;
    createdAt: string;
}

export interface InvoiceData {
    id: string;
    invoiceNumber: string;
    amount: number;
    status: string;
    dueDate: string;
}

export interface TimerSyncData {
    action: "start" | "stop" | "sync";
    taskId?: string;
    projectId?: string;
    startTime?: string;
    elapsed?: number;
    isRunning: boolean;
}
