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
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/trpc";
import { formatDistanceToNow } from "date-fns";
import { AlertTriangle, Clock, FolderKanban, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const statusColors: Record<string, string> = {
  PLANNING: "bg-gray-500/10 text-gray-600 border-gray-500/20",
  IN_PROGRESS: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  REVIEW: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  DELIVERED: "bg-green-500/10 text-green-600 border-green-500/20",
  COMPLETED: "bg-green-700/10 text-green-700 border-green-700/20",
  ON_HOLD: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  CANCELLED: "bg-red-500/10 text-red-600 border-red-500/20",
};

const priorityColors: Record<string, string> = {
  LOW: "bg-gray-500/10 text-gray-600",
  MEDIUM: "bg-blue-500/10 text-blue-600",
  HIGH: "bg-orange-500/10 text-orange-600",
  URGENT: "bg-red-500/10 text-red-600",
};

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(cents / 100);
}

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>();

  const { data, isLoading } = api.projects.list.useQuery({
    search: search || undefined,
    status: statusFilter as any,
  });

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-zinc-400">
            Manage and track all your client projects.
          </p>
        </div>
        <Button asChild>
          <Link href="/projects/new">
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Link>
        </Button>
      </div>

      {/* Tabs for filtering */}
      <Tabs
        defaultValue="all"
        onValueChange={(v) => setStatusFilter(v === "all" ? undefined : v)}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="IN_PROGRESS">In Progress</TabsTrigger>
            <TabsTrigger value="REVIEW">In Review</TabsTrigger>
            <TabsTrigger value="COMPLETED">Completed</TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                placeholder="Search projects..."
                className="pl-10 w-64"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        <TabsContent value="all" className="mt-6">
          <ProjectList projects={data?.projects} isLoading={isLoading} />
        </TabsContent>
        <TabsContent value="IN_PROGRESS" className="mt-6">
          <ProjectList projects={data?.projects} isLoading={isLoading} />
        </TabsContent>
        <TabsContent value="REVIEW" className="mt-6">
          <ProjectList projects={data?.projects} isLoading={isLoading} />
        </TabsContent>
        <TabsContent value="COMPLETED" className="mt-6">
          <ProjectList projects={data?.projects} isLoading={isLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProjectList({
  projects,
  isLoading,
}: {
  projects: any[] | undefined;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-24 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800">
            <FolderKanban className="h-8 w-8 text-zinc-400" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">No projects found</h3>
          <p className="mt-2 text-center text-zinc-400">
            Create your first project to get started.
          </p>
          <Button className="mt-4" asChild>
            <Link href="/projects/new">
              <Plus className="mr-2 h-4 w-4" />
              New Project
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => {
        const isDeadlineClose =
          project.deadline &&
          new Date(project.deadline) <
            new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        return (
          <Link key={project.id} href={`/projects/${project.id}`}>
            <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="line-clamp-1">
                      {project.name}
                    </CardTitle>
                    <CardDescription>{project.client.name}</CardDescription>
                  </div>
                  <Badge
                    variant="outline"
                    className={priorityColors[project.priority]}
                  >
                    {project.priority}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={statusColors[project.status]}
                  >
                    {project.status.replace("_", " ")}
                  </Badge>
                  {isDeadlineClose && project.status === "IN_PROGRESS" && (
                    <Badge variant="destructive" className="gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      Due soon
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-400">Progress</span>
                    <span className="font-medium">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1 text-zinc-400">
                    <Clock className="h-4 w-4" />
                    <span>
                      {project.completedTasks}/{project.totalTasks} tasks
                    </span>
                  </div>
                  {project.deadline && (
                    <span className="text-zinc-400">
                      {formatDistanceToNow(new Date(project.deadline), {
                        addSuffix: true,
                      })}
                    </span>
                  )}
                </div>

                {project.budget && (
                    <div className="flex items-center justify-between text-sm pt-2 border-t">
                    <span className="text-zinc-400">Budget</span>
                    <span className="font-medium">
                      {formatCurrency(project.spent)} /{" "}
                      {formatCurrency(project.budget)}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
