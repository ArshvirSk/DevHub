"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/trpc";
import Logo from "@/components/ui/logo";
import { UserButton } from "@clerk/nextjs";
import Image from "next/image";
import {
  ArrowRight,
  Clock,
  DollarSign,
  LayoutGrid,
  ListOrdered,
  Package,
  ShoppingCart,
  User,
} from "lucide-react";
import Sidebar from "@/components/ui/sidebar";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function SellerOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: orders, isLoading } = api.orders.getSellerOrders.useQuery(
    statusFilter === "all" ? undefined : { status: statusFilter as any },
  );
  const { data: stats } = api.orders.getSellerStats.useQuery();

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
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r p-4 hidden lg:block">
        <div className="flex items-center gap-3 mb-6">
          <div style={{ width: 32, height: 32 }}>
            <Logo />
          </div>
          <span className="font-bold text-lg">DevHub</span>
        </div>

        <nav className="space-y-1">
          {[
            { href: "/seller/dashboard", icon: LayoutGrid, label: "Dashboard" },
            { href: "/seller/listings", icon: Package, label: "My Listings" },
            { href: "/seller/orders", icon: ListOrdered, label: "Orders" },
          ].map((item) => {
            const pathname = usePathname();
            const isActive = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-muted hover:bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <item.icon className="h-4 w-4" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 p-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Orders</h1>
            <p className="text-muted-foreground">
              Manage and fulfill your orders
            </p>
          </div>
          <UserButton />
        </header>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <ListOrdered className="h-4 w-4" />
                <span className="text-sm">Total Orders</span>
              </div>
              <p className="text-3xl font-bold">{stats?.totalOrders ?? 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Clock className="h-4 w-4" />
                <span className="text-sm">Active</span>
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
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <DollarSign className="h-4 w-4" />
                <span className="text-sm">Total Earnings</span>
              </div>
              <p className="text-3xl font-bold text-green-600">
                {formatPrice(stats?.totalEarnings ?? 0)}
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
            <TabsTrigger value="REQUIREMENTS_SUBMITTED">New</TabsTrigger>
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
              <ListOrdered className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
              <p className="text-muted-foreground mb-4">
                Create listings to start receiving orders
              </p>
              <Link href="/seller/listings/new">
                <Button>Create Listing</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders?.map((order) => (
              <Link key={order.id} href={`/seller/orders/${order.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Thumbnail */}
                      <div className="h-20 w-20 rounded-lg bg-muted shrink-0 overflow-hidden">
                        {order.listing?.thumbnailUrl ? (
                          <Image
                            src={order.listing.thumbnailUrl}
                            alt=""
                            width={80}
                            height={80}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-blue-100 to-purple-100">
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
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              {order.buyer?.imageUrl ? (
                                <Image
                                  src={order.buyer.imageUrl}
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="rounded-full"
                                />
                              ) : (
                                <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center">
                                  <User className="h-3 w-3" />
                                </div>
                              )}
                              <span>
                                {order.buyer?.firstName} {order.buyer?.lastName}
                              </span>
                              <span>•</span>
                              <span>{order.orderNumber}</span>
                            </div>
                          </div>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status.replace(/_/g, " ")}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-6 mt-3 text-sm">
                          <div>
                            <span className="text-muted-foreground">
                              Earnings:{" "}
                            </span>
                            <span className="font-medium text-green-600">
                              {formatPrice(order.sellerEarnings)}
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
                        {order.status === "REQUIREMENTS_SUBMITTED" && (
                          <p className="text-sm text-blue-600 mt-2 flex items-center gap-1">
                            <ArrowRight className="h-4 w-4" />
                            Review requirements and start working
                          </p>
                        )}
                        {order.status === "REVISION_REQUESTED" && (
                          <p className="text-sm text-orange-600 mt-2 flex items-center gap-1">
                            <ArrowRight className="h-4 w-4" />
                            Buyer has requested revisions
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
