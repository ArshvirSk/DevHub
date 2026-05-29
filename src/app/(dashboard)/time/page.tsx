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
import { api } from "@/lib/trpc";
import { format, startOfWeek } from "date-fns";
import { Calendar, Clock, Pause, Plus, Square } from "lucide-react";
import TimerWidget from "@/components/timer/timer-widget";
import { useEffect, useState } from "react";

function formatDuration(startTime: Date, pausedDuration: number = 0): string {
  const now = new Date();
  const totalSeconds =
    Math.floor((now.getTime() - startTime.getTime()) / 1000) -
    pausedDuration * 60;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default function TimePage() {
  const { data: runningTimer, isLoading: timerLoading } =
    api.time.getRunning.useQuery();
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const { data: weekSummary, isLoading: summaryLoading } =
    api.time.getWeeklySummary.useQuery();
  const { data: recentEntries, isLoading: entriesLoading } =
    api.time.list.useQuery({
      limit: 10,
    });

  const utils = api.useUtils();
  const stopMutation = api.time.stop.useMutation({
    onSuccess: () => {
      utils.time.getRunning.invalidate();
      utils.time.list.invalidate();
      utils.time.getWeeklySummary.invalidate();
    },
  });

  const startMutation = api.time.start.useMutation({
    onSuccess: () => {
      utils.time.getRunning.invalidate();
      utils.time.list.invalidate();
      utils.time.getWeeklySummary.invalidate();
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

  // Update current time every second for timer display
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleStopTimer = () => {
    if (runningTimer) {
      stopMutation.mutate({ id: runningTimer.id });
    }
  };

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Time Tracking</h1>
          <p className="text-zinc-400">Track time on projects and tasks.</p>
        </div>
        <div className="flex items-center gap-2">
          <TimerWidget />
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Manual Entry
          </Button>
        </div>
      </div>

      {/* Active Timer */}
      {runningTimer && (
        <Card className="border-primary bg-primary/5">
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Clock className="h-6 w-6 text-primary animate-pulse" />
              </div>
              <div>
                <p className="font-semibold">
                  {runningTimer.task?.title ||
                    runningTimer.description ||
                    "Working..."}
                </p>
                <p className="text-sm text-zinc-400">
                  {runningTimer.project.name} • {runningTimer.project.client.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-3xl font-mono font-bold tabular-nums">
                {formatDuration(
                  new Date(runningTimer.startTime),
                  runningTimer.pausedDuration,
                )}
              </div>
              <div className="flex gap-2">
                {runningTimer.pausedAt ? (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => resumeMutation.mutate({ id: runningTimer.id })}
                  >
                    <Clock className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => pauseMutation.mutate({ id: runningTimer.id })}
                  >
                    <Pause className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={handleStopTimer}
                >
                  <Square className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weekly Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatMinutes(weekSummary?.totalMinutes ?? 0)}
                </div>
                <p className="text-xs text-zinc-400">Total tracked</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Billable</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatMinutes(weekSummary?.billableMinutes ?? 0)}
                </div>
                <p className="text-xs text-zinc-400">
                  {weekSummary?.efficiency ?? 0}% efficiency
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatCurrency((weekSummary?.billableAmount ?? 0) * 100)}
                </div>
                <p className="text-xs text-zinc-400">This week</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avg. Daily</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatMinutes(
                    Math.round((weekSummary?.totalMinutes ?? 0) / 5),
                  )}
                </div>
                <p className="text-xs text-zinc-400">Per working day</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Time Entries */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Time Entries</CardTitle>
          <CardDescription>Your latest tracked time</CardDescription>
        </CardHeader>
        <CardContent>
              {entriesLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                </div>
              ))}
            </div>
              ) : !recentEntries?.entries.length ? (
              <div className="text-center py-8">
              <Clock className="mx-auto h-12 w-12 text-zinc-400/50" />
              <h3 className="mt-4 text-lg font-semibold">
                No time entries yet
              </h3>
              <p className="mt-2 text-sm text-zinc-400">
                Start a timer on a project to track your time.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentEntries.entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <p className="font-medium">
                      {entry.task?.title || entry.description || "Time entry"}
                    </p>
                    <p className="text-sm text-zinc-400">
                      {entry.project.name} • {entry.project.client.name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <Calendar className="h-3 w-3" />
                      {format(
                        new Date(entry.startTime),
                        "MMM d, yyyy 'at' h:mm a",
                      )}
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <p className="font-mono font-semibold">
                      {formatMinutes(entry.duration)}
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={entry.isBillable ? "default" : "secondary"}
                      >
                        {entry.isBillable ? "Billable" : "Non-billable"}
                      </Badge>
                      <Button
                        size="sm"
                        onClick={() =>
                          startMutation.mutate({
                            projectId: (entry.project as any)?.id,
                            taskId: (entry as any).taskId || undefined,
                            description: entry.description || undefined,
                            isBillable: entry.isBillable,
                          })
                        }
                        disabled={!!runningTimer}
                      >
                        Resume
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
