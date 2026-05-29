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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDistanceToNow } from "date-fns";
import {
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  MessageSquarePlus,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface FeedbackLink {
  token: string;
  targetUrl: string;
  createdAt: string;
  expiresAt: string;
  isActive: boolean;
  feedbackUrl: string;
  isExpired: boolean;
}

interface FeedbackLinkManagerProps {
  projectId: string;
  projectName: string;
  className?: string;
}

export function FeedbackLinkManager({
  projectId,
  projectName,
  className,
}: FeedbackLinkManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [links, setLinks] = useState<FeedbackLink[]>([]);
  const [targetUrl, setTargetUrl] = useState("");
  const [expiresInDays, setExpiresInDays] = useState(30);
  const [newLinkUrl, setNewLinkUrl] = useState<string | null>(null);

  const loadLinks = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/feedback?projectId=${projectId}`);
      const data = await response.json();
      if (data.feedbackLinks) {
        setLinks(data.feedbackLinks);
      }
    } catch {
      toast.error("Failed to load feedback links");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      loadLinks();
      setNewLinkUrl(null);
    }
  };

  const createLink = async () => {
    if (!targetUrl.trim()) {
      toast.error("Please enter a target URL");
      return;
    }

    // Validate URL
    try {
      new URL(targetUrl);
    } catch {
      toast.error("Please enter a valid URL (including https://)");
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          targetUrl,
          expiresInDays,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Feedback link created!");
        setNewLinkUrl(data.feedbackUrl);
        setTargetUrl("");
        loadLinks();
      } else {
        toast.error(data.error || "Failed to create link");
      }
    } catch {
      toast.error("Failed to create feedback link");
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className={className}>
          <MessageSquarePlus className="h-4 w-4 mr-2" />
          Client Feedback
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Client Feedback Links
          </DialogTitle>
          <DialogDescription>
            Share feedback links with clients to collect visual feedback on{" "}
            {projectName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Create new link */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Create New Link</CardTitle>
              <CardDescription>
                Generate a shareable link for your client to submit feedback
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="targetUrl">Website URL</Label>
                <Input
                  id="targetUrl"
                  type="url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://staging.example.com"
                />
                <p className="text-xs text-muted-foreground">
                  The URL where you want to collect feedback (e.g., staging
                  site)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="expires">Expires In</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="expires"
                    type="number"
                    value={expiresInDays}
                    onChange={(e) =>
                      setExpiresInDays(parseInt(e.target.value) || 30)
                    }
                    className="w-20"
                    min={1}
                    max={365}
                  />
                  <span className="text-sm text-muted-foreground">days</span>
                </div>
              </div>

              <Button
                onClick={createLink}
                disabled={isCreating || !targetUrl.trim()}
              >
                {isCreating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Link2 className="h-4 w-4 mr-2" />
                    Generate Link
                  </>
                )}
              </Button>

              {newLinkUrl && (
                <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                  <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">
                    ✓ Link created! Share this with your client:
                  </p>
                  <div className="flex items-center gap-2">
                    <Input
                      value={newLinkUrl}
                      readOnly
                      className="text-sm bg-white dark:bg-slate-900"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(newLinkUrl)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" asChild>
                      <a
                        href={newLinkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Existing links */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Existing Feedback Links</h4>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : links.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Link2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No feedback links created yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {links.map((link) => (
                  <div
                    key={link.token}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      link.isExpired ? "bg-slate-50 opacity-60" : "bg-white"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium truncate">
                          {link.targetUrl}
                        </p>
                        {link.isExpired ? (
                          <Badge variant="secondary">Expired</Badge>
                        ) : (
                          <Badge variant="default" className="bg-green-600">
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Created{" "}
                        {formatDistanceToNow(new Date(link.createdAt), {
                          addSuffix: true,
                        })}{" "}
                        • Expires{" "}
                        {formatDistanceToNow(new Date(link.expiresAt), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 ml-4">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => copyToClipboard(link.feedbackUrl)}
                        disabled={link.isExpired}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        asChild
                        disabled={link.isExpired}
                      >
                        <a
                          href={link.feedbackUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
