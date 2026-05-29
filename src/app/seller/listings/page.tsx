"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/trpc";
import { UserButton } from "@clerk/nextjs";
import {
  Edit,
  ExternalLink,
  Eye,
  LayoutGrid,
  ListOrdered,
  Package,
  Pause,
  Play,
  Plus,
  ShoppingCart,
  Star,
  Trash2,
} from "lucide-react";
import Sidebar from "@/components/ui/sidebar";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function SellerListingsPage() {
  const utils = api.useUtils();
  const { data: listings, isLoading } = api.listings.getMyListings.useQuery();

  const toggleActive = api.listings.toggleActive.useMutation({
    onSuccess: () => {
      utils.listings.getMyListings.invalidate();
    },
  });

  const publishListing = api.listings.publish.useMutation({
    onSuccess: () => {
      utils.listings.getMyListings.invalidate();
    },
  });

  const deleteListing = api.listings.delete.useMutation({
    onSuccess: () => {
      utils.listings.getMyListings.invalidate();
    },
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price / 100);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      DRAFT: "bg-gray-100 text-gray-800",
      PENDING_REVIEW: "bg-yellow-100 text-yellow-800",
      ACTIVE: "bg-green-100 text-green-800",
      PAUSED: "bg-orange-100 text-orange-800",
      REJECTED: "bg-red-100 text-red-800",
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
        ]}
      />

      {/* Main Content */}
      <main className="lg:ml-64 p-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">My Listings</h1>
            <p className="text-muted-foreground">
              Manage your services and templates
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/seller/listings/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Listing
              </Button>
            </Link>
            <UserButton />
          </div>
        </header>

        {/* Listings */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : listings?.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No listings yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first listing to start selling
              </p>
              <Link href="/seller/listings/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Listing
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {listings?.map((listing) => (
              <Card
                key={listing.id}
                className="hover:shadow-md transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Thumbnail */}
                    <div className="h-24 w-24 rounded-lg bg-muted shrink-0 overflow-hidden">
                      {listing.thumbnailUrl ? (
                        <Image
                          src={listing.thumbnailUrl}
                          alt={listing.title}
                          width={96}
                          height={96}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-blue-100 to-purple-100">
                          <Package className="h-10 w-10 text-muted-foreground/50" />
                        </div>
                      )}
                    </div>

                    {/* Listing Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold line-clamp-1">
                            {listing.title}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {listing.shortDescription || listing.description}
                          </p>
                        </div>
                        <Badge className={getStatusColor(listing.status)}>
                          {listing.status}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-6 mt-3 text-sm">
                        <span className="font-bold text-lg">
                          {formatPrice(listing.price)}
                        </span>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Star className="h-4 w-4" />
                          {listing.rating?.toFixed(1) || "New"}
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Eye className="h-4 w-4" />
                          {listing.views} views
                        </div>
                        <div className="text-muted-foreground">
                          {listing._count.orders} orders
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-4">
                        {listing.status === "DRAFT" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              publishListing.mutate({ id: listing.id })
                            }
                            disabled={publishListing.isPending}
                          >
                            <Play className="h-4 w-4 mr-1" />
                            Publish
                          </Button>
                        )}

                        {listing.status === "ACTIVE" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              toggleActive.mutate({ id: listing.id })
                            }
                            disabled={toggleActive.isPending}
                          >
                            <Pause className="h-4 w-4 mr-1" />
                            Pause
                          </Button>
                        )}

                        {listing.status === "PAUSED" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              toggleActive.mutate({ id: listing.id })
                            }
                            disabled={toggleActive.isPending}
                          >
                            <Play className="h-4 w-4 mr-1" />
                            Resume
                          </Button>
                        )}

                        <Link href={`/seller/listings/${listing.id}/edit`}>
                          <Button size="sm" variant="outline">
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </Link>

                        {listing.isActive && (
                          <Link
                            href={`/listing/${listing.slug}`}
                            target="_blank"
                          >
                            <Button size="sm" variant="outline">
                              <ExternalLink className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </Link>
                        )}

                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => {
                            if (
                              confirm(
                                "Are you sure you want to delete this listing?",
                              )
                            ) {
                              deleteListing.mutate({ id: listing.id });
                            }
                          }}
                          disabled={
                            deleteListing.isPending || listing._count.orders > 0
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
