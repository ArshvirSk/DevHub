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
  Clock,
  ExternalLink,
  MessageSquare,
  Package,
  Play,
  Send,
  ShoppingCart,
  Upload,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function SellerOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  const [message, setMessage] = useState("");
  const [deliveryTitle, setDeliveryTitle] = useState("");
  const [deliveryDescription, setDeliveryDescription] = useState("");
  const [deliveryPreviewUrl, setDeliveryPreviewUrl] = useState("");

  const utils = api.useUtils();
  const { data: order, isLoading } = api.orders.getById.useQuery({
    id: orderId,
  });

  const startOrder = api.orders.startOrder.useMutation({
    onSuccess: () => {
      utils.orders.getById.invalidate({ id: orderId });
    },
  });

  const submitDelivery = api.orders.submitDelivery.useMutation({
    onSuccess: () => {
      utils.orders.getById.invalidate({ id: orderId });
      setDeliveryTitle("");
      setDeliveryDescription("");
      setDeliveryPreviewUrl("");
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
            <Link href="/seller/orders">
              <Button>View My Orders</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between max-w-6xl">
          <div className="flex items-center gap-4">
            <Link href="/seller/orders">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="font-semibold">Order {order.orderNumber}</h1>
              <Badge className={getStatusColor(order.status)}>
                {order.status.replace(/_/g, " ")}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/seller/dashboard">
              <Button variant="ghost">Dashboard</Button>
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
                  Ordered on {formatDate(order.createdAt)} • Earn{" "}
                  {formatPrice(order.sellerEarnings)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  {order.buyer.imageUrl ? (
                    <Image
                      src={order.buyer.imageUrl}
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
                      {order.buyer.firstName} {order.buyer.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">Buyer</p>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Your Earnings</p>
                    <p className="font-medium text-green-600">
                      {formatPrice(order.sellerEarnings)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Delivery Time</p>
                    <p className="font-medium">{order.deliveryDays} days</p>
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

            {/* Buyer Requirements */}
            {order.requirements && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Buyer Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap">{order.requirements}</p>
                </CardContent>
              </Card>
            )}

            {/* Action Cards */}
            {order.status === "REQUIREMENTS_SUBMITTED" && (
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Play className="h-5 w-5" />
                    Start Working
                  </CardTitle>
                  <CardDescription>
                    Review the requirements and start working on this order
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => startOrder.mutate({ orderId })}
                    disabled={startOrder.isPending}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Order
                  </Button>
                </CardContent>
              </Card>
            )}

            {(order.status === "IN_PROGRESS" ||
              order.status === "REVISION_REQUESTED") && (
              <Card className="border-purple-200 bg-purple-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Submit Delivery
                  </CardTitle>
                  <CardDescription>
                    {order.status === "REVISION_REQUESTED"
                      ? "Address the revision requests and submit your updated work"
                      : "Submit your completed work for the buyer to review"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button>
                        <Upload className="h-4 w-4 mr-2" />
                        Submit Delivery
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Submit Your Delivery</DialogTitle>
                        <DialogDescription>
                          Provide the completed work for the buyer to review
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">
                            Title
                          </label>
                          <Input
                            placeholder="e.g., Version 1 - Initial Delivery"
                            value={deliveryTitle}
                            onChange={(e) => setDeliveryTitle(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">
                            Preview URL
                          </label>
                          <Input
                            placeholder="https://your-preview-link.com"
                            value={deliveryPreviewUrl}
                            onChange={(e) =>
                              setDeliveryPreviewUrl(e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">
                            Description (Optional)
                          </label>
                          <Textarea
                            placeholder="Describe what you've completed, any notes for the buyer..."
                            value={deliveryDescription}
                            onChange={(e) =>
                              setDeliveryDescription(e.target.value)
                            }
                            rows={4}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          onClick={() =>
                            submitDelivery.mutate({
                              orderId,
                              title: deliveryTitle,
                              description: deliveryDescription,
                              previewUrl: deliveryPreviewUrl,
                            })
                          }
                          disabled={
                            submitDelivery.isPending || !deliveryTitle.trim()
                          }
                        >
                          Submit Delivery
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            )}

            {order.status === "DELIVERED" && (
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Awaiting Buyer Review
                  </CardTitle>
                  <CardDescription>
                    The buyer is reviewing your delivery. They can accept or
                    request revisions.
                  </CardDescription>
                </CardHeader>
              </Card>
            )}

            {order.status === "COMPLETED" && (
              <Card className="border-emerald-200 bg-emerald-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-700">
                    <Check className="h-5 w-5" />
                    Order Completed
                  </CardTitle>
                  <CardDescription>
                    Great job! This order has been completed successfully.
                    Earned: {formatPrice(order.sellerEarnings)}
                  </CardDescription>
                </CardHeader>
              </Card>
            )}

            {/* Revision Requests */}
            {order.revisionRequests.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Revision Requests</CardTitle>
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
                        {revision.screenshotUrl && (
                          <a
                            href={revision.screenshotUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mt-2"
                          >
                            <ExternalLink className="h-3 w-3" />
                            View Screenshot
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Delivery History */}
            {order.deliveries.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Delivery History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {order.deliveries.map((delivery) => (
                      <div key={delivery.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">
                            {delivery.title} (v{delivery.version})
                          </h4>
                          <Badge
                            variant={
                              delivery.status === "APPROVED"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {delivery.status}
                          </Badge>
                        </div>
                        {delivery.previewUrl && (
                          <a
                            href={delivery.previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {delivery.previewUrl}
                          </a>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          Submitted on {formatDate(delivery.createdAt)}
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
                          msg.senderId === order.sellerId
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
                            className="rounded-full shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                            <User className="h-4 w-4" />
                          </div>
                        )}
                        <div
                          className={`max-w-[70%] p-3 rounded-lg ${
                            msg.senderId === order.sellerId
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
                  <span className="text-muted-foreground">Order Amount</span>
                  <span className="font-medium">
                    {formatPrice(order.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Platform Fee</span>
                  <span className="text-muted-foreground">
                    -{formatPrice(order.platformFee)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="font-medium">Your Earnings</span>
                  <span className="font-bold text-green-600">
                    {formatPrice(order.sellerEarnings)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Order Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge className={getStatusColor(order.status)}>
                    {order.status.replace(/_/g, " ")}
                  </Badge>
                </div>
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

            {/* Quick Actions */}
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Link href="/seller/orders" className="block">
                  <Button variant="outline" className="w-full">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Orders
                  </Button>
                </Link>
                <Link href="/seller/dashboard" className="block">
                  <Button variant="outline" className="w-full">
                    Dashboard
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
