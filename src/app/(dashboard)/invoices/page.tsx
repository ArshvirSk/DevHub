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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/trpc";
import { addDays, format, formatDistanceToNow, isPast } from "date-fns";
import {
  AlertCircle,
  CheckCircle,
  DollarSign,
  Download,
  Eye,
  FileText,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

const statusConfig = {
  DRAFT: {
    label: "Draft",
    color: "bg-gray-500",
    icon: FileText,
    variant: "secondary" as const,
  },
  SENT: {
    label: "Sent",
    color: "bg-blue-500",
    icon: Send,
    variant: "default" as const,
  },
  VIEWED: {
    label: "Viewed",
    color: "bg-purple-500",
    icon: Eye,
    variant: "secondary" as const,
  },
  PAID: {
    label: "Paid",
    color: "bg-green-500",
    icon: CheckCircle,
    variant: "default" as const,
  },
  OVERDUE: {
    label: "Overdue",
    color: "bg-red-500",
    icon: AlertCircle,
    variant: "destructive" as const,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "bg-gray-400",
    icon: FileText,
    variant: "outline" as const,
  },
};

export default function InvoicesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const { data: invoicesData, isLoading: invoicesLoading } =
    api.invoices.list.useQuery({
      limit: 50,
      status:
        statusFilter !== "ALL"
          ? (statusFilter as keyof typeof statusConfig)
          : undefined,
    });
  const { data: stats, isLoading: statsLoading } =
    api.invoices.getStats.useQuery();

  const filteredInvoices = invoicesData?.invoices.filter((invoice) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      invoice.invoiceNumber.toLowerCase().includes(searchLower) ||
      invoice.client.name.toLowerCase().includes(searchLower) ||
      invoice.project?.name?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-zinc-400">
            Create, send, and track payments.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Invoice
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Outstanding
            </CardTitle>
            <DollarSign className="h-4 w-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatCurrency(stats?.outstandingAmount ?? 0)}
                </div>
                <p className="text-xs text-zinc-400">
                  {stats?.outstandingCount ?? 0} invoices pending
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
            <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold text-red-500">
                  {formatCurrency(stats?.totalOverdue ?? 0)}
                </div>
                <p className="text-xs text-zinc-400">
                  {stats?.overdueCount ?? 0} invoices overdue
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Paid This Month
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold text-green-500">
                  {formatCurrency(stats?.paidThisMonth ?? 0)}
                </div>
                <p className="text-xs text-zinc-400">
                  {stats?.paidThisMonthCount ?? 0} invoices paid
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Collection Rate
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {stats?.collectionRate ?? 0}%
                </div>
                <p className="text-xs text-zinc-400">Last 90 days</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1 md:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            placeholder="Search invoices..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList>
            <TabsTrigger value="ALL">All</TabsTrigger>
            <TabsTrigger value="DRAFT">Draft</TabsTrigger>
            <TabsTrigger value="SENT">Sent</TabsTrigger>
            <TabsTrigger value="OVERDUE">Overdue</TabsTrigger>
            <TabsTrigger value="PAID">Paid</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
          <CardDescription>
            {filteredInvoices?.length ?? 0} invoices found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invoicesLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between">
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : !filteredInvoices?.length ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-zinc-400/50" />
              <h3 className="mt-4 text-lg font-semibold">No invoices found</h3>
              <p className="mt-2 text-sm text-zinc-400">
                {searchQuery
                  ? "Try adjusting your search or filters."
                  : "Create your first invoice to get started."}
              </p>
              <Button className="mt-4">
                <Plus className="mr-2 h-4 w-4" />
                Create Invoice
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead className="w-12.5"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => {
                  const status = statusConfig[invoice.status];
                  const StatusIcon = status.icon;
                  const isOverdue =
                    invoice.dueDate &&
                    isPast(new Date(invoice.dueDate)) &&
                    invoice.status !== "PAID" &&
                    invoice.status !== "CANCELLED";
                  const isDueSoon =
                    invoice.dueDate &&
                    !isPast(new Date(invoice.dueDate)) &&
                    isPast(addDays(new Date(), -7)) &&
                    invoice.status !== "PAID";

                  return (
                    <TableRow key={invoice.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{invoice.invoiceNumber}</p>
                          <p className="text-xs text-zinc-400">
                            {invoice.project?.name || "No project"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{invoice.client.name}</TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(invoice.total)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={isOverdue ? "destructive" : status.variant}
                        >
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {isOverdue ? "Overdue" : status.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {invoice.dueDate ? (
                          <div
                            className={
                              isOverdue
                                ? "text-red-500"
                                : isDueSoon
                                  ? "text-yellow-600"
                                  : ""
                            }
                          >
                            <p>
                              {format(new Date(invoice.dueDate), "MMM d, yyyy")}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {formatDistanceToNow(new Date(invoice.dueDate), {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                        ) : (
                          <span className="text-zinc-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="mr-2 h-4 w-4" />
                              Download PDF
                            </DropdownMenuItem>
                            {invoice.status === "DRAFT" && (
                              <DropdownMenuItem>
                                <Send className="mr-2 h-4 w-4" />
                                Send
                              </DropdownMenuItem>
                            )}
                            {invoice.status !== "PAID" &&
                              invoice.status !== "CANCELLED" && (
                                <DropdownMenuItem>
                                  <CheckCircle className="mr-2 h-4 w-4" />
                                  Mark Paid
                                </DropdownMenuItem>
                              )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
