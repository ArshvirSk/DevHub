"use client";

import { NotificationData, useUserNotifications } from "@/hooks/use-pusher";
import { useUser } from "@clerk/nextjs";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "sonner";

interface NotificationsContextType {
  notifications: NotificationData[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotification: (id: string) => void;
}

const NotificationsContext = createContext<NotificationsContextType | null>(
  null,
);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user, isLoaded } = useUser();
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  // Subscribe to real-time notifications
  useUserNotifications(isLoaded && user ? user.id : null, (notification) => {
    // Add new notification to the list
    setNotifications((prev) => [notification, ...prev]);

    // Show toast notification
    toast(notification.title, {
      description: notification.message,
      action: notification.link
        ? {
            label: "View",
            onClick: () => {
              window.location.href = notification.link!;
            },
          }
        : undefined,
    });
  });

  // Load initial notifications from API
  useEffect(() => {
    if (!isLoaded || !user) return;

    fetch("/api/notifications")
      .then((res) => res.json())
      .then((data) => {
        if (data.notifications) {
          setNotifications(data.notifications);
          // Mark already-read notifications
          const readSet = new Set<string>(
            data.notifications
              .filter((n: NotificationData & { isRead: boolean }) => n.isRead)
              .map((n: NotificationData) => n.id),
          );
          setReadIds(readSet);
        }
      })
      .catch(console.error);
  }, [isLoaded, user]);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  const markAsRead = (id: string) => {
    setReadIds((prev) => new Set(prev).add(id));
    // Also update on server
    fetch(`/api/notifications/${id}/read`, { method: "POST" }).catch(
      console.error,
    );
  };

  const markAllAsRead = () => {
    const allIds = new Set(notifications.map((n) => n.id));
    setReadIds(allIds);
    // Also update on server
    fetch("/api/notifications/read-all", { method: "POST" }).catch(
      console.error,
    );
  };

  const clearNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        clearNotification,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationsProvider",
    );
  }
  return context;
}
