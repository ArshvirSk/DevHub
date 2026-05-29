"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/trpc";
import { format } from "date-fns";
import {
  AlertCircle,
  CheckCircle,
  ExternalLink,
  File,
  Loader2,
  MessageCircle,
} from "lucide-react";
import { useState } from "react";
import VisualFeedbackTool from "./visual-feedback-tool";

interface DeliveryDetailProps {
  deliveryId: string;
}

const statusColors = {
  SUBMITTED: "bg-blue-500/10 text-blue-600",
  UNDER_REVIEW: "bg-yellow-500/10 text-yellow-600",
  REVISION_REQUESTED: "bg-orange-500/10 text-orange-600",
  APPROVED: "bg-green-500/10 text-green-600",
  COMPLETED: "bg-green-700/10 text-green-700",
  REJECTED: "bg-red-500/10 text-red-600",
};

const priorityColors = {
  LOW: "bg-green-500/10 text-green-600",
  MEDIUM: "bg-yellow-500/10 text-yellow-600",
  HIGH: "bg-orange-500/10 text-orange-600",
  URGENT: "bg-red-500/10 text-red-600",
};

export default function DeliveryDetail({ deliveryId }: DeliveryDetailProps) {
  const [commentText, setCommentText] = useState("");

  const { data: delivery, isLoading } = api.deliveries.getById.useQuery({
    id: deliveryId,
  });

  const utils = api.useUtils();

  const addCommentMutation = api.deliveries.addComment.useMutation({
    onSuccess: () => {
      utils.deliveries.getById.invalidate({ id: deliveryId });
      setCommentText("");
    },
  });

  const approveMutation = api.deliveries.approveDelivery.useMutation({
    onSuccess: () => {
      utils.deliveries.getById.invalidate({ id: deliveryId });
      utils.deliveries.listByProject.invalidate();
    },
  });

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    await addCommentMutation.mutateAsync({
      deliveryId,
      content: commentText,
    });
  };

  const handleApprove = async () => {
    await approveMutation.mutateAsync({
      deliveryId,
      feedback: "Approved by client",
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-24" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!delivery) {
    return <div className="text-center py-12">Delivery not found</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{delivery.title}</h1>
          <Badge
            className={
              statusColors[delivery.status as keyof typeof statusColors]
            }
          >
            {delivery.status.replace(/_/g, " ")}
          </Badge>
        </div>
        {delivery.description && (
          <p className="text-muted-foreground">{delivery.description}</p>
        )}
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Submitted</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {format(new Date(delivery.submittedAt), "MMM d, yyyy h:mm a")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Revisions Requested
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {(delivery as any)._count?.revisions || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              Comments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {(delivery as any)._count?.comments || 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* URLs and Files */}
      <Card>
        <CardHeader>
          <CardTitle>Links & Assets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {delivery.previewUrl && (
            <div>
              <p className="text-sm font-medium mb-1">Preview URL</p>
              <Button
                variant="outline"
                asChild
                className="w-full justify-start"
              >
                <a
                  href={delivery.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {delivery.previewUrl}
                </a>
              </Button>
            </div>
          )}

          {delivery.liveUrl && (
            <div>
              <p className="text-sm font-medium mb-1">Live URL</p>
              <Button
                variant="outline"
                asChild
                className="w-full justify-start"
              >
                <a
                  href={delivery.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {delivery.liveUrl}
                </a>
              </Button>
            </div>
          )}

          {delivery.files &&
            JSON.parse(delivery.files as string).length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Files</p>
                <div className="space-y-1">
                  {JSON.parse(delivery.files as string).map((file: any) => (
                    <Button
                      key={file.url}
                      variant="outline"
                      asChild
                      className="w-full justify-start"
                    >
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <File className="h-4 w-4 mr-2" />
                        {file.name}
                      </a>
                    </Button>
                  ))}
                </div>
              </div>
            )}
        </CardContent>
      </Card>

      {/* Tabs for Revisions and Comments */}
      <Tabs defaultValue="revisions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="revisions">
            <AlertCircle className="mr-2 h-4 w-4" />
            Revisions ({(delivery as any)._count?.revisions || 0})
          </TabsTrigger>
          <TabsTrigger value="comments">
            <MessageCircle className="mr-2 h-4 w-4" />
            Comments ({(delivery as any)._count?.comments || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="revisions" className="space-y-4">
          {delivery.status !== "APPROVED" && (
            <VisualFeedbackTool
              deliveryId={deliveryId}
              deliveryTitle={delivery.title}
              screenshotUrl={delivery.previewUrl || ""}
            />
          )}

          {((delivery as any).revisions?.length || 0) > 0 ? (
            <div className="space-y-4">
              {(delivery as any).revisions.map((revision: any) => (
                <Card key={revision.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {revision.title}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {format(
                            new Date(revision.createdAt),
                            "MMM d, yyyy h:mm a",
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          className={
                            priorityColors[
                              revision.priority as keyof typeof priorityColors
                            ]
                          }
                        >
                          {revision.priority}
                        </Badge>
                        <Badge className="bg-blue-500/10 text-blue-600">
                          {revision.status}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm">{revision.description}</p>

                    {revision.screenshotUrl && (
                      <div className="border rounded-lg overflow-hidden">
                        <img
                          src={revision.screenshotUrl}
                          alt="Revision screenshot"
                          className="w-full h-auto"
                        />
                      </div>
                    )}

                    {revision.sellerResponse && (
                      <div className="bg-muted p-3 rounded-lg">
                        <p className="text-sm font-medium mb-1">
                          Seller Response
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {revision.sellerResponse}
                        </p>
                      </div>
                    )}

                    {revision.comments && revision.comments.length > 0 && (
                      <div className="space-y-2 border-t pt-3">
                        {revision.comments.map((comment: any) => (
                          <div
                            key={comment.id}
                            className="bg-muted p-2 rounded text-sm"
                          >
                            <p className="font-medium">
                              {comment.author.firstName}
                            </p>
                            <p className="text-muted-foreground">
                              {comment.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <CheckCircle className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  No revisions requested yet
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="comments" className="space-y-4">
          {/* Comment Form */}
          <form onSubmit={handleAddComment} className="space-y-2">
            <Textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="min-h-20"
            />
            <Button
              type="submit"
              disabled={addCommentMutation.isPending || !commentText.trim()}
            >
              {addCommentMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Comment
            </Button>
          </form>

          {/* Comments List */}
          {((delivery as any).comments?.length || 0) > 0 ? (
            <div className="space-y-3">
              {(delivery as any).comments.map((comment: any) => (
                <Card key={comment.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">
                          {comment.author.firstName} {comment.author.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {format(
                            new Date(comment.createdAt),
                            "MMM d, yyyy h:mm a",
                          )}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm mt-2">{comment.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <MessageCircle className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No comments yet</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Approval Section */}
      {delivery.status === "REVISION_REQUESTED" && (
        <Card className="border-green-500/20 bg-green-500/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Ready to Approve?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Once approved, this delivery will be marked as complete and the
              handover will be finalized.
            </p>
            <Button
              onClick={handleApprove}
              disabled={approveMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {approveMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Approve Delivery
            </Button>
          </CardContent>
        </Card>
      )}

      {delivery.status === "APPROVED" && (
        <Card className="border-green-500/20 bg-green-500/5">
          <CardContent className="pt-6 flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-medium">
                Approved on{" "}
                {delivery.clientApprovedAt
                  ? format(new Date(delivery.clientApprovedAt), "MMM d, yyyy")
                  : ""}
              </p>
              {delivery.clientFeedback && (
                <p className="text-sm text-muted-foreground">
                  {delivery.clientFeedback}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
