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
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/trpc";
import { UserButton } from "@clerk/nextjs";
import {
  ArrowUpRight,
  ClipboardList,
  DollarSign,
  LayoutGrid,
  ListOrdered,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShoppingCart,
  Star,
} from "lucide-react";
import Link from "next/link";
import Sidebar from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function SellerDashboard() {
  const pathname = usePathname();
  const { data: stats, isLoading: statsLoading } =
    api.orders.getSellerStats.useQuery();
  const { data: listings, isLoading: listingsLoading } =
    api.listings.getMyListings.useQuery();
  const { data: recentOrders, isLoading: ordersLoading } =
    api.orders.getSellerOrders.useQuery({ status: undefined });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount / 100);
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
      <Sidebar
        items={[
          { href: "/seller/dashboard", icon: LayoutGrid, label: "Dashboard" },
          { href: "/seller/listings", icon: Package, label: "My Listings" },
          { href: "/seller/orders", icon: ListOrdered, label: "Orders" },
          { href: "/seller/messages", icon: MessageSquare, label: "Messages" },
          { href: "/seller/earnings", icon: DollarSign, label: "Earnings" },
        ]}
      />

      {/* Main Content */}
      <main className="lg:ml-64 p-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Seller Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your listings and orders
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/seller/listings/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Listing
              </Button>
            </Link>
            <UserButton />
          </div>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <ListOrdered className="h-4 w-4" />
                    <span className="text-sm">Total Orders</span>
                  </div>
                  <p className="text-3xl font-bold">
                    {stats?.totalOrders ?? 0}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <ClipboardList className="h-4 w-4" />
                    <span className="text-sm">Active Orders</span>
                  </div>
                  <p className="text-3xl font-bold">
                    {stats?.activeOrders ?? 0}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-sm">Total Earnings</span>
                  </div>
                  <p className="text-3xl font-bold">
                    {formatCurrency(stats?.totalEarnings ?? 0)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <RefreshCw className="h-4 w-4" />
                    <span className="text-sm">Pending Revisions</span>
                  </div>
                  <p className="text-3xl font-bold">
                    {stats?.pendingRevisions ?? 0}
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>Your latest orders</CardDescription>
              </div>
              <Link href="/seller/orders">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : recentOrders?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <ListOrdered className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No orders yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentOrders?.slice(0, 5).map((order) => (
                    <Link
                      key={order.id}
                      href={`/seller/orders/${order.id}`}
                      className="block"
                    >
                      <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{order.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {order.buyer.firstName} {order.buyer.lastName} •{" "}
                            {order.orderNumber}
                          </p>
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status.replace("_", " ")}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Listings */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>My Listings</CardTitle>
                <CardDescription>
                  Your active products & services
                </CardDescription>
              </div>
              <Link href="/seller/listings/new">
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {listingsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : listings?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No listings yet</p>
                  <Link href="/seller/listings/new">
                    <Button variant="link" size="sm">
                      Create your first listing
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {listings?.slice(0, 5).map((listing) => (
                    <Link
                      key={listing.id}
                      href={`/seller/listings/${listing.id}`}
                      className="block"
                    >
                      <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted transition-colors">
                        <div className="h-12 w-12 rounded-lg bg-linear-to-br from-blue-100 to-purple-100 flex items-center justify-center shrink-0">
                          <Package className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {listing.title}
                          </p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{formatCurrency(listing.price)}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              {listing.rating?.toFixed(1) || "New"}
                            </span>
                            <span>•</span>
                            <span>{listing._count.orders} orders</span>
                          </div>
                        </div>
                        <Badge
                          variant={listing.isActive ? "default" : "secondary"}
                        >
                          {listing.status}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks for sellers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href="/seller/listings/new">
                <Button
                  variant="outline"
                  className="w-full h-24 flex-col gap-2"
                >
                  <Plus className="h-6 w-6" />
                  <span>Create Listing</span>
                </Button>
              </Link>
              <Link href="/seller/orders">
                <Button
                  variant="outline"
                  className="w-full h-24 flex-col gap-2"
                >
                  <ListOrdered className="h-6 w-6" />
                  <span>View Orders</span>
                </Button>
              </Link>
              <Link href="/seller/messages">
                <Button
                  variant="outline"
                  className="w-full h-24 flex-col gap-2"
                >
                  <MessageSquare className="h-6 w-6" />
                  <span>Messages</span>
                </Button>
              </Link>
              <Link href="/marketplace">
                <Button
                  variant="outline"
                  className="w-full h-24 flex-col gap-2"
                >
                  <ShoppingCart className="h-6 w-6" />
                  <span>Marketplace</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
