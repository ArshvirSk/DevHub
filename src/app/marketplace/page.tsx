"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/trpc";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { Clock, Search, ShoppingCart, Star, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function MarketplacePage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | undefined>();
  const [sortBy, setSortBy] = useState<
    "newest" | "price_low" | "price_high" | "popular" | "rating"
  >("popular");

  const { data: categories } = api.listings.getCategories.useQuery();
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    api.listings.browse.useInfiniteQuery(
      {
        search: search || undefined,
        category,
        sortBy,
        limit: 12,
      },
      {
        getNextPageParam: (lastPage) => lastPage.nextCursor,
      },
    );

  const listings = data?.pages.flatMap((page) => page.listings) ?? [];

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price / 100);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/marketplace" className="flex items-center gap-2">
            <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl">DevHub</span>
          </Link>

          <div className="flex-1 max-w-xl mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates, websites, services..."
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <nav className="flex items-center gap-4">
            <SignedIn>
              <Link href="/seller/dashboard">
                <Button variant="ghost">Sell</Button>
              </Link>
              <Link href="/orders">
                <Button variant="ghost">My Orders</Button>
              </Link>
              <UserButton />
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <Button variant="ghost">Sign In</Button>
              </SignInButton>
              <SignInButton mode="modal">
                <Button>Get Started</Button>
              </SignInButton>
            </SignedOut>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Find the Perfect Website for Your Business
          </h1>
          <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto mb-8">
            Browse thousands of professional websites, templates, and services.
            Get exactly what you need with built-in change management.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Badge variant="secondary" className="text-sm py-1 px-3">
              <TrendingUp className="h-4 w-4 mr-1" />
              10,000+ Templates
            </Badge>
            <Badge variant="secondary" className="text-sm py-1 px-3">
              <Star className="h-4 w-4 mr-1" />
              Verified Sellers
            </Badge>
            <Badge variant="secondary" className="text-sm py-1 px-3">
              <Clock className="h-4 w-4 mr-1" />
              Fast Delivery
            </Badge>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-white border-b py-6">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 overflow-x-auto pb-2">
            <Button
              variant={!category ? "default" : "outline"}
              size="sm"
              onClick={() => setCategory(undefined)}
            >
              All
            </Button>
            {categories?.map((cat) => (
              <Button
                key={cat.id}
                variant={category === cat.slug ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory(cat.slug)}
              >
                {cat.name}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-muted-foreground">
            {listings.length} listings found
          </p>
          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as typeof sortBy)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Most Popular</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="price_low">Price: Low to High</SelectItem>
              <SelectItem value="price_high">Price: High to Low</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Listings Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-16">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No listings found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search or filters
            </p>
            <Button
              onClick={() => {
                setSearch("");
                setCategory(undefined);
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {listings.map((listing) => (
                <Link key={listing.id} href={`/listing/${listing.slug}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col">
                    <div className="relative h-48 bg-muted">
                      {listing.thumbnailUrl ? (
                        <Image
                          src={listing.thumbnailUrl}
                          alt={listing.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
                          <ShoppingCart className="h-12 w-12 text-muted-foreground/50" />
                        </div>
                      )}
                      <Badge className="absolute top-3 left-3">
                        {listing.type.replace("_", " ")}
                      </Badge>
                    </div>
                    <CardContent className="p-4 flex-1">
                      <h3 className="font-semibold line-clamp-2 mb-2">
                        {listing.title}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {listing.seller.imageUrl ? (
                          <Image
                            src={listing.seller.imageUrl}
                            alt=""
                            width={20}
                            height={20}
                            className="rounded-full"
                          />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-muted" />
                        )}
                        <span className="line-clamp-1">
                          {listing.seller.businessName ||
                            `${listing.seller.firstName} ${listing.seller.lastName}`}
                        </span>
                        {listing.seller.isVerified && (
                          <Badge variant="secondary" className="text-xs">
                            Verified
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                    <CardFooter className="p-4 pt-0 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">
                          {listing.rating?.toFixed(1) || "New"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          ({listing._count.reviews})
                        </span>
                      </div>
                      <p className="font-bold text-lg">
                        {formatPrice(listing.price)}
                      </p>
                    </CardFooter>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Load More */}
            {hasNextPage && (
              <div className="text-center mt-8">
                <Button
                  variant="outline"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? "Loading..." : "Load More"}
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-white py-8 mt-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg" />
              <span className="font-semibold">DevHub Marketplace</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} DevHub. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
