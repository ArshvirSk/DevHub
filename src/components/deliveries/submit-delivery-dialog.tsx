"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/trpc";
import { Loader2, Plus } from "lucide-react";
import { useState } from "react";

interface SubmitDeliveryDialogProps {
  projectId: string;
}

export default function SubmitDeliveryDialog({
  projectId,
}: SubmitDeliveryDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    previewUrl: "",
    liveUrl: "",
  });

  const utils = api.useUtils();

  const createMutation = api.deliveries.create.useMutation({
    onSuccess: () => {
      utils.deliveries.listByProject.invalidate({ projectId });
      setFormData({
        title: "",
        description: "",
        previewUrl: "",
        liveUrl: "",
      });
      setIsOpen(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    await createMutation.mutateAsync({
      projectId,
      title: formData.title,
      description: formData.description || undefined,
      previewUrl: formData.previewUrl || undefined,
      liveUrl: formData.liveUrl || undefined,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Button onClick={() => setIsOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        Submit Delivery
      </Button>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Submit Delivery for Review</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Title *</Label>
            <Input
              autoFocus
              value={formData.title}
              onChange={(e) =>
                setFormData((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="e.g., Homepage Design"
              required
            />
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) =>
                setFormData((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="What's included in this delivery?"
              className="min-h-20"
            />
          </div>

          <div>
            <Label>Preview URL</Label>
            <Input
              type="url"
              value={formData.previewUrl}
              onChange={(e) =>
                setFormData((p) => ({ ...p, previewUrl: e.target.value }))
              }
              placeholder="https://staging.example.com"
            />
          </div>

          <div>
            <Label>Live URL (optional)</Label>
            <Input
              type="url"
              value={formData.liveUrl}
              onChange={(e) =>
                setFormData((p) => ({ ...p, liveUrl: e.target.value }))
              }
              placeholder="https://example.com"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={createMutation.isPending || !formData.title.trim()}
            >
              {createMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Submit for Review
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
