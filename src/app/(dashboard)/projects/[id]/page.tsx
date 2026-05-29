"use client";

import KanbanBoard from "@/components/kanban/kanban-board";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/trpc";
import { differenceInDays, format, isPast } from "date-fns";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle,
  DollarSign,
  Edit,
  FileText,
  ListTodo,
  Play,
  Plus,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

const statusColors = {
  PLANNING: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  IN_PROGRESS: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  REVIEW: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  COMPLETED: "bg-green-500/10 text-green-600 border-green-500/20",
  ON_HOLD: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  CANCELLED: "bg-gray-500/10 text-gray-600 border-gray-500/20",
  DELIVERED: "bg-blue-100 text-blue-700 border-blue-200",
};

const priorityColors = {
  LOW: "text-green-600",
  MEDIUM: "text-yellow-600",
  HIGH: "text-orange-600",
  URGENT: "text-red-600",
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const { data: project, isLoading } = api.projects.getById.useQuery({
    id: projectId,
  });
  const { data: tasks } = api.tasks.listByProject.useQuery({ projectId });

  if (isLoading) {
    return (
    <div className="space-y-6 text-zinc-100">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Project not found</h2>
        <p className="text-zinc-400 mt-2">
          The project you're looking for doesn't exist.
        </p>
        <Button asChild className="mt-4">
          <Link href="/projects">Back to Projects</Link>
        </Button>
      </div>
    );
  }

  const deadlineInfo = project.deadline
    ? {
        date: new Date(project.deadline),
        isPast: isPast(new Date(project.deadline)),
        daysLeft: differenceInDays(new Date(project.deadline), new Date()),
      }
    : null;

  const taskStats = tasks
    ? {
        total: tasks.length,
        completed: tasks.filter((t) => t.status === "DONE").length,
        inProgress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
        todo: tasks.filter((t) => t.status === "TODO").length,
      }
    : { total: 0, completed: 0, inProgress: 0, todo: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{project.name}</h1>
              <Badge className={statusColors[project.status]}>
                {project.status.replace("_", " ")}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-1 text-sm text-zinc-400">
              <Link
                href={`/clients/${project.client.id}`}
                className="hover:underline"
              >
                {project.client.name}
              </Link>
              <span>•</span>
              <span>{project.type}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Play className="mr-2 h-4 w-4" />
            Start Timer
          </Button>
          <Button>
            <Edit className="mr-2 h-4 w-4" />
            Edit Project
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-zinc-400" />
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
              <Calendar className="h-4 w-4 text-zinc-400" />
              Deadline
            </CardTitle>
          </CardHeader>
          <CardContent>
            {deadlineInfo ? (
              <>
                <div
                  className={`text-2xl font-bold ${deadlineInfo.isPast ? "text-red-500" : ""}`}
                >
                  {deadlineInfo.isPast
                    ? "Overdue"
                    : `${deadlineInfo.daysLeft}d`}
                </div>
                <p className="text-xs text-zinc-400">{format(deadlineInfo.date, "MMM d, yyyy")}</p>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">-</div>
                <p className="text-xs text-zinc-400">No deadline set</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-zinc-400" />
              Budget
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(project.budget ?? 0)}
            </div>
            <p className="text-xs text-zinc-400">{project.billingType}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ListTodo className="h-4 w-4 text-zinc-400" />
              Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {taskStats.completed}/{taskStats.total}
            </div>
            <p className="text-xs text-zinc-400">
              {taskStats.inProgress} in progress
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="kanban" className="space-y-4">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="kanban">
            <ListTodo className="mr-2 h-4 w-4" />
            Kanban Board
          </TabsTrigger>
          <TabsTrigger value="overview">
            <FileText className="mr-2 h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="deliveries" asChild>
            <Link href={`/projects/${projectId}/deliveries`}>
              <FileText className="mr-2 h-4 w-4" />
              Deliveries
            </Link>
          </TabsTrigger>
          <TabsTrigger value="time">
            <Timer className="mr-2 h-4 w-4" />
            Time Tracking
          </TabsTrigger>
          <TabsTrigger value="files">
            <FileText className="mr-2 h-4 w-4" />
            Files
          </TabsTrigger>
        </TabsList>

        <TabsContent value="kanban">
          <KanbanBoard projectId={projectId} />
        </TabsContent>

        <TabsContent value="overview">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-zinc-400 whitespace-pre-wrap">
                    {project.description || "No description provided."}
                  </p>
                </CardContent>
              </Card>

              {/* Milestones */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Milestones</CardTitle>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Milestone
                  </Button>
                </CardHeader>
                <CardContent>
                  {project.milestones.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-zinc-400">
                        No milestones yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {project.milestones.map((milestone, index) => (
                        <div
                          key={milestone.id}
                          className="flex items-center gap-4 p-4 rounded-lg border"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{milestone.title}</p>
                            {milestone.dueDate && (
                              <p className="text-sm text-zinc-400">
                                Due{" "}
                                {format(
                                  new Date(milestone.dueDate),
                                  "MMM d, yyyy",
                                )}
                              </p>
                            )}
                          </div>
                          <Badge>{milestone.status}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Project Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Type</span>
                    <span className="font-medium">{project.type}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Priority</span>
                    <span
                      className={`font-medium ${priorityColors[project.priority]}`}
                    >
                      {project.priority}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Billing</span>
                    <span className="font-medium">{project.billingType}</span>
                  </div>
                  {project.hourlyRate && (
                    <>
                      <Separator />
                      <div className="flex justify-between">
                        <span className="text-zinc-400">
                          Hourly Rate
                        </span>
                        <span className="font-medium">
                          {formatCurrency(project.hourlyRate)}
                        </span>
                      </div>
                    </>
                  )}
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Created</span>
                    <span className="font-medium">
                      {format(new Date(project.createdAt), "MMM d, yyyy")}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Risk Level */}
              {project.riskLevel && project.riskLevel !== "LOW" && (
                <Card className="border-orange-500/20 bg-orange-500/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2 text-orange-600">
                      <AlertTriangle className="h-4 w-4" />
                      Risk Level: {project.riskLevel}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-zinc-400">
                      This project has been flagged with elevated risk. Monitor
                      closely.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="time">
          <Card>
              <CardContent className="text-center py-12">
              <Timer className="mx-auto h-12 w-12 text-zinc-400/50" />
              <h3 className="mt-4 text-lg font-semibold">Time tracking</h3>
              <p className="mt-2 text-sm text-zinc-400">
                Project time entries will appear here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files">
          <Card>
            <CardContent className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-zinc-400/50" />
                <h3 className="mt-4 text-lg font-semibold">Project files</h3>
                <p className="mt-2 text-sm text-zinc-400">
                  Upload and manage project files here.
                </p>
              <Button className="mt-4">
                <Plus className="mr-2 h-4 w-4" />
                Upload File
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
