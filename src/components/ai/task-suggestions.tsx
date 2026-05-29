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
import { Skeleton } from "@/components/ui/skeleton";
import { useTaskSuggestions } from "@/hooks/use-ai";
import type { TaskSuggestion } from "@/lib/openai";
import { cn } from "@/lib/utils";
import { Check, Clock, Plus, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";

interface AITaskSuggestionsProps {
  projectId: string;
  onAddTask?: (task: TaskSuggestion) => void;
  className?: string;
}

export function AITaskSuggestions({
  projectId,
  onAddTask,
  className,
}: AITaskSuggestionsProps) {
  const {
    suggestions,
    isLoading,
    error,
    generateSuggestions,
    clearSuggestions,
  } = useTaskSuggestions();
  const [addedTasks, setAddedTasks] = useState<Set<string>>(new Set());

  const handleGenerate = () => {
    setAddedTasks(new Set());
    generateSuggestions(projectId, 5);
  };

  const handleAddTask = (task: TaskSuggestion) => {
    onAddTask?.(task);
    setAddedTasks((prev) => new Set(prev).add(task.title));
  };

  const priorityColors = {
    LOW: "bg-slate-100 text-slate-700",
    MEDIUM: "bg-blue-100 text-blue-700",
    HIGH: "bg-orange-100 text-orange-700",
    URGENT: "bg-red-100 text-red-700",
  };

  return (
    <Card className={cn("relative overflow-hidden", className)}>
      {/* Gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500" />

      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">AI Task Suggestions</CardTitle>
              <CardDescription>
                Let AI suggest tasks based on your project
              </CardDescription>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerate}
            disabled={isLoading}
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : suggestions.length > 0 ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Regenerate
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {error && (
          <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-lg border"
              >
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-5 w-20" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : suggestions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Sparkles className="h-8 w-8 mx-auto mb-3 opacity-50" />
            <p className="text-sm">
              Click "Generate" to get AI-powered task suggestions
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {suggestions.map((task, index) => {
              const isAdded = addedTasks.has(task.title);
              return (
                <div
                  key={index}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-lg border transition-colors",
                    isAdded ? "bg-muted/50 opacity-60" : "hover:bg-muted/30",
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-sm">{task.title}</p>
                      {isAdded && (
                        <Badge variant="secondary" className="text-xs">
                          <Check className="h-3 w-3 mr-1" />
                          Added
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                      {task.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="secondary"
                        className={cn("text-xs", priorityColors[task.priority])}
                      >
                        {task.priority}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {task.category}
                      </Badge>
                      <span className="flex items-center text-xs text-muted-foreground">
                        <Clock className="h-3 w-3 mr-1" />
                        {task.estimatedHours}h
                      </span>
                    </div>
                  </div>
                  {onAddTask && !isAdded && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={() => handleAddTask(task)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
