"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  FolderKanban,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { usePortal } from "../layout";

interface DashboardData {
  projectStats: {
    total: number;
    active: number;
    completed: number;
  };
  invoiceStats: {
    pending: number;
    pendingAmount: number;
    paid: number;
    paidAmount: number;
  };
  recentProjects: Array<{
    id: string;
    name: string;
    status: string;
    progress: number;
  }>;
  recentInvoices: Array<{
    id: string;
    invoiceNumber: string;
    total: number;
    status: string;
    dueDate: string;
  }>;
  unreadMessages: number;
}

export default function PortalDashboardPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { client } = usePortal();

  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/portal/${slug}/dashboard`)
      .then((res) => res.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [slug]);

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const statusColors: Record<string, string> = {
    PLANNING: "bg-blue-500/10 text-blue-600",
    IN_PROGRESS: "bg-yellow-500/10 text-yellow-600",
    REVIEW: "bg-purple-500/10 text-purple-600",
    COMPLETED: "bg-green-500/10 text-green-600",
    ON_HOLD: "bg-orange-500/10 text-orange-600",
    DRAFT: "bg-gray-500/10 text-gray-600",
    SENT: "bg-blue-500/10 text-blue-600",
    PAID: "bg-green-500/10 text-green-600",
    OVERDUE: "bg-red-500/10 text-red-600",
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {client?.name}! 👋
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s an overview of your projects and invoices
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Projects
            </CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data?.projectStats?.active || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              of {data?.projectStats?.total || 0} total projects
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data?.projectStats?.completed || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Successfully delivered
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Invoices
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(data?.invoiceStats?.pendingAmount || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {data?.invoiceStats?.pending || 0} invoices awaiting payment
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(data?.invoiceStats?.paidAmount || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {data?.invoiceStats?.paid || 0} invoices paid
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
          <Link href={`/portal/${slug}/projects`}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <FolderKanban className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">View Projects</h3>
                <p className="text-sm text-muted-foreground">
                  See all your projects
                </p>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
          <Link href={`/portal/${slug}/invoices`}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                <FileText className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">View Invoices</h3>
                <p className="text-sm text-muted-foreground">
                  Check payment status
                </p>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
          <Link href={`/portal/${slug}/messages`}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/10">
                <MessageSquare className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">
                  Messages
                  {(data?.unreadMessages ?? 0) > 0 && (
                    <span className="ml-2 inline-flex items-center justify-center rounded-full bg-red-500 px-2 py-0.5 text-xs font-medium text-white">
                      {data?.unreadMessages}
                    </span>
                  )}
                </h3>
                <p className="text-sm text-muted-foreground">
                  Contact your team
                </p>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* Recent Projects & Invoices */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Projects</CardTitle>
            <CardDescription>Your latest project updates</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.recentProjects && data.recentProjects.length > 0 ? (
              <div className="space-y-4">
                {data.recentProjects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/portal/${slug}/projects/${project.id}`}
                    className="flex items-center gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold truncate">
                          {project.name}
                        </h4>
                        <Badge className={statusColors[project.status] || ""}>
                          {project.status.replace("_", " ")}
                        </Badge>
                      </div>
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
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FolderKanban className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-muted-foreground">No projects yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
            <CardDescription>Your latest invoices</CardDescription>
          </CardHeader>
          <CardContent>
            {data?.recentInvoices && data.recentInvoices.length > 0 ? (
              <div className="space-y-4">
                {data.recentInvoices.map((invoice) => (
                  <Link
                    key={invoice.id}
                    href={`/portal/${slug}/invoices/${invoice.id}`}
                    className="flex items-center justify-between rounded-lg border p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{invoice.invoiceNumber}</p>
                      <Badge className={statusColors[invoice.status] || ""}>
                        {invoice.status}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {formatCurrency(invoice.total)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Due: {new Date(invoice.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-muted-foreground">No invoices yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
