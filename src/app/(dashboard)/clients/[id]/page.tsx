"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/trpc";
import { format } from "date-fns";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Edit,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Mail,
  Phone,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

const statusColors: Record<string, string> = {
  ACTIVE: "bg-green-500/10 text-green-600 border-green-500/20",
  PAUSED: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  COMPLETED: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  ARCHIVED: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  INACTIVE: "bg-gray-500/10 text-gray-600 border-gray-500/20",
  PROSPECTIVE: "bg-blue-500/10 text-blue-600 border-blue-500/20",
};

const projectStatusColors: Record<string, string> = {
  PLANNING: "bg-blue-500/10 text-blue-600",
  IN_PROGRESS: "bg-yellow-500/10 text-yellow-600",
  REVIEW: "bg-purple-500/10 text-purple-600",
  DELIVERED: "bg-indigo-500/10 text-indigo-600",
  COMPLETED: "bg-green-500/10 text-green-600",
  ON_HOLD: "bg-orange-500/10 text-orange-600",
  CANCELLED: "bg-gray-500/10 text-gray-600",
};

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;

  const { data: client, isLoading } = api.clients.getById.useQuery({
    id: clientId,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 text-zinc-100">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-12 text-zinc-100">
        <h2 className="text-xl font-semibold">Client not found</h2>
        <p className="text-zinc-400 mt-2">
          The client you're looking for doesn't exist.
        </p>
        <Button asChild className="mt-4">
          <Link href="/clients">Back to Clients</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={undefined} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {client.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">{client.name}</h1>
              <div className="flex items-center gap-2">
                <Badge className={statusColors[client.status]}>
                  {client.status}
                </Badge>
                  {client.company && (
                  <span className="text-sm text-zinc-400">
                    <Building2 className="inline h-3 w-3 mr-1" />
                    {client.company}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {client.portalSlug && (
            <Button variant="outline" asChild>
              <Link href={`/portal/${client.portalSlug}`} target="_blank">
                <ExternalLink className="mr-2 h-4 w-4" />
                Client Portal
              </Link>
            </Button>
          )}
          <Button>
            <Edit className="mr-2 h-4 w-4" />
            Edit Client
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Projects Tab */}
          <Tabs defaultValue="projects">
            <TabsList>
              <TabsTrigger value="projects">
                <FolderKanban className="mr-2 h-4 w-4" />
                Projects ({client.projects.length})
              </TabsTrigger>
              <TabsTrigger value="invoices">
                <FileText className="mr-2 h-4 w-4" />
                Invoices ({client.invoices.length})
              </TabsTrigger>
              <TabsTrigger value="activity">
                <Clock className="mr-2 h-4 w-4" />
                Activity
              </TabsTrigger>
            </TabsList>

            <TabsContent value="projects" className="mt-4">
              {client.projects.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                        <FolderKanban className="mx-auto h-12 w-12 text-zinc-400/50" />
                        <h3 className="mt-4 text-lg font-semibold">
                          No projects yet
                        </h3>
                        <p className="mt-2 text-sm text-zinc-400">
                          Create a project for this client to get started.
                        </p>
                    <Button className="mt-4">Create Project</Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {client.projects.map((project) => (
                    <Card
                      key={project.id}
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <Link
                              href={`/projects/${project.id}`}
                              className="font-semibold hover:underline"
                            >
                              {project.name}
                            </Link>
                            <div className="flex items-center gap-3 mt-2 text-sm text-zinc-400">
                              <Badge
                                className={projectStatusColors[project.status]}
                              >
                                {project.status.replace("_", " ")}
                              </Badge>
                              <span>{project.progress}% complete</span>
                              {project.deadline && (
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {format(
                                    new Date(project.deadline),
                                    "MMM d, yyyy",
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">
                              {formatCurrency(project.budget ?? 0)}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {project.billingType}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3">
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all"
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="invoices" className="mt-4">
              {client.invoices.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <FileText className="mx-auto h-12 w-12 text-zinc-400/50" />
                    <h3 className="mt-4 text-lg font-semibold">
                      No invoices yet
                    </h3>
                    <p className="mt-2 text-sm text-zinc-400">
                      Create an invoice for this client.
                    </p>
                    <Button className="mt-4">Create Invoice</Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {client.invoices.map((invoice) => (
                    <Card
                      key={invoice.id}
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <CardContent className="p-4 flex items-center justify-between">
                        <div>
                          <Link
                            href={`/invoices/${invoice.id}`}
                            className="font-semibold hover:underline"
                          >
                            {invoice.invoiceNumber}
                          </Link>
                          <p className="text-sm text-zinc-400">
                            {invoice.dueDate &&
                              format(new Date(invoice.dueDate), "MMM d, yyyy")}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            {formatCurrency(invoice.total)}
                          </p>
                          <Badge
                            variant={
                              invoice.status === "PAID"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {invoice.status}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="activity" className="mt-4">
              <Card>
                <CardContent className="text-center py-12">
                  <Clock className="mx-auto h-12 w-12 text-zinc-400/50" />
                  <h3 className="mt-4 text-lg font-semibold">
                    Activity timeline
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    Client activity will appear here.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-zinc-400" />
                <div>
                  <p className="text-sm text-zinc-400">Email</p>
                  <a
                    href={`mailto:${client.email}`}
                    className="font-medium hover:underline"
                  >
                    {client.email}
                  </a>
                </div>
              </div>
              {client.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-zinc-400" />
                  <div>
                    <p className="text-sm text-zinc-400">Phone</p>
                    <a
                      href={`tel:${client.phone}`}
                      className="font-medium hover:underline"
                    >
                      {client.phone}
                    </a>
                  </div>
                </div>
              )}
              {client.website && (
                <div className="flex items-center gap-3">
                  <Globe className="h-4 w-4 text-zinc-400" />
                  <div>
                    <p className="text-sm text-zinc-400">Website</p>
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium hover:underline"
                    >
                      {client.website}
                    </a>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Financial Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Financial Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-zinc-400">Total Budget</span>
                <span className="font-semibold">
                  {formatCurrency(
                    client.projects.reduce((sum, p) => sum + (p.budget ?? 0), 0),
                  )}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-zinc-400">Invoiced</span>
                <span className="font-semibold">
                  {formatCurrency(
                    client.invoices.reduce((sum, i) => sum + i.total, 0),
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Paid</span>
                <span className="font-semibold text-green-600">
                  {formatCurrency(
                    client.invoices
                      .filter((i) => i.status === "PAID")
                      .reduce((sum, i) => sum + i.total, 0),
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Outstanding</span>
                <span className="font-semibold text-orange-600">
                  {formatCurrency(
                    client.invoices
                      .filter(
                        (i) => i.status !== "PAID" && i.status !== "CANCELLED",
                      )
                      .reduce((sum, i) => sum + i.total, 0),
                  )}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {client.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-400 whitespace-pre-wrap">
                  {client.notes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
