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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/trpc";
import {
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton,
  useAuth,
} from "@clerk/nextjs";
import {
  ArrowLeft,
  Check,
  Clock,
  ExternalLink,
  RefreshCw,
  ShoppingCart,
  Star,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const slug = params.slug as string;

  const [selectedPackage, setSelectedPackage] = useState<string | undefined>();
  const [requirements, setRequirements] = useState("");
  const [isOrdering, setIsOrdering] = useState(false);

  const { data: listing, isLoading } = api.listings.getBySlug.useQuery({
    slug,
  });
  const createOrder = api.orders.create.useMutation({
    onSuccess: (order) => {
      router.push(`/orders/${order.id}`);
    },
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price / 100);
  };

  const handleOrder = async () => {
    if (!isSignedIn) {
      // Redirect to sign in
      router.push(
        "/sign-in?redirect=" + encodeURIComponent(window.location.pathname),
      );
      return;
    }

    setIsOrdering(true);
    try {
      await createOrder.mutateAsync({
        listingId: listing!.id,
        packageName: selectedPackage,
        requirements: requirements || undefined,
      });
    } catch (error) {
      console.error("Order failed:", error);
    } finally {
      setIsOrdering(false);
    }
  };

  const packages = listing?.packages as Array<{
    name: string;
    price: number;
    features: string[];
    deliveryDays: number;
    revisions: number;
  }> | null;

  const activePackage = packages?.find((p) => p.name === selectedPackage);
  const currentPrice = activePackage?.price ?? listing?.price ?? 0;
  const currentDeliveryDays =
    activePackage?.deliveryDays ?? listing?.deliveryDays ?? 7;
  const currentRevisions = activePackage?.revisions ?? listing?.revisions ?? 2;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Skeleton className="h-96 w-full rounded-lg" />
            </div>
            <div>
              <Skeleton className="h-64 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Listing Not Found</h2>
            <p className="text-muted-foreground mb-4">
              This listing may have been removed or is no longer available.
            </p>
            <Link href="/marketplace">
              <Button>Browse Marketplace</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/marketplace">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <nav className="text-sm text-muted-foreground">
              <Link href="/marketplace" className="hover:text-foreground">
                Marketplace
              </Link>
              <span className="mx-2">/</span>
              <span>{listing.category}</span>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/marketplace">
              <Button variant="ghost">
                <ShoppingCart className="h-4 w-4 mr-2" />
                DevHub
              </Button>
            </Link>
            <SignedIn>
              <Link href="/orders">
                <Button variant="ghost" size="sm">
                  My Orders
                </Button>
              </Link>
              <UserButton />
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </SignInButton>
            </SignedOut>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge>{listing.type.replace("_", " ")}</Badge>
                {listing.seller.isVerified && (
                  <Badge variant="secondary">Verified Seller</Badge>
                )}
              </div>
              <h1 className="text-3xl font-bold mb-4">{listing.title}</h1>

              {/* Seller Info */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {listing.seller.imageUrl ? (
                    <Image
                      src={listing.seller.imageUrl}
                      alt=""
                      width={40}
                      height={40}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      <User className="h-5 w-5" />
                    </div>
                  )}
                  <div>
                    <p className="font-medium">
                      {listing.seller.businessName ||
                        `${listing.seller.firstName} ${listing.seller.lastName}`}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>
                          {listing.seller.rating?.toFixed(1) || "New"}
                        </span>
                      </div>
                      <span>•</span>
                      <span>{listing.seller.reviewCount} reviews</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Image Gallery */}
            <div className="relative h-96 rounded-lg overflow-hidden bg-muted">
              {listing.thumbnailUrl ? (
                <Image
                  src={listing.thumbnailUrl}
                  alt={listing.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
                  <ShoppingCart className="h-24 w-24 text-muted-foreground/50" />
                </div>
              )}
            </div>

            {/* Preview/Demo Links */}
            {(listing.previewUrl || listing.demoUrl) && (
              <div className="flex gap-4">
                {listing.previewUrl && (
                  <a
                    href={listing.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Live Preview
                    </Button>
                  </a>
                )}
                {listing.demoUrl && (
                  <a
                    href={listing.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Demo
                    </Button>
                  </a>
                )}
              </div>
            )}

            {/* Tabs */}
            <Tabs defaultValue="description">
              <TabsList>
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="reviews">
                  Reviews ({listing._count.reviews})
                </TabsTrigger>
                <TabsTrigger value="seller">About Seller</TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="mt-6">
                <Card>
                  <CardContent className="pt-6 prose max-w-none">
                    <p className="whitespace-pre-wrap">{listing.description}</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="features" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    {listing.features &&
                    Array.isArray(listing.features) &&
                    listing.features.length > 0 ? (
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {(listing.features as string[]).map((feature, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted-foreground">
                        No features listed
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    {listing.reviews.length > 0 ? (
                      <div className="space-y-6">
                        {listing.reviews.map((review) => (
                          <div
                            key={review.id}
                            className="pb-6 border-b last:border-0"
                          >
                            <div className="flex items-center gap-3 mb-2">
                              {review.author.imageUrl ? (
                                <Image
                                  src={review.author.imageUrl}
                                  alt=""
                                  width={32}
                                  height={32}
                                  className="rounded-full"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                                  <User className="h-4 w-4" />
                                </div>
                              )}
                              <div>
                                <p className="font-medium">
                                  {review.author.firstName}{" "}
                                  {review.author.lastName}
                                </p>
                                <div className="flex items-center gap-1">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-4 w-4 ${
                                        i < review.rating
                                          ? "fill-yellow-400 text-yellow-400"
                                          : "text-gray-300"
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                            <p className="text-muted-foreground">
                              {review.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">
                        No reviews yet
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="seller" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      {listing.seller.imageUrl ? (
                        <Image
                          src={listing.seller.imageUrl}
                          alt=""
                          width={64}
                          height={64}
                          className="rounded-full"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                          <User className="h-8 w-8" />
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold">
                          {listing.seller.businessName ||
                            `${listing.seller.firstName} ${listing.seller.lastName}`}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Star className="h-4 w-4" />
                            {listing.seller.rating?.toFixed(1) || "New"} (
                            {listing.seller.reviewCount} reviews)
                          </span>
                          <span>
                            Member since{" "}
                            {new Date(listing.seller.createdAt).getFullYear()}
                          </span>
                        </div>
                        {listing.seller.bio && (
                          <p className="mt-4 text-muted-foreground">
                            {listing.seller.bio}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Order Panel */}
          <div>
            <div className="sticky top-24">
              {/* Package Selection */}
              {packages && packages.length > 0 && (
                <Card className="mb-4">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Select Package</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {packages.map((pkg) => (
                        <button
                          key={pkg.name}
                          onClick={() => setSelectedPackage(pkg.name)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            selectedPackage === pkg.name
                              ? "border-primary bg-primary/5"
                              : "hover:bg-muted"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{pkg.name}</span>
                            <span className="font-bold">
                              {formatPrice(pkg.price)}
                            </span>
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {pkg.deliveryDays} days • {pkg.revisions} revisions
                          </div>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Order Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">
                    {formatPrice(currentPrice)}
                  </CardTitle>
                  <CardDescription>Starting price</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Delivery Time
                    </span>
                    <span className="font-medium">
                      {currentDeliveryDays} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <RefreshCw className="h-4 w-4" />
                      Revisions
                    </span>
                    <span className="font-medium">
                      {currentRevisions} included
                    </span>
                  </div>

                  <Separator />

                  {/* Order Dialog */}
                  {isSignedIn ? (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="w-full" size="lg">
                          Order Now
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Place Order</DialogTitle>
                          <DialogDescription>
                            Describe your project requirements (optional - you
                            can submit later)
                          </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-4">
                          <div>
                            <h4 className="font-medium mb-1">
                              {listing.title}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {selectedPackage
                                ? `${selectedPackage} Package - `
                                : ""}
                              {formatPrice(currentPrice)} •{" "}
                              {currentDeliveryDays} days delivery
                            </p>
                          </div>

                          {listing.requirements && (
                            <div className="text-sm p-3 bg-muted rounded-lg">
                              <p className="font-medium mb-1">Requirements:</p>
                              <p className="text-muted-foreground">
                                {listing.requirements}
                              </p>
                            </div>
                          )}

                          <div>
                            <label className="text-sm font-medium mb-2 block">
                              Project Requirements (Optional)
                            </label>
                            <Textarea
                              placeholder="Describe what you need, your preferences, any specific details..."
                              value={requirements}
                              onChange={(e) => setRequirements(e.target.value)}
                              rows={4}
                            />
                          </div>
                        </div>

                        <DialogFooter>
                          <Button
                            onClick={handleOrder}
                            disabled={isOrdering}
                            className="w-full"
                          >
                            {isOrdering
                              ? "Placing Order..."
                              : `Pay ${formatPrice(currentPrice)}`}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  ) : (
                    <SignInButton mode="modal">
                      <Button className="w-full" size="lg">
                        Sign in to Order
                      </Button>
                    </SignInButton>
                  )}

                  {isSignedIn ? (
                    <Button variant="outline" className="w-full">
                      Contact Seller
                    </Button>
                  ) : (
                    <SignInButton mode="modal">
                      <Button variant="outline" className="w-full">
                        Sign in to Contact
                      </Button>
                    </SignInButton>
                  )}
                </CardContent>
              </Card>

              {/* Stats */}
              <div className="flex items-center justify-around mt-4 text-sm text-muted-foreground">
                <div className="text-center">
                  <p className="font-bold text-foreground">
                    {listing._count.orders}
                  </p>
                  <p>Orders</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-foreground">{listing.views}</p>
                  <p>Views</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-foreground flex items-center justify-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    {listing.rating?.toFixed(1) || "New"}
                  </p>
                  <p>Rating</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
