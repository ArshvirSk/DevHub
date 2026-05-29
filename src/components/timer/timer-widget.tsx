"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/trpc";
import { Check, Play } from "lucide-react";
import { useEffect, useState } from "react";

export default function TimerWidget() {
  const { data: runningTimer } = api.time.getRunning.useQuery();
  const { data: projectsData } = api.projects.list.useQuery();

  const [open, setOpen] = useState(false);
  const [projectId, setProjectId] = useState<string | undefined>();
  const [taskId, setTaskId] = useState<string | undefined>();
  const [description, setDescription] = useState("");
  const [isBillable, setIsBillable] = useState(true);

  const { data: tasks } = api.tasks.listByProject.useQuery(
    // trpc's useQuery expects either input or skip; cast to any to avoid strict overload mismatch here
    (projectId ? { projectId } : undefined) as any,
    { enabled: !!projectId },
  );

  const utils = api.useUtils();
  const startMutation = api.time.start.useMutation({
    onSuccess: () => {
      utils.time.getRunning.invalidate();
      utils.time.list.invalidate();
      utils.time.getWeeklySummary.invalidate();
      setOpen(false);
    },
  });

  useEffect(() => {
    if (!open) {
      setProjectId(undefined);
      setTaskId(undefined);
      setDescription("");
      setIsBillable(true);
    }
  }, [open]);

  const handleStart = () => {
    startMutation.mutate({ projectId, taskId, description, isBillable });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button disabled={!!runningTimer}>
          <Play className="mr-2 h-4 w-4" />
          Start Timer
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-3">
          <div>
            <Label>Project</Label>
            <Select value={projectId} onValueChange={(v) => setProjectId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {projectsData?.projects?.map((p: any) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Task (optional)</Label>
            <Select value={taskId} onValueChange={(v) => setTaskId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select task" />
              </SelectTrigger>
              <SelectContent>
                {tasks?.map((t: any) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Description</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleStart} disabled={startMutation.status === "pending"}>
              <Check className="mr-2 h-4 w-4" />
              Start
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
