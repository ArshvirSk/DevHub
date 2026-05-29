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
import {
  AlertCircle,
  ArrowRight,
  Circle,
  Highlighter,
  Loader2,
  Type,
} from "lucide-react";
import { useRef, useState } from "react";

interface VisualFeedbackToolProps {
  deliveryId: string;
  deliveryTitle: string;
  screenshotUrl: string;
}

type AnnotationType = "circle" | "arrow" | "text" | "highlight";

interface Annotation {
  id: string;
  x: number;
  y: number;
  color: string;
  text?: string;
  type: AnnotationType;
}

export default function VisualFeedbackTool({
  deliveryId,
  deliveryTitle,
  screenshotUrl,
}: VisualFeedbackToolProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTool, setSelectedTool] = useState<AnnotationType>("circle");
  const [selectedColor, setSelectedColor] = useState("#ff0000");
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const canvasRef = useRef<HTMLDivElement>(null);

  const utils = api.useUtils();

  const createRevisionMutation = api.deliveries.createRevision.useMutation({
    onSuccess: () => {
      utils.deliveries.getById.invalidate({ id: deliveryId });
      setTitle("");
      setDescription("");
      setAnnotations([]);
      setIsOpen(false);
    },
  });

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newAnnotation: Annotation = {
      id: Math.random().toString(36),
      x,
      y,
      color: selectedColor,
      type: selectedTool,
    };

    setAnnotations([...annotations, newAnnotation]);
  };

  const handleRemoveAnnotation = (id: string) => {
    setAnnotations(annotations.filter((a) => a.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    await createRevisionMutation.mutateAsync({
      deliveryId,
      title,
      description,
      screenshotUrl,
      annotations: annotations.map((a) => ({
        x: a.x,
        y: a.y,
        color: a.color,
        text: a.text,
        type: a.type,
      })),
      priority: "MEDIUM",
    });
  };

  const annotationIcons = {
    circle: Circle,
    arrow: ArrowRight,
    text: Type,
    highlight: Highlighter,
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <AlertCircle className="mr-2 h-4 w-4" />
        Request Revisions
      </Button>

      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Request Revisions - {deliveryTitle}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title and Description */}
          <div>
            <Label>Issue Title *</Label>
            <Input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Button color needs to be darker"
              required
            />
          </div>

          <div>
            <Label>Description *</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what needs to be changed and why..."
              className="min-h-20"
              required
            />
          </div>

          {/* Annotation Tools */}
          <div className="space-y-3">
            <Label>Annotation Tools</Label>
            <div className="flex gap-2 flex-wrap items-center">
              {(
                ["circle", "arrow", "text", "highlight"] as AnnotationType[]
              ).map((tool) => {
                const Icon = annotationIcons[tool];
                return (
                  <Button
                    key={tool}
                    type="button"
                    variant={selectedTool === tool ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedTool(tool)}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {tool.charAt(0).toUpperCase() + tool.slice(1)}
                  </Button>
                );
              })}

              <div className="ml-4 flex items-center gap-2">
                <Label>Color:</Label>
                <input
                  type="color"
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="h-8 w-12 rounded cursor-pointer"
                />
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Click on the screenshot below to add annotations
            </p>
          </div>

          {/* Screenshot with Annotations Canvas */}
          <div
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="relative bg-muted rounded-lg overflow-hidden cursor-crosshair border-2 border-dashed border-muted-foreground/20"
          >
            <img
              src={screenshotUrl}
              alt="Delivery screenshot"
              className="w-full h-auto block"
            />

            {/* Render Annotations */}
            {annotations.map((annotation) => (
              <div
                key={annotation.id}
                className="absolute"
                style={{
                  left: `${annotation.x}px`,
                  top: `${annotation.y}px`,
                }}
              >
                {annotation.type === "circle" && (
                  <>
                    <div
                      className="w-12 h-12 rounded-full border-2"
                      style={{
                        borderColor: annotation.color,
                        transform: "translate(-50%, -50%)",
                      }}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="h-5 w-5 absolute -top-2 -right-2"
                      onClick={() => handleRemoveAnnotation(annotation.id)}
                    >
                      ×
                    </Button>
                  </>
                )}

                {annotation.type === "arrow" && (
                  <>
                    <svg
                      width="40"
                      height="40"
                      viewBox="0 0 40 40"
                      className="absolute -top-5 -left-5"
                    >
                      <line
                        x1="5"
                        y1="5"
                        x2="35"
                        y2="35"
                        stroke={annotation.color}
                        strokeWidth="2"
                      />
                      <polygon
                        points="35,35 30,25 33,30"
                        fill={annotation.color}
                      />
                    </svg>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="h-5 w-5 absolute"
                      onClick={() => handleRemoveAnnotation(annotation.id)}
                    >
                      ×
                    </Button>
                  </>
                )}

                {annotation.type === "text" && (
                  <>
                    <div
                      className="bg-yellow-300 text-black text-xs font-bold px-2 py-1 rounded"
                      style={{
                        transform: "translate(-50%, -50%)",
                        backgroundColor: annotation.color,
                      }}
                    >
                      !
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="h-5 w-5 absolute -top-2 -right-2"
                      onClick={() => handleRemoveAnnotation(annotation.id)}
                    >
                      ×
                    </Button>
                  </>
                )}

                {annotation.type === "highlight" && (
                  <>
                    <div
                      className="w-16 h-8 border-2 border-dashed"
                      style={{
                        borderColor: annotation.color,
                        backgroundColor: `${annotation.color}20`,
                        transform: "translate(-50%, -50%)",
                      }}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="h-5 w-5 absolute -top-2 -right-2"
                      onClick={() => handleRemoveAnnotation(annotation.id)}
                    >
                      ×
                    </Button>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Annotations List */}
          {annotations.length > 0 && (
            <div className="text-sm text-muted-foreground">
              {annotations.length} annotation
              {annotations.length !== 1 ? "s" : ""} added
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={
                createRevisionMutation.isPending ||
                !title.trim() ||
                !description.trim()
              }
            >
              {createRevisionMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Submit Feedback
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={createRevisionMutation.isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
