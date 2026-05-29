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
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/trpc";
import {
  ArrowLeft,
  DollarSign,
  ImageIcon,
  Loader2,
  Plus,
  Save,
  X,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function EditListingPage() {
  const params = useParams();
  const router = useRouter();
  const listingId = params.id as string;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<string>("WEBSITE_TEMPLATE");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [features, setFeatures] = useState<string[]>([""]);
  const [mediaUrls, setMediaUrls] = useState<string[]>([""]);
  const [requirements, setRequirements] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("7");
  const [revisions, setRevisions] = useState("3");
  const [previewUrl, setPreviewUrl] = useState("");

  const { data: categories } = api.listings.getCategories.useQuery();
  const { data: listing, isLoading: loadingListing } =
    api.listings.getMyListings.useQuery();
  const utils = api.useUtils();

  const updateListing = api.listings.update.useMutation({
    onSuccess: () => {
      utils.listings.getMyListings.invalidate();
      router.push("/seller/listings");
    },
  });

  // Load existing listing data
  useEffect(() => {
    if (listing) {
      const currentListing = listing.find((l) => l.id === listingId);
      if (currentListing) {
        setTitle(currentListing.title);
        setDescription(currentListing.description || "");
        setType(String(currentListing.type || "WEBSITE_TEMPLATE"));
        setCategory((currentListing as any).category || (currentListing as any).categoryId || "");
        setPrice(String(currentListing.price));
        setFeatures(
          Array.isArray(currentListing.features) &&
            currentListing.features.length > 0
            ? (currentListing.features as string[])
            : [""],
        );
        setMediaUrls(
          Array.isArray((currentListing as any).mediaUrls) &&
            (currentListing as any).mediaUrls.length > 0
            ? ((currentListing as any).mediaUrls as string[])
            : [""],
        );
        setRequirements(currentListing.requirements || "");
        setDeliveryDays(String(currentListing.deliveryDays));
        setRevisions(String(currentListing.revisions));
        setPreviewUrl(currentListing.previewUrl || "");
      }
    }
  }, [listing, listingId]);

  const addFeature = () => setFeatures([...features, ""]);
  const removeFeature = (index: number) => {
    if (features.length > 1) {
      setFeatures(features.filter((_, i) => i !== index));
    }
  };
  const updateFeature = (index: number, value: string) => {
    const updated = [...features];
    updated[index] = value;
    setFeatures(updated);
  };

  const addMediaUrl = () => setMediaUrls([...mediaUrls, ""]);
  const removeMediaUrl = (index: number) => {
    if (mediaUrls.length > 1) {
      setMediaUrls(mediaUrls.filter((_, i) => i !== index));
    }
  };
  const updateMediaUrl = (index: number, value: string) => {
    const updated = [...mediaUrls];
    updated[index] = value;
    setMediaUrls(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    updateListing.mutate({
      id: listingId,
      title,
      description,
      type: type as any,
      category: category || undefined,
      price: parseFloat(price),
      features: features.filter((f) => f.trim() !== ""),
      images: mediaUrls.filter((u) => u.trim() !== ""),
      requirements,
      deliveryDays: parseInt(deliveryDays),
      revisions: parseInt(revisions),
      previewUrl: previewUrl || undefined,
    });
  };

  if (loadingListing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const currentListing = listing?.find((l) => l.id === listingId);
  if (!currentListing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Listing Not Found</h1>
          <p className="text-muted-foreground mb-4">
            This listing doesn&apos;t exist or you don&apos;t have access to it.
          </p>
          <Button asChild>
            <Link href="/seller/listings">Back to Listings</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/seller/listings">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Edit Listing</h1>
              <p className="text-sm text-muted-foreground">
                Update your listing details
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Update your listing title and description
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Modern SaaS Landing Page Template"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your listing in detail..."
                      rows={6}
                      required
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Listing Type</Label>
                      <Select
                        value={type}
                        onValueChange={(v) => setType(v)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="TEMPLATE">Template</SelectItem>
                          <SelectItem value="SERVICE">
                            Custom Service
                          </SelectItem>
                          <SelectItem value="MAINTENANCE">
                            Maintenance Package
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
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
                    List what&apos;s included in this listing
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {features.map((feature, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                        placeholder="e.g., Responsive design"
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
                    size="sm"
                    onClick={addFeature}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Feature
                  </Button>
                </CardContent>
              </Card>

              {/* Media */}
              <Card>
                <CardHeader>
                  <CardTitle>Media</CardTitle>
                  <CardDescription>
                    Add images and preview URL for your listing
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Images (URLs)</Label>
                    {mediaUrls.map((url, index) => (
                      <div key={index} className="flex gap-2">
                        <div className="relative flex-1">
                          <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            className="pl-10"
                            value={url}
                            onChange={(e) =>
                              updateMediaUrl(index, e.target.value)
                            }
                            placeholder="https://example.com/image.jpg"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeMediaUrl(index)}
                          disabled={mediaUrls.length === 1}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addMediaUrl}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Image
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="previewUrl">
                      Live Preview URL (optional)
                    </Label>
                    <Input
                      id="previewUrl"
                      value={previewUrl}
                      onChange={(e) => setPreviewUrl(e.target.value)}
                      placeholder="https://demo.example.com"
                    />
                    <p className="text-xs text-muted-foreground">
                      Link to a live demo of your template or service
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
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="e.g., 1. Logo files (PNG, SVG)&#10;2. Brand colors&#10;3. Company description&#10;4. Contact information"
                    rows={5}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Pricing & Preview */}
            <div className="space-y-6">
              {/* Current Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        currentListing.status === "ACTIVE"
                          ? "default"
                          : currentListing.status === "DRAFT"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {currentListing.status}
                    </Badge>
                    {!currentListing.isActive &&
                      currentListing.status === "ACTIVE" && (
                        <Badge variant="outline">Paused</Badge>
                      )}
                  </div>
                </CardContent>
              </Card>

              {/* Pricing */}
              <Card>
                <CardHeader>
                  <CardTitle>Pricing</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Base Price</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        className="pl-10"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="99.00"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deliveryDays">Delivery Time (days)</Label>
                    <Input
                      id="deliveryDays"
                      type="number"
                      min="1"
                      value={deliveryDays}
                      onChange={(e) => setDeliveryDays(e.target.value)}
                      required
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
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Preview Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Preview</CardTitle>
                  <CardDescription>
                    How your listing will appear
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg overflow-hidden">
                    {mediaUrls[0] && mediaUrls[0].trim() !== "" ? (
                      <img
                        src={mediaUrls[0]}
                        alt="Preview"
                        className="w-full aspect-video object-cover"
                      />
                    ) : (
                      <div className="w-full aspect-video bg-muted flex items-center justify-center">
                        <ImageIcon className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                    <div className="p-3">
                      <h3 className="font-semibold truncate">
                        {title || "Listing Title"}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {description || "Description..."}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <Badge variant="secondary">{type}</Badge>
                        <span className="font-bold text-primary">
                          ${price || "0.00"}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={updateListing.isPending}
              >
                {updateListing.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>

              {updateListing.isError && (
                <p className="text-sm text-destructive text-center">
                  Failed to update listing. Please try again.
                </p>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
