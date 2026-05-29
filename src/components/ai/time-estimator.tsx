"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useTimeEstimate } from "@/hooks/use-ai";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

interface TimeEstimatorProps {
  initialTitle?: string;
  initialDescription?: string;
  projectType?: string;
  onEstimateComplete?: (hours: number) => void;
  trigger?: React.ReactNode;
  className?: string;
}

export function TimeEstimator({
  initialTitle = "",
  initialDescription = "",
  projectType = "Web Development",
  onEstimateComplete,
  trigger,
  className,
}: TimeEstimatorProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const { estimate, isLoading, error, estimateTime, clearEstimate } =
    useTimeEstimate();

  const handleEstimate = async () => {
    const result = await estimateTime({
      title,
      description,
      projectType,
    });
    if (result && onEstimateComplete) {
      onEstimateComplete(result.estimatedHours);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      setTitle(initialTitle);
      setDescription(initialDescription);
      clearEstimate();
    }
  };

  const confidenceColors = {
    low: "text-orange-600 bg-orange-100",
    medium: "text-blue-600 bg-blue-100",
    high: "text-green-600 bg-green-100",
  };

  const confidenceIcons = {
    low: AlertTriangle,
    medium: Clock,
    high: CheckCircle2,
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className={className}>
            <Calculator className="h-4 w-4 mr-2" />
            AI Estimate
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI Time Estimator
          </DialogTitle>
          <DialogDescription>
            Get an AI-powered time estimate for your task
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Build user authentication"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what needs to be done..."
              rows={4}
            />
          </div>

          <Button
            className="w-full"
            onClick={handleEstimate}
            disabled={isLoading || !title || !description}
          >
            {isLoading ? (
              <>
                <Sparkles className="h-4 w-4 mr-2 animate-pulse" />
                Analyzing...
              </>
            ) : (
              <>
                <Calculator className="h-4 w-4 mr-2" />
                Generate Estimate
              </>
            )}
          </Button>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3">
              {error}
            </div>
          )}

          {isLoading && (
            <div className="space-y-4 pt-4 border-t">
              <Skeleton className="h-20 w-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          )}

          {estimate && !isLoading && (
            <div className="space-y-4 pt-4 border-t">
              {/* Main estimate */}
              <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-purple-50 to-fuchsia-50 dark:from-purple-950/30 dark:to-fuchsia-950/30">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Estimated Time
                  </p>
                  <p className="text-3xl font-bold">
                    {estimate.estimatedHours} hours
                  </p>
                </div>
                <Badge
                  className={cn(
                    "text-sm",
                    confidenceColors[estimate.confidence],
                  )}
                >
                  {(() => {
                    const Icon = confidenceIcons[estimate.confidence];
                    return <Icon className="h-4 w-4 mr-1" />;
                  })()}
                  {estimate.confidence} confidence
                </Badge>
              </div>

              {/* Breakdown */}
              {estimate.breakdown && estimate.breakdown.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Time Breakdown</h4>
                  <div className="space-y-2">
                    {estimate.breakdown.map((phase, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between text-sm p-2 rounded bg-muted/50"
                      >
                        <span>{phase.phase}</span>
                        <span className="font-medium">{phase.hours}h</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Factors */}
              {estimate.factors && estimate.factors.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Factors Considered</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {estimate.factors.map((factor, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Risks */}
              {estimate.risks && estimate.risks.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Potential Risks</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {estimate.risks.map((risk, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Use estimate button */}
              {onEstimateComplete && (
                <Button
                  className="w-full"
                  onClick={() => {
                    onEstimateComplete(estimate.estimatedHours);
                    setOpen(false);
                  }}
                >
                  Use This Estimate ({estimate.estimatedHours}h)
                </Button>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
