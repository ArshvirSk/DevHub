"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Loader2,
  MousePointer2,
  Move,
  Pencil,
  Send,
  Square,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface ProjectInfo {
  id: string;
  name: string;
  clientName: string;
  developerName: string;
  primaryColor: string;
}

interface Annotation {
  id: string;
  type: "freehand" | "rectangle" | "circle" | "arrow" | "text";
  points?: { x: number; y: number }[];
  startX?: number;
  startY?: number;
  endX?: number;
  endY?: number;
  text?: string;
  color: string;
}

interface FeedbackWidgetProps {
  projectId: string;
  token: string;
  projectInfo: ProjectInfo;
  targetUrl: string;
}

type Tool = "select" | "freehand" | "rectangle" | "circle" | "arrow" | "text";

export function FeedbackWidget({
  projectId,
  token,
  projectInfo,
  targetUrl,
}: FeedbackWidgetProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [selectedElement, setSelectedElement] = useState<{
    selector: string;
    info: Record<string, string>;
  } | null>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [currentTool, setCurrentTool] = useState<Tool>("select");
  const [isDrawing, setIsDrawing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "task",
    priority: "MEDIUM",
    reporterName: "",
    reporterEmail: "",
  });

  const drawColor = projectInfo.primaryColor || "#FF0000";

  // Handle element selection in iframe
  const handleIframeClick = useCallback(
    (e: MessageEvent) => {
      if (e.data.type === "ELEMENT_SELECTED") {
        setSelectedElement({
          selector: e.data.selector,
          info: e.data.info,
        });
        // Auto-populate title based on element
        if (!formData.title) {
          setFormData((prev) => ({
            ...prev,
            title: `Feedback on: ${e.data.info.tagName || "element"}`,
          }));
        }
      } else if (e.data.type === "SCREENSHOT_CAPTURED") {
        setScreenshot(e.data.screenshot);
        setIsCapturing(false);
        setShowForm(true);
      }
    },
    [formData.title],
  );

  useEffect(() => {
    window.addEventListener("message", handleIframeClick);
    return () => window.removeEventListener("message", handleIframeClick);
  }, [handleIframeClick]);

  // Draw annotations on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !screenshot) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Draw all annotations
      annotations.forEach((annotation) => {
        ctx.strokeStyle = annotation.color;
        ctx.fillStyle = annotation.color;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";

        if (annotation.type === "freehand" && annotation.points) {
          ctx.beginPath();
          annotation.points.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
          });
          ctx.stroke();
        } else if (annotation.type === "rectangle") {
          const width = (annotation.endX || 0) - (annotation.startX || 0);
          const height = (annotation.endY || 0) - (annotation.startY || 0);
          ctx.strokeRect(
            annotation.startX || 0,
            annotation.startY || 0,
            width,
            height,
          );
        } else if (annotation.type === "circle") {
          const centerX =
            ((annotation.startX || 0) + (annotation.endX || 0)) / 2;
          const centerY =
            ((annotation.startY || 0) + (annotation.endY || 0)) / 2;
          const radiusX =
            Math.abs((annotation.endX || 0) - (annotation.startX || 0)) / 2;
          const radiusY =
            Math.abs((annotation.endY || 0) - (annotation.startY || 0)) / 2;
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
          ctx.stroke();
        } else if (annotation.type === "arrow") {
          const headlen = 15;
          const dx = (annotation.endX || 0) - (annotation.startX || 0);
          const dy = (annotation.endY || 0) - (annotation.startY || 0);
          const angle = Math.atan2(dy, dx);

          ctx.beginPath();
          ctx.moveTo(annotation.startX || 0, annotation.startY || 0);
          ctx.lineTo(annotation.endX || 0, annotation.endY || 0);
          ctx.lineTo(
            (annotation.endX || 0) - headlen * Math.cos(angle - Math.PI / 6),
            (annotation.endY || 0) - headlen * Math.sin(angle - Math.PI / 6),
          );
          ctx.moveTo(annotation.endX || 0, annotation.endY || 0);
          ctx.lineTo(
            (annotation.endX || 0) - headlen * Math.cos(angle + Math.PI / 6),
            (annotation.endY || 0) - headlen * Math.sin(angle + Math.PI / 6),
          );
          ctx.stroke();
        } else if (annotation.type === "text" && annotation.text) {
          ctx.font = "16px sans-serif";
          ctx.fillText(
            annotation.text,
            annotation.startX || 0,
            annotation.startY || 0,
          );
        }
      });
    };
    img.src = screenshot;
  }, [screenshot, annotations]);

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (currentTool === "select" || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setIsDrawing(true);

    if (currentTool === "text") {
      const text = prompt("Enter text:");
      if (text) {
        setAnnotations((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            type: "text",
            startX: x,
            startY: y,
            text,
            color: drawColor,
          },
        ]);
      }
      setIsDrawing(false);
      return;
    }

    setAnnotations((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: currentTool as Annotation["type"],
        startX: x,
        startY: y,
        endX: x,
        endY: y,
        points: currentTool === "freehand" ? [{ x, y }] : undefined,
        color: drawColor,
      },
    ]);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setAnnotations((prev) => {
      const updated = [...prev];
      const current = updated[updated.length - 1];
      if (current.type === "freehand") {
        current.points = [...(current.points || []), { x, y }];
      } else {
        current.endX = x;
        current.endY = y;
      }
      return updated;
    });
  };

  const handleCanvasMouseUp = () => {
    setIsDrawing(false);
  };

  const undoAnnotation = () => {
    setAnnotations((prev) => prev.slice(0, -1));
  };

  const clearAnnotations = () => {
    setAnnotations([]);
  };

  const captureScreenshot = () => {
    setIsCapturing(true);
    // Send message to iframe to capture screenshot
    iframeRef.current?.contentWindow?.postMessage(
      { type: "CAPTURE_SCREENSHOT" },
      "*",
    );

    // Fallback: if iframe doesn't respond, use placeholder
    setTimeout(() => {
      if (isCapturing) {
        setIsCapturing(false);
        toast.error(
          "Could not capture screenshot. Please describe the issue in detail.",
        );
        setShowForm(true);
      }
    }, 5000);
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast.error("Please enter a title");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/feedback/${projectId}/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: formData.type,
          title: formData.title,
          description: formData.description,
          screenshot: canvasRef.current?.toDataURL() || screenshot,
          elementSelector: selectedElement?.selector,
          elementInfo: selectedElement?.info,
          pageUrl: targetUrl,
          annotations: annotations.length > 0 ? annotations : undefined,
          priority: formData.priority,
          reporterName: formData.reporterName,
          reporterEmail: formData.reporterEmail,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitted(true);
        toast.success(data.message);
      } else {
        toast.error(data.error || "Failed to submit feedback");
      }
    } catch {
      toast.error("Failed to submit feedback");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setScreenshot(null);
    setSelectedElement(null);
    setAnnotations([]);
    setShowForm(false);
    setSubmitted(false);
    setFormData({
      title: "",
      description: "",
      type: "task",
      priority: "MEDIUM",
      reporterName: "",
      reporterEmail: "",
    });
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center max-w-md mx-auto p-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: `${projectInfo.primaryColor}20` }}
          >
            <CheckCircle2
              className="h-8 w-8"
              style={{ color: projectInfo.primaryColor }}
            />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 mb-2">
            Feedback Submitted!
          </h1>
          <p className="text-slate-600 mb-6">
            Thank you for your feedback on {projectInfo.name}. The team will
            review it shortly.
          </p>
          <Button
            onClick={resetForm}
            style={{ backgroundColor: projectInfo.primaryColor }}
          >
            Submit Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header
        className="sticky top-0 z-50 bg-white border-b shadow-sm"
        style={{ borderColor: projectInfo.primaryColor }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: projectInfo.primaryColor }}
            >
              {projectInfo.name.charAt(0)}
            </div>
            <div>
              <h1 className="font-semibold text-slate-900">
                {projectInfo.name}
              </h1>
              <p className="text-xs text-slate-500">
                Feedback for {projectInfo.developerName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!showForm ? (
              <Button
                onClick={captureScreenshot}
                disabled={isCapturing}
                style={{ backgroundColor: projectInfo.primaryColor }}
              >
                {isCapturing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Capturing...
                  </>
                ) : (
                  <>
                    <MousePointer2 className="h-4 w-4 mr-2" />
                    Report Feedback
                  </>
                )}
              </Button>
            ) : (
              <Button variant="outline" onClick={resetForm}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className={showForm ? "flex h-[calc(100vh-60px)]" : ""}>
        {/* iframe / Screenshot view */}
        <div
          className={`relative ${showForm ? "flex-1 overflow-auto bg-slate-200" : "h-[calc(100vh-60px)]"}`}
          ref={containerRef}
        >
          {!showForm ? (
            <iframe
              ref={iframeRef}
              src={targetUrl}
              className="w-full h-full border-0"
              title="Target website"
              sandbox="allow-same-origin allow-scripts allow-forms"
            />
          ) : screenshot ? (
            <div className="p-4">
              <div className="relative inline-block">
                {/* Annotation toolbar */}
                <div className="absolute top-2 left-2 flex items-center gap-1 bg-white rounded-lg shadow-lg p-1 z-10">
                  <Button
                    variant={currentTool === "select" ? "default" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setCurrentTool("select")}
                  >
                    <Move className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={currentTool === "freehand" ? "default" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setCurrentTool("freehand")}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={currentTool === "rectangle" ? "default" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setCurrentTool("rectangle")}
                  >
                    <Square className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={currentTool === "circle" ? "default" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setCurrentTool("circle")}
                  >
                    <Circle className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={currentTool === "text" ? "default" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setCurrentTool("text")}
                  >
                    <Type className="h-4 w-4" />
                  </Button>
                  <div className="w-px h-6 bg-slate-200 mx-1" />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={undoAnnotation}
                    disabled={annotations.length === 0}
                  >
                    <Undo2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-600"
                    onClick={clearAnnotations}
                    disabled={annotations.length === 0}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <canvas
                  ref={canvasRef}
                  className="max-w-full border rounded-lg shadow-lg cursor-crosshair"
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseUp}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500">
              <p>Screenshot will appear here</p>
            </div>
          )}
        </div>

        {/* Form panel */}
        {showForm && (
          <div className="w-96 bg-white border-l overflow-y-auto">
            <div className="p-4 border-b">
              <h2 className="font-semibold text-lg">Submit Feedback</h2>
              <p className="text-sm text-slate-500">
                Describe the issue or requested change
              </p>
            </div>

            <div className="p-4 space-y-4">
              {selectedElement && (
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs font-medium text-slate-500 mb-1">
                    Selected Element
                  </p>
                  <Badge variant="secondary" className="text-xs">
                    {selectedElement.info.tagName || selectedElement.selector}
                  </Badge>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Brief description of the issue"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Details</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Provide more details about what you'd like changed..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, type: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="task">Task / Bug</SelectItem>
                      <SelectItem value="change_request">
                        Change Request
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, priority: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Your Name (optional)</Label>
                <Input
                  id="name"
                  value={formData.reporterName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      reporterName: e.target.value,
                    }))
                  }
                  placeholder="Your name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Your Email (optional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.reporterEmail}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      reporterEmail: e.target.value,
                    }))
                  }
                  placeholder="your@email.com"
                />
              </div>

              <Button
                className="w-full"
                onClick={handleSubmit}
                disabled={isSubmitting || !formData.title.trim()}
                style={{ backgroundColor: projectInfo.primaryColor }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Feedback
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Instructions overlay */}
      {!showForm && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-4 max-w-md">
          <p className="text-sm text-slate-600 text-center">
            <strong>Click "Report Feedback"</strong> to capture the current view
            and submit your feedback with annotations.
          </p>
        </div>
      )}
    </div>
  );
}
