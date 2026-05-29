"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  ListTodo,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface ProjectDetail {
  id: string;
  name: string;
  description: string | null;
  status: string;
  priority: string;
  progress: number;
  startDate: string | null;
  deadline: string | null;
  estimatedHours: number | null;
  actualHours: number;
  tasks: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
  }>;
  milestones: Array<{
    id: string;
    name: string;
    status: string;
    dueDate: string | null;
    amount: number | null;
  }>;
  changeRequests: Array<{
    id: string;
    title: string;
    status: string;
    createdAt: string;
  }>;
}

export default function PortalProjectDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const projectId = params.id as string;

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/portal/${slug}/projects/${projectId}`)
      .then((res) => res.json())
      .then(setProject)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [slug, projectId]);

  const statusColors: Record<string, string> = {
    PLANNING: "bg-blue-500/10 text-blue-600",
    IN_PROGRESS: "bg-yellow-500/10 text-yellow-600",
    REVIEW: "bg-purple-500/10 text-purple-600",
    COMPLETED: "bg-green-500/10 text-green-600",
    ON_HOLD: "bg-orange-500/10 text-orange-600",
    TODO: "bg-gray-500/10 text-gray-600",
    DONE: "bg-green-500/10 text-green-600",
    PENDING: "bg-yellow-500/10 text-yellow-600",
    APPROVED: "bg-green-500/10 text-green-600",
    REJECTED: "bg-red-500/10 text-red-600",
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!project) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <h3 className="text-lg font-medium">Project Not Found</h3>
        </CardContent>
      </Card>
    );
  }

  const completedTasks = project.tasks.filter(
    (t) => t.status === "DONE",
  ).length;
  const completedMilestones = project.milestones.filter(
    (m) => m.status === "COMPLETED",
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Link href={`/portal/${slug}/projects`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            {project.description && (
              <p className="text-muted-foreground mt-1">
                {project.description}
              </p>
            )}
          </div>
        </div>
        <Badge className={statusColors[project.status]}>
          {project.status.replace("_", " ")}
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Target className="h-4 w-4" />
              Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{project.progress}%</div>
            <Progress value={project.progress} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ListTodo className="h-4 w-4" />
              Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completedTasks}/{project.tasks.length}
            </div>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Milestones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completedMilestones}/{project.milestones.length}
            </div>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Hours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{project.actualHours}h</div>
            <p className="text-xs text-muted-foreground">
              {project.estimatedHours
                ? `of ${project.estimatedHours}h estimated`
                : "Tracked"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Timeline */}
      {(project.startDate || project.deadline) && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {project.startDate && (
                    <>
                      Started:{" "}
                      {new Date(project.startDate).toLocaleDateString()}
                    </>
                  )}
                </span>
              </div>
              {project.deadline && (
                <span className="text-sm">
                  Deadline: {new Date(project.deadline).toLocaleDateString()}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="tasks">
        <TabsList>
          <TabsTrigger value="tasks">
            <ListTodo className="h-4 w-4 mr-2" />
            Tasks ({project.tasks.length})
          </TabsTrigger>
          <TabsTrigger value="milestones">
            <Target className="h-4 w-4 mr-2" />
            Milestones ({project.milestones.length})
          </TabsTrigger>
          <TabsTrigger value="changes">
            <FileText className="h-4 w-4 mr-2" />
            Change Requests ({project.changeRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {project.tasks.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No tasks yet
                </p>
              ) : (
                <div className="space-y-2">
                  {project.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        {task.status === "DONE" ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border-2" />
                        )}
                        <span
                          className={
                            task.status === "DONE"
                              ? "line-through text-muted-foreground"
                              : ""
                          }
                        >
                          {task.title}
                        </span>
                      </div>
                      <Badge className={statusColors[task.status]}>
                        {task.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="milestones" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {project.milestones.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No milestones yet
                </p>
              ) : (
                <div className="space-y-4">
                  {project.milestones.map((milestone) => (
                    <div
                      key={milestone.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                    >
                      <div>
                        <p className="font-medium">{milestone.name}</p>
                        {milestone.dueDate && (
                          <p className="text-sm text-muted-foreground">
                            Due:{" "}
                            {new Date(milestone.dueDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <Badge className={statusColors[milestone.status]}>
                          {milestone.status}
                        </Badge>
                        {milestone.amount && (
                          <p className="text-sm font-medium mt-1">
                            ${(milestone.amount / 100).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="changes" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {project.changeRequests.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No change requests
                </p>
              ) : (
                <div className="space-y-4">
                  {project.changeRequests.map((change) => (
                    <div
                      key={change.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                    >
                      <div>
                        <p className="font-medium">{change.title}</p>
                        <p className="text-sm text-muted-foreground">
                          Submitted:{" "}
                          {new Date(change.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={statusColors[change.status]}>
                        {change.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
