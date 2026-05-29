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
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/trpc";
import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  FileText,
  FolderKanban,
  PlayCircle,
  Plus,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";

// Format currency from cents
function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

// Format hours from minutes
function formatHours(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export default function DashboardPage() {
  const { data: projectStats, isLoading: projectsLoading } =
    api.projects.getStats.useQuery();
  const { data: clientStats, isLoading: clientsLoading } =
    api.clients.getStats.useQuery();
  const { data: invoiceStats, isLoading: invoicesLoading } =
    api.invoices.getStats.useQuery();
  const { data: projectsData, isLoading: projectsListLoading } =
    api.projects.list.useQuery({
      status: "IN_PROGRESS",
      limit: 5,
    });

  const isLoading = projectsLoading || clientsLoading || invoicesLoading;

  return (
    <div className="space-y-8 text-zinc-100">
      {/* Welcome Section */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back! 👋
          </h1>
          <p className="text-zinc-400">
            Here&apos;s what&apos;s happening with your projects today.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/time">
              <PlayCircle className="mr-2 h-4 w-4" />
              Start Timer
            </Link>
          </Button>
          <Button asChild>
            <Link href="/projects/new">
              <Plus className="mr-2 h-4 w-4" />
              New Project
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Active Projects */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Projects
            </CardTitle>
            <FolderKanban className="h-4 w-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {projectStats?.activeProjects ?? 0}
                </div>
                <p className="text-xs text-zinc-400">
                  <span className="text-green-600">
                    {projectStats?.projectsOnTrack ?? 0}
                  </span>{" "}
                  on track
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Active Clients */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Clients
            </CardTitle>
            <Users className="h-4 w-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {clientStats?.activeClients ?? 0}
                </div>
                <p className="text-xs text-zinc-400">
                  {clientStats?.totalClients ?? 0} total clients
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Outstanding Invoices */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <Receipt className="h-4 w-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatCurrency(invoiceStats?.outstandingAmount ?? 0)}
                </div>
                <p className="text-xs text-zinc-400">
                  {invoiceStats?.overdueCount ?? 0} overdue{" "}
                  {(invoiceStats?.overdueCount ?? 0) > 0 && (
                    <span className="text-destructive">⚠️</span>
                  )}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Total Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatCurrency(clientStats?.totalRevenue ?? 0)}
                </div>
                <p className="text-xs text-zinc-400">
                  All time earnings
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
          <Link href="/time">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Start Timer</h3>
                <p className="text-sm text-zinc-400">
                  Track time on a task
                </p>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
          <Link href="/projects/new">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                <Plus className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">New Project</h3>
                <p className="text-sm text-zinc-400">
                  Start a new project
                </p>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
          <Link href="/invoices/new">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/10">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Create Invoice</h3>
                <p className="text-sm text-zinc-400">Bill a client</p>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* Active Projects */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Active Projects</CardTitle>
            <CardDescription>Your currently in-progress work</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/projects">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {projectsListLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-8 w-24" />
                </div>
              ))}
            </div>
          ) : projectsData?.projects.length === 0 ? (
            <div className="text-center py-8">
              <FolderKanban className="mx-auto h-12 w-12 text-zinc-400/50" />
              <h3 className="mt-4 text-lg font-semibold">No active projects</h3>
              <p className="mt-2 text-sm text-zinc-400">
                Get started by creating your first project.
              </p>
              <Button className="mt-4" asChild>
                <Link href="/projects/new">
                  <Plus className="mr-2 h-4 w-4" />
                  New Project
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {projectsData?.projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="flex items-center gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold truncate">{project.name}</h4>
                      {project.deadline &&
                        new Date(project.deadline) <
                          new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && (
                          <Badge variant="destructive" className="shrink-0">
                            <AlertTriangle className="mr-1 h-3 w-3" />
                            Due soon
                          </Badge>
                        )}
                    </div>
                    <p className="text-sm text-zinc-400">
                      {project.client.name}
                      {project.deadline && (
                        <span className="ml-2">
                          • Due{" "}
                          {formatDistanceToNow(new Date(project.deadline), {
                            addSuffix: true,
                          })}
                        </span>
                      )}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <Progress
                        value={project.progress}
                        className="h-2 flex-1"
                      />
                      <span className="text-sm font-medium">
                        {project.progress}%
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-medium">
                      {project.completedTasks}/{project.totalTasks} tasks
                    </p>
                    {project.budget && (
                      <p className="text-xs text-zinc-400">
                        {formatCurrency(project.spent)}/
                        {formatCurrency(project.budget)}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
