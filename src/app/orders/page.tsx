"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/trpc";
import { UserButton } from "@clerk/nextjs";
import { ArrowRight, Clock, Package, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: orders, isLoading } = api.orders.getMyOrders.useQuery(
    statusFilter === "all" ? undefined : { status: statusFilter as any },
  );
  const { data: stats } = api.orders.getBuyerStats.useQuery();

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/marketplace" className="flex items-center gap-2">
              <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-xl">DevHub</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/marketplace">
              <Button variant="ghost">Browse</Button>
            </Link>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-1">My Orders</h1>
            <p className="text-muted-foreground">
              Track and manage your purchases
            </p>
          </div>
          <Link href="/marketplace">
            <Button>
              <ShoppingCart className="h-4 w-4 mr-2" />
              Browse Marketplace
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Package className="h-4 w-4" />
                <span className="text-sm">Total Orders</span>
              </div>
              <p className="text-3xl font-bold">{stats?.totalOrders ?? 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Clock className="h-4 w-4" />
                <span className="text-sm">Active Orders</span>
              </div>
              <p className="text-3xl font-bold">{stats?.activeOrders ?? 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Package className="h-4 w-4" />
                <span className="text-sm">Completed</span>
              </div>
              <p className="text-3xl font-bold">
                {stats?.completedOrders ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Tabs
          value={statusFilter}
          onValueChange={setStatusFilter}
          className="mb-6"
        >
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="IN_PROGRESS">In Progress</TabsTrigger>
            <TabsTrigger value="DELIVERED">Delivered</TabsTrigger>
            <TabsTrigger value="REVISION_REQUESTED">Revisions</TabsTrigger>
            <TabsTrigger value="COMPLETED">Completed</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Orders List */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : orders?.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
              <p className="text-muted-foreground mb-4">
                Browse the marketplace to find services and templates
              </p>
              <Link href="/marketplace">
                <Button>Browse Marketplace</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders?.map((order) => (
              <Link key={order.id} href={`/orders/${order.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Thumbnail */}
                      <div className="h-20 w-20 rounded-lg bg-muted flex-shrink-0 overflow-hidden">
                        {order.listing?.thumbnailUrl ? (
                          <Image
                            src={order.listing.thumbnailUrl}
                            alt=""
                            width={80}
                            height={80}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
                            <Package className="h-8 w-8 text-muted-foreground/50" />
                          </div>
                        )}
                      </div>

                      {/* Order Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold line-clamp-1">
                              {order.title}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {order.orderNumber} • Seller:{" "}
                              {order.seller?.businessName ||
                                `${order.seller?.firstName} ${order.seller?.lastName}`}
                            </p>
                          </div>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status.replace(/_/g, " ")}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-6 mt-3 text-sm">
                          <div>
                            <span className="text-muted-foreground">
                              Amount:{" "}
                            </span>
                            <span className="font-medium">
                              {formatPrice(order.amount)}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Ordered:{" "}
                            </span>
                            <span>{formatDate(order.createdAt)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Deadline:{" "}
                            </span>
                            <span>
                              {order.deadline
                                ? formatDate(order.deadline)
                                : "N/A"}
                            </span>
                          </div>
                        </div>

                        {/* Action Hints */}
                        {order.status === "PENDING_REQUIREMENTS" && (
                          <p className="text-sm text-yellow-600 mt-2 flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            Submit your requirements to get started
                          </p>
                        )}
                        {order.status === "DELIVERED" && (
                          <p className="text-sm text-green-600 mt-2 flex items-center gap-1">
                            <ArrowRight className="h-4 w-4" />
                            Review the delivery and accept or request revision
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
