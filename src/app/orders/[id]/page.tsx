"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/trpc";
import { UserButton } from "@clerk/nextjs";
import {
  ArrowLeft,
  Check,
  CheckCircle,
  ExternalLink,
  FileText,
  MessageSquare,
  RefreshCw,
  Send,
  ShoppingCart,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  const [message, setMessage] = useState("");
  const [requirements, setRequirements] = useState("");
  const [revisionTitle, setRevisionTitle] = useState("");
  const [revisionDescription, setRevisionDescription] = useState("");

  const utils = api.useUtils();
  const { data: order, isLoading } = api.orders.getById.useQuery({
    id: orderId,
  });

  const submitRequirements = api.orders.submitRequirements.useMutation({
    onSuccess: () => {
      utils.orders.getById.invalidate({ id: orderId });
      setRequirements("");
    },
  });

  const approveDelivery = api.orders.approveDelivery.useMutation({
    onSuccess: () => {
      utils.orders.getById.invalidate({ id: orderId });
    },
  });

  const requestRevision = api.orders.requestRevision.useMutation({
    onSuccess: () => {
      utils.orders.getById.invalidate({ id: orderId });
      setRevisionTitle("");
      setRevisionDescription("");
    },
  });

  const sendMessage = api.orders.sendMessage.useMutation({
    onSuccess: () => {
      utils.orders.getById.invalidate({ id: orderId });
      setMessage("");
    },
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price / 100);
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING_REQUIREMENTS: "bg-yellow-100 text-yellow-800",
      REQUIREMENTS_SUBMITTED: "bg-blue-100 text-blue-800",
      IN_PROGRESS: "bg-purple-100 text-purple-800",
      DELIVERED: "bg-green-100 text-green-800",
      REVISION_REQUESTED: "bg-orange-100 text-orange-800",
      COMPLETED: "bg-emerald-100 text-emerald-800",
      CANCELLED: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusLabel = (status: string) => {
    return status.replace(/_/g, " ");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Order Not Found</h2>
            <p className="text-muted-foreground mb-4">
              This order may have been removed or you don&apos;t have access.
            </p>
            <Link href="/orders">
              <Button>View My Orders</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const latestDelivery = order.deliveries[0];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between max-w-6xl">
          <div className="flex items-center gap-4">
            <Link href="/orders">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="font-semibold">Order {order.orderNumber}</h1>
              <Badge className={getStatusColor(order.status)}>
                {getStatusLabel(order.status)}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/marketplace">
              <Button variant="ghost">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Marketplace
              </Button>
            </Link>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Info */}
            <Card>
              <CardHeader>
                <CardTitle>{order.title}</CardTitle>
                <CardDescription>
                  Ordered on {formatDate(order.createdAt)} •{" "}
                  {formatPrice(order.amount)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  {order.seller.imageUrl ? (
                    <Image
                      src={order.seller.imageUrl}
                      alt=""
                      width={48}
                      height={48}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                      <User className="h-6 w-6" />
                    </div>
                  )}
                  <div>
                    <p className="font-medium">
                      {order.seller.businessName ||
                        `${order.seller.firstName} ${order.seller.lastName}`}
                    </p>
                    <p className="text-sm text-muted-foreground">Seller</p>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Delivery Time</p>
                    <p className="font-medium">{order.deliveryDays} days</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Revisions</p>
                    <p className="font-medium">
                      {order.revisionsUsed} / {order.revisions} used
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Deadline</p>
                    <p className="font-medium">
                      {order.deadline ? formatDate(order.deadline) : "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Requirements Section */}
            {order.status === "PENDING_REQUIREMENTS" && order.isBuyer && (
              <Card className="border-yellow-200 bg-yellow-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Submit Your Requirements
                  </CardTitle>
                  <CardDescription>
                    Tell the seller what you need to get started
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Describe your project requirements, preferences, and any specific details..."
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    rows={4}
                    className="mb-4"
                  />
                  <Button
                    onClick={() =>
                      submitRequirements.mutate({ orderId, requirements })
                    }
                    disabled={
                      submitRequirements.isPending || !requirements.trim()
                    }
                  >
                    Submit Requirements
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Delivery Section */}
            {order.status === "DELIVERED" &&
              latestDelivery &&
              order.isBuyer && (
                <Card className="border-green-200 bg-green-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      Delivery Ready for Review
                    </CardTitle>
                    <CardDescription>
                      Version {latestDelivery.version} submitted on{" "}
                      {formatDate(latestDelivery.createdAt)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {latestDelivery.previewUrl && (
                      <div>
                        <p className="text-sm font-medium mb-2">Preview</p>
                        <a
                          href={latestDelivery.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-blue-600 hover:underline"
                        >
                          <ExternalLink className="h-4 w-4" />
                          {latestDelivery.previewUrl}
                        </a>
                      </div>
                    )}

                    {latestDelivery.description && (
                      <div>
                        <p className="text-sm font-medium mb-2">Description</p>
                        <p className="text-muted-foreground">
                          {latestDelivery.description}
                        </p>
                      </div>
                    )}

                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={() => approveDelivery.mutate({ orderId })}
                        disabled={approveDelivery.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Accept & Complete
                      </Button>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline">
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Request Revision
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Request a Revision</DialogTitle>
                            <DialogDescription>
                              Describe what changes you need. You have{" "}
                              {order.revisions - order.revisionsUsed} revisions
                              remaining.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div>
                              <label className="text-sm font-medium mb-2 block">
                                Title
                              </label>
                              <Input
                                placeholder="e.g., Change hero section colors"
                                value={revisionTitle}
                                onChange={(e) =>
                                  setRevisionTitle(e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium mb-2 block">
                                Description
                              </label>
                              <Textarea
                                placeholder="Describe the changes you need in detail..."
                                value={revisionDescription}
                                onChange={(e) =>
                                  setRevisionDescription(e.target.value)
                                }
                                rows={4}
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button
                              onClick={() =>
                                requestRevision.mutate({
                                  orderId,
                                  title: revisionTitle,
                                  description: revisionDescription,
                                })
                              }
                              disabled={
                                requestRevision.isPending ||
                                !revisionTitle.trim() ||
                                !revisionDescription.trim()
                              }
                            >
                              Submit Revision Request
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                </Card>
              )}

            {/* Completed */}
            {order.status === "COMPLETED" && (
              <Card className="border-emerald-200 bg-emerald-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle className="h-5 w-5" />
                    Order Completed
                  </CardTitle>
                  <CardDescription>
                    Completed on{" "}
                    {order.completedAt ? formatDate(order.completedAt) : "N/A"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {order.workspaceUrl && (
                    <div className="mb-4">
                      <p className="text-sm font-medium mb-2">Final Delivery</p>
                      <a
                        href={order.workspaceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-blue-600 hover:underline"
                      >
                        <ExternalLink className="h-4 w-4" />
                        View Final Result
                      </a>
                    </div>
                  )}
                  <p className="text-muted-foreground">
                    Thank you for your order! Consider leaving a review.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Revision Requests */}
            {order.revisionRequests.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RefreshCw className="h-5 w-5" />
                    Revision History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {order.revisionRequests.map((revision) => (
                      <div key={revision.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{revision.title}</h4>
                          <Badge
                            variant={
                              revision.status === "COMPLETED"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {revision.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {revision.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Requested on {formatDate(revision.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Messages */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Messages
                </CardTitle>
              </CardHeader>
              <CardContent>
                {order.messages.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No messages yet
                  </p>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto mb-4">
                    {order.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-3 ${
                          msg.senderId ===
                          (order.isBuyer ? order.buyerId : order.sellerId)
                            ? "flex-row-reverse"
                            : ""
                        }`}
                      >
                        {msg.sender.imageUrl ? (
                          <Image
                            src={msg.sender.imageUrl}
                            alt=""
                            width={32}
                            height={32}
                            className="rounded-full flex-shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                            <User className="h-4 w-4" />
                          </div>
                        )}
                        <div
                          className={`max-w-[70%] p-3 rounded-lg ${
                            msg.senderId ===
                            (order.isBuyer ? order.buyerId : order.sellerId)
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {formatDate(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && message.trim()) {
                        sendMessage.mutate({ orderId, content: message });
                      }
                    }}
                  />
                  <Button
                    onClick={() =>
                      sendMessage.mutate({ orderId, content: message })
                    }
                    disabled={sendMessage.isPending || !message.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-medium">
                    {formatPrice(order.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge className={getStatusColor(order.status)}>
                    {getStatusLabel(order.status)}
                  </Badge>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Date</span>
                  <span>{formatDate(order.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Deadline</span>
                  <span>
                    {order.deadline ? formatDate(order.deadline) : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Deliveries</span>
                  <span>{order.deliveries.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Revisions Used</span>
                  <span>
                    {order.revisionsUsed} / {order.revisions}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Progress Steps */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { status: "Order Placed", completed: true },
                    {
                      status: "Requirements Submitted",
                      completed: order.status !== "PENDING_REQUIREMENTS",
                    },
                    {
                      status: "In Progress",
                      completed: [
                        "IN_PROGRESS",
                        "DELIVERED",
                        "REVISION_REQUESTED",
                        "COMPLETED",
                      ].includes(order.status),
                    },
                    {
                      status: "Delivered",
                      completed: ["DELIVERED", "COMPLETED"].includes(
                        order.status,
                      ),
                    },
                    {
                      status: "Completed",
                      completed: order.status === "COMPLETED",
                    },
                  ].map((step, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          step.completed
                            ? "bg-green-500 text-white"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {step.completed ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <span className="text-xs">{i + 1}</span>
                        )}
                      </div>
                      <span
                        className={
                          step.completed
                            ? "font-medium"
                            : "text-muted-foreground"
                        }
                      >
                        {step.status}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
