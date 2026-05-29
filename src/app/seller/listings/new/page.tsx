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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/trpc";
import { UserButton } from "@clerk/nextjs";
import {
  ArrowLeft,
  DollarSign,
  Image as ImageIcon,
  LayoutGrid,
  ListOrdered,
  Package,
  Plus,
  ShoppingCart,
  X,
} from "lucide-react";
import Link from "next/link";
import Sidebar from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useState } from "react";

const LISTING_TYPES = [
  { value: "WEBSITE_TEMPLATE", label: "Website Template" },
  { value: "CUSTOM_WEBSITE", label: "Custom Website" },
  { value: "WEB_APP", label: "Web Application" },
  { value: "LANDING_PAGE", label: "Landing Page" },
  { value: "MAINTENANCE", label: "Maintenance Package" },
  { value: "CONSULTATION", label: "Consultation" },
  { value: "OTHER", label: "Other" },
];

export default function NewListingPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [type, setType] = useState<string>("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("7");
  const [revisions, setRevisions] = useState("2");
  const [previewUrl, setPreviewUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [features, setFeatures] = useState<string[]>([""]);
  const [requirements, setRequirements] = useState("");

  const { data: categories } = api.listings.getCategories.useQuery();

  const createListing = api.listings.create.useMutation({
    onSuccess: (listing) => {
      router.push(`/seller/listings/${listing.id}`);
    },
    onError: (error) => {
      console.error("Failed to create listing:", error);
      setIsSubmitting(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent, publish = false) => {
    e.preventDefault();
    setIsSubmitting(true);

    const filteredFeatures = features.filter((f) => f.trim());

    await createListing.mutateAsync({
      title,
      description,
      shortDescription: shortDescription || undefined,
      type: type as any,
      category,
      price: Math.round(parseFloat(price) * 100), // Convert to cents
      deliveryDays: parseInt(deliveryDays),
      revisions: parseInt(revisions),
      previewUrl: previewUrl || undefined,
      thumbnailUrl: thumbnailUrl || undefined,
      features: filteredFeatures.length > 0 ? filteredFeatures : undefined,
      requirements: requirements || undefined,
    });
  };

  const addFeature = () => {
    setFeatures([...features, ""]);
  };

  const updateFeature = (index: number, value: string) => {
    const newFeatures = [...features];
    newFeatures[index] = value;
    setFeatures(newFeatures);
  };

  const removeFeature = (index: number) => {
    if (features.length > 1) {
      setFeatures(features.filter((_, i) => i !== index));
    }
  };

  const isValid =
    title.length >= 3 &&
    description.length >= 50 &&
    type &&
    category &&
    parseFloat(price) >= 1;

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
          <div className="flex items-center gap-4">
            <Link href="/seller/listings">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Create New Listing</h1>
              <p className="text-muted-foreground">
                Add a new service or template to sell
              </p>
            </div>
          </div>
          <UserButton />
        </header>

        <form onSubmit={(e) => handleSubmit(e)}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Describe your service or template
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., Professional Business Website Template"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      maxLength={100}
                    />
                    <p className="text-xs text-muted-foreground">
                      {title.length}/100 characters
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shortDescription">
                      Short Description (displayed in search)
                    </Label>
                    <Textarea
                      id="shortDescription"
                      placeholder="A brief summary that appears in listings..."
                      value={shortDescription}
                      onChange={(e) => setShortDescription(e.target.value)}
                      rows={2}
                      maxLength={200}
                    />
                    <p className="text-xs text-muted-foreground">
                      {shortDescription.length}/200 characters
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Full Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your service in detail. What's included? What makes it unique? What will the buyer get?"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={6}
                    />
                    <p className="text-xs text-muted-foreground">
                      {description.length} characters (minimum 50)
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Type *</Label>
                      <Select value={type} onValueChange={setType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {LISTING_TYPES.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map((cat) => (
                            <SelectItem key={cat.id} value={cat.slug}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Features */}
              <Card>
                <CardHeader>
                  <CardTitle>Features</CardTitle>
                  <CardDescription>
                    What&apos;s included in this listing?
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {features.map((feature, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        placeholder="e.g., Responsive design"
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeFeature(index)}
                        disabled={features.length === 1}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addFeature}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Feature
                  </Button>
                </CardContent>
              </Card>

              {/* Media */}
              <Card>
                <CardHeader>
                  <CardTitle>Media & Preview</CardTitle>
                  <CardDescription>
                    Add images and preview links
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
                    <Input
                      id="thumbnailUrl"
                      placeholder="https://example.com/image.jpg"
                      value={thumbnailUrl}
                      onChange={(e) => setThumbnailUrl(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Main image shown in marketplace
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="previewUrl">Live Preview URL</Label>
                    <Input
                      id="previewUrl"
                      placeholder="https://demo.example.com"
                      value={previewUrl}
                      onChange={(e) => setPreviewUrl(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Live demo link for buyers to preview
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Requirements */}
              <Card>
                <CardHeader>
                  <CardTitle>Buyer Requirements</CardTitle>
                  <CardDescription>
                    What information do you need from buyers?
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="e.g., Please provide your brand colors, logo, and content for each page..."
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    rows={4}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Pricing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Pricing
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price (USD) *</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        $
                      </span>
                      <Input
                        id="price"
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="0.00"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="pl-7"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Minimum $1.00. Platform takes 10% fee.
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label htmlFor="deliveryDays">Delivery Time (days)</Label>
                    <Input
                      id="deliveryDays"
                      type="number"
                      min="1"
                      value={deliveryDays}
                      onChange={(e) => setDeliveryDays(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="revisions">Revisions Included</Label>
                    <Input
                      id="revisions"
                      type="number"
                      min="0"
                      value={revisions}
                      onChange={(e) => setRevisions(e.target.value)}
                    />
                  </div>

                  {price && (
                    <div className="p-3 bg-muted rounded-lg text-sm">
                      <div className="flex justify-between mb-1">
                        <span>Your price</span>
                        <span>${parseFloat(price || "0").toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Platform fee (10%)</span>
                        <span>
                          -${(parseFloat(price || "0") * 0.1).toFixed(2)}
                        </span>
                      </div>
                      <Separator className="my-2" />
                      <div className="flex justify-between font-medium text-green-600">
                        <span>You&apos;ll earn</span>
                        <span>
                          ${(parseFloat(price || "0") * 0.9).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Preview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5" />
                    Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg overflow-hidden">
                    <div className="aspect-video bg-muted flex items-center justify-center">
                      {thumbnailUrl ? (
                        <img
                          src={thumbnailUrl}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="h-12 w-12 text-muted-foreground/50" />
                      )}
                    </div>
                    <div className="p-3">
                      <p className="font-medium line-clamp-1">
                        {title || "Your listing title"}
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {shortDescription || "Short description..."}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <Badge variant="secondary">
                          {type
                            ? LISTING_TYPES.find((t) => t.value === type)?.label
                            : "Type"}
                        </Badge>
                        <span className="font-bold">
                          ${parseFloat(price || "0").toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="space-y-3">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={!isValid || isSubmitting}
                >
                  {isSubmitting ? "Creating..." : "Create Listing"}
                </Button>
                <Link href="/seller/listings">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
