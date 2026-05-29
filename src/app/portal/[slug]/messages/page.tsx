"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Loader2, MessageSquare, Send } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { usePortal } from "../layout";

interface Message {
  id: string;
  content: string;
  isFromClient: boolean;
  isRead: boolean;
  createdAt: string;
  senderName: string;
}

interface Conversation {
  id: string;
  subject: string;
  projectName: string | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
}

export default function PortalMessagesPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { client } = usePortal();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<
    string | null
  >(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch conversations
  useEffect(() => {
    fetch(`/api/portal/${slug}/messages`)
      .then((res) => res.json())
      .then((data) => {
        setConversations(data.conversations || []);
        // Auto-select first conversation
        if (data.conversations?.length > 0 && !selectedConversation) {
          setSelectedConversation(data.conversations[0].id);
        }
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [slug]);

  // Fetch messages for selected conversation
  useEffect(() => {
    if (!selectedConversation) return;

    setIsLoadingMessages(true);
    fetch(`/api/portal/${slug}/messages/${selectedConversation}`)
      .then((res) => res.json())
      .then((data) => {
        setMessages(data.messages || []);
        // Mark as read
        markConversationAsRead(selectedConversation);
      })
      .catch(console.error)
      .finally(() => setIsLoadingMessages(false));
  }, [slug, selectedConversation]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const markConversationAsRead = async (conversationId: string) => {
    try {
      await fetch(`/api/portal/${slug}/messages/${conversationId}/read`, {
        method: "POST",
      });
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId ? { ...c, unreadCount: 0 } : c,
        ),
      );
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    setIsSending(true);
    try {
      const res = await fetch(
        `/api/portal/${slug}/messages/${selectedConversation}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: newMessage }),
        },
      );

      const data = await res.json();

      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
        setNewMessage("");
        inputRef.current?.focus();

        // Update conversation list
        setConversations((prev) =>
          prev.map((c) =>
            c.id === selectedConversation
              ? {
                  ...c,
                  lastMessage: newMessage,
                  lastMessageAt: new Date().toISOString(),
                }
              : c,
          ),
        );
      } else {
        toast.error(data.error || "Failed to send message");
      }
    } catch {
      toast.error("Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const formatTime = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } else if (days === 1) {
      return "Yesterday";
    } else if (days < 7) {
      return d.toLocaleDateString([], { weekday: "short" });
    } else {
      return d.toLocaleDateString([], { month: "short", day: "numeric" });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[600px]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Messages</h1>
        <p className="text-muted-foreground">Communicate with your developer</p>
      </div>

      {conversations.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Messages Yet</h3>
            <p className="text-muted-foreground">
              Your conversations will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="h-[600px]">
          <div className="grid h-full md:grid-cols-[300px_1fr]">
            {/* Conversation List */}
            <div className="border-r">
              <div className="p-4 border-b">
                <h3 className="font-semibold">Conversations</h3>
              </div>
              <ScrollArea className="h-[calc(600px-57px)]">
                {conversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation.id)}
                    className={cn(
                      "w-full p-4 text-left border-b hover:bg-muted/50 transition-colors",
                      selectedConversation === conversation.id && "bg-muted",
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 min-w-0 flex-1">
                        <p className="font-medium truncate">
                          {conversation.subject}
                        </p>
                        {conversation.projectName && (
                          <p className="text-xs text-muted-foreground">
                            {conversation.projectName}
                          </p>
                        )}
                        {conversation.lastMessage && (
                          <p className="text-sm text-muted-foreground truncate">
                            {conversation.lastMessage}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 ml-2">
                        {conversation.lastMessageAt && (
                          <span className="text-xs text-muted-foreground">
                            {formatTime(conversation.lastMessageAt)}
                          </span>
                        )}
                        {conversation.unreadCount > 0 && (
                          <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </ScrollArea>
            </div>

            {/* Messages */}
            <div className="flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Message Header */}
                  <div className="p-4 border-b">
                    <h3 className="font-semibold">
                      {
                        conversations.find((c) => c.id === selectedConversation)
                          ?.subject
                      }
                    </h3>
                  </div>

                  {/* Messages List */}
                  <ScrollArea className="flex-1 p-4">
                    {isLoadingMessages ? (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-6 w-6 animate-spin" />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {messages.map((message) => (
                          <div
                            key={message.id}
                            className={cn(
                              "flex gap-3",
                              message.isFromClient && "flex-row-reverse",
                            )}
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarFallback>
                                {message.senderName.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div
                              className={cn(
                                "max-w-[70%] rounded-lg p-3",
                                message.isFromClient
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted",
                              )}
                            >
                              <p className="text-sm whitespace-pre-wrap">
                                {message.content}
                              </p>
                              <p
                                className={cn(
                                  "text-xs mt-1",
                                  message.isFromClient
                                    ? "text-primary-foreground/70"
                                    : "text-muted-foreground",
                                )}
                              >
                                {formatTime(message.createdAt)}
                              </p>
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </ScrollArea>

                  {/* Message Input */}
                  <form onSubmit={sendMessage} className="p-4 border-t">
                    <div className="flex gap-2">
                      <Input
                        ref={inputRef}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        disabled={isSending}
                      />
                      <Button
                        type="submit"
                        disabled={isSending || !newMessage.trim()}
                      >
                        {isSending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Select a conversation
                </div>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
