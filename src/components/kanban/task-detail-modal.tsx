"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/trpc";
import { format } from "date-fns";
import {
  AlertTriangle,
  Calendar,
  Clock,
  Loader2,
  Send,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";

interface TaskDetailModalProps {
  taskId: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TaskDetailModal({
  taskId,
  isOpen,
  onOpenChange,
}: TaskDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [commentText, setCommentText] = useState("");

  // Queries
  const { data: task, isLoading } = api.tasks.getById.useQuery(
    { id: taskId },
    { enabled: isOpen },
  );

  // Mutations
  const utils = api.useUtils();

  const updateMutation = api.tasks.update.useMutation({
    onSuccess: () => {
      utils.tasks.getById.invalidate({ id: taskId });
      setIsEditing(false);
    },
  });

  const deleteMutation = api.tasks.delete.useMutation({
    onSuccess: () => {
      utils.tasks.listByProject.invalidate();
      onOpenChange(false);
    },
  });

  const addCommentMutation = api.tasks.addComment.useMutation({
    onSuccess: () => {
      utils.tasks.getById.invalidate({ id: taskId });
      setCommentText("");
    },
  });

  const deleteCommentMutation = api.tasks.deleteComment.useMutation({
    onSuccess: () => {
      utils.tasks.getById.invalidate({ id: taskId });
    },
  });

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    estimatedMinutes: "",
    dueDate: "",
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || "",
        priority: task.priority,
        estimatedMinutes: task.estimatedMinutes?.toString() || "",
        dueDate: task.dueDate
          ? format(new Date(task.dueDate), "yyyy-MM-dd")
          : "",
      });
    }
  }, [task]);

  const handleSave = async () => {
    if (!formData.title.trim()) return;

    await updateMutation.mutateAsync({
      id: taskId,
      title: formData.title,
      description: formData.description || undefined,
      priority: formData.priority as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
      estimatedMinutes: formData.estimatedMinutes
        ? parseInt(formData.estimatedMinutes)
        : undefined,
      dueDate: formData.dueDate ? new Date(formData.dueDate) : null,
    });
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    await addCommentMutation.mutateAsync({
      taskId,
      content: commentText,
    });
  };

  const priorityColors = {
    LOW: "bg-green-500/10 text-green-600",
    MEDIUM: "bg-yellow-500/10 text-yellow-600",
    HIGH: "bg-orange-500/10 text-orange-600",
    URGENT: "bg-red-500/10 text-red-600",
  };

  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <Skeleton className="h-8 w-1/2" />
          <div className="space-y-4">
            <Skeleton className="h-20" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!task) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Task Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Task Content */}
          <div className="space-y-4">
            {isEditing ? (
              <>
                <div>
                  <Label>Title</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="Task title"
                  />
                </div>

                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Task description"
                    className="min-h-24"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Priority</Label>
                    <select
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          priority: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <Label>Estimated Time (minutes)</Label>
                    <Input
                      type="number"
                      value={formData.estimatedMinutes}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          estimatedMinutes: e.target.value,
                        }))
                      }
                      placeholder="0"
                      min="1"
                    />
                  </div>
                </div>

                <div>
                  <Label>Due Date</Label>
                  <Input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, dueDate: e.target.value }))
                    }
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={handleSave}
                    disabled={
                      updateMutation.isPending || !formData.title.trim()
                    }
                  >
                    {updateMutation.isPending && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    Save
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    disabled={updateMutation.isPending}
                  >
                    Cancel
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3 className="text-lg font-semibold">{task.title}</h3>
                  {task.description && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {task.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge
                    className={
                      priorityColors[
                        task.priority as keyof typeof priorityColors
                      ]
                    }
                  >
                    {task.priority}
                  </Badge>
                  <Badge variant="outline">{task.status}</Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  {task.dueDate && (
                    <div>
                      <p className="text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Due Date
                      </p>
                      <p className="font-medium">
                        {format(new Date(task.dueDate), "MMM d, yyyy")}
                      </p>
                    </div>
                  )}

                  {task.estimatedMinutes && (
                    <div>
                      <p className="text-muted-foreground flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        Estimated
                      </p>
                      <p className="font-medium">
                        {task.estimatedMinutes < 60
                          ? `${task.estimatedMinutes}m`
                          : `${Math.floor(task.estimatedMinutes / 60)}h ${
                              task.estimatedMinutes % 60
                            }m`}
                      </p>
                    </div>
                  )}

                  {task.actualMinutes > 0 && (
                    <div>
                      <p className="text-muted-foreground flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        Actual Time
                      </p>
                      <p className="font-medium">
                        {task.actualMinutes < 60
                          ? `${task.actualMinutes}m`
                          : `${Math.floor(task.actualMinutes / 60)}h ${
                              task.actualMinutes % 60
                            }m`}
                      </p>
                    </div>
                  )}

                  {((task as any)._count?.timeEntries || 0) > 0 && (
                    <div>
                      <p className="text-muted-foreground">Time Entries</p>
                      <p className="font-medium">{(task as any)._count.timeEntries}</p>
                    </div>
                  )}

                  {((task as any)._count?.comments || 0) > 0 && (
                    <div>
                      <p className="text-muted-foreground">Comments</p>
                      <p className="font-medium">{(task as any)._count.comments}</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteMutation.mutate({ id: taskId })}
                    disabled={deleteMutation.isPending}
                  >
                    {deleteMutation.isPending && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    Delete
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Comments Section */}
          <div className="border-t pt-4 space-y-4">
            <h4 className="font-semibold">
              Comments ({(task as any)._count?.comments || 0})
            </h4>

            {/* Comment Form */}
            <form onSubmit={handleAddComment} className="space-y-2">
              <Textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="min-h-16"
              />
              <Button
                type="submit"
                size="sm"
                disabled={addCommentMutation.isPending || !commentText.trim()}
              >
                {addCommentMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                <Send className="h-4 w-4 mr-2" />
                Comment
              </Button>
            </form>

            {/* Comments List */}
            {((task as any).comments?.length || 0) > 0 && (
              <div className="space-y-3">
                {(task as any).comments.map((comment: any) => (
                  <div
                    key={comment.id}
                    className="bg-muted p-3 rounded-lg space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm">
                        {comment.user.firstName} {comment.user.lastName}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() =>
                          deleteCommentMutation.mutate({
                            commentId: comment.id,
                          })
                        }
                        disabled={deleteCommentMutation.isPending}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {comment.content}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(comment.createdAt), "MMM d, h:mm a")}
                    </p>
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
