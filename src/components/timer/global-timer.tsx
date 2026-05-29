"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { api } from "@/lib/trpc";
import { ChevronDown, Clock, Pause, Play, Square } from "lucide-react";
import { useEffect, useState } from "react";

function formatDuration(startTime: Date, pausedDuration: number = 0): string {
  const now = new Date();
  const totalSeconds =
    Math.floor((now.getTime() - startTime.getTime()) / 1000) -
    pausedDuration * 60;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export default function GlobalTimer() {
  const { data: runningTimer, isLoading } = api.time.getRunning.useQuery(
    undefined,
    {
      refetchInterval: 60000, // Refetch every minute to stay in sync
    },
  );
  const utils = api.useUtils();

  const stopMutation = api.time.stop.useMutation({
    onSuccess: () => {
      utils.time.getRunning.invalidate();
      utils.time.list.invalidate();
    },
  });

  const pauseMutation = api.time.pause.useMutation({
    onSuccess: () => {
      utils.time.getRunning.invalidate();
    },
  });

  const resumeMutation = api.time.resume.useMutation({
    onSuccess: () => {
      utils.time.getRunning.invalidate();
    },
  });

  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOpen, setIsOpen] = useState(false);

  // Update current time every second when timer is running
  useEffect(() => {
    if (!runningTimer || runningTimer.pausedAt) return;

    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, [runningTimer]);

  const handleStop = () => {
    if (runningTimer) {
      stopMutation.mutate({ id: runningTimer.id });
    }
  };

  const handlePause = () => {
    if (runningTimer) {
      pauseMutation.mutate({ id: runningTimer.id });
    }
  };

  const handleResume = () => {
    if (runningTimer) {
      resumeMutation.mutate({ id: runningTimer.id });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span className="text-sm font-mono">--:--</span>
      </div>
    );
  }

  if (!runningTimer) {
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2">
            <Clock className="h-4 w-4" />
            <span className="text-sm">Start Timer</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="end">
          <div className="space-y-4">
            <div className="text-center py-4">
              <Clock className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">
                No active timer. Start tracking from a project or task.
              </p>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  const isPaused = !!runningTimer.pausedAt;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`gap-2 ${isPaused ? "text-yellow-600" : "text-green-600"}`}
        >
          <div
            className={`h-2 w-2 rounded-full ${isPaused ? "bg-yellow-500" : "bg-green-500 animate-pulse"}`}
          />
          <span className="text-sm font-mono font-semibold tabular-nums">
            {formatDuration(
              new Date(runningTimer.startTime),
              runningTimer.pausedDuration,
            )}
          </span>
          <ChevronDown className="h-3 w-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          {/* Timer Display */}
          <div className="text-center">
            <div
              className={`text-4xl font-mono font-bold tabular-nums ${isPaused ? "text-yellow-600" : ""}`}
            >
              {formatDuration(
                new Date(runningTimer.startTime),
                runningTimer.pausedDuration,
              )}
            </div>
            {isPaused && (
              <Badge variant="secondary" className="mt-2">
                Paused
              </Badge>
            )}
          </div>

          {/* Task Info */}
          <div className="text-center space-y-1">
            <p className="font-medium">
              {runningTimer.task?.title ||
                runningTimer.description ||
                "Working..."}
            </p>
            <p className="text-sm text-muted-foreground">
              {runningTimer.project.name} • {runningTimer.project.client.name}
            </p>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-2">
            {isPaused ? (
              <Button
                onClick={handleResume}
                className="bg-green-600 hover:bg-green-700"
              >
                <Play className="mr-2 h-4 w-4" />
                Resume
              </Button>
            ) : (
              <Button variant="secondary" onClick={handlePause}>
                <Pause className="mr-2 h-4 w-4" />
                Pause
              </Button>
            )}
            <Button variant="destructive" onClick={handleStop}>
              <Square className="mr-2 h-4 w-4" />
              Stop
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
