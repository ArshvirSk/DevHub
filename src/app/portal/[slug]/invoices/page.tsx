"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface Invoice {
  id: string;
  invoiceNumber: string;
  total: number;
  status: string;
  dueDate: string;
  createdAt: string;
  paidAt: string | null;
}

export default function PortalInvoicesPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/portal/${slug}/invoices`)
      .then((res) => res.json())
      .then((data) => setInvoices(data.invoices || []))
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
    DRAFT: "bg-gray-500/10 text-gray-600",
    SENT: "bg-blue-500/10 text-blue-600",
    VIEWED: "bg-purple-500/10 text-purple-600",
    PAID: "bg-green-500/10 text-green-600",
    PARTIALLY_PAID: "bg-yellow-500/10 text-yellow-600",
    OVERDUE: "bg-red-500/10 text-red-600",
    CANCELLED: "bg-gray-500/10 text-gray-600",
  };

  const statusIcons: Record<string, React.ReactNode> = {
    PAID: <CheckCircle2 className="h-4 w-4 text-green-600" />,
    OVERDUE: <AlertCircle className="h-4 w-4 text-red-600" />,
    SENT: <Clock className="h-4 w-4 text-blue-600" />,
    VIEWED: <Clock className="h-4 w-4 text-purple-600" />,
  };

  const pendingInvoices = invoices.filter((i) =>
    ["SENT", "VIEWED", "OVERDUE", "PARTIALLY_PAID"].includes(i.status),
  );
  const paidInvoices = invoices.filter((i) => i.status === "PAID");

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  const pendingTotal = pendingInvoices.reduce((sum, i) => sum + i.total, 0);
  const paidTotal = paidInvoices.reduce((sum, i) => sum + i.total, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Invoices</h1>
        <p className="text-muted-foreground">View and pay your invoices</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Payment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(pendingTotal)}
            </div>
            <p className="text-xs text-muted-foreground">
              {pendingInvoices.length} invoice(s)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(paidTotal)}
            </div>
            <p className="text-xs text-muted-foreground">
              {paidInvoices.length} invoice(s)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">All Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(pendingTotal + paidTotal)}
            </div>
            <p className="text-xs text-muted-foreground">
              {invoices.length} total invoice(s)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Invoice List */}
      {invoices.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Invoices Yet</h3>
            <p className="text-muted-foreground">
              Your invoices will appear here once they're created.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">
              Pending ({pendingInvoices.length})
            </TabsTrigger>
            <TabsTrigger value="paid">Paid ({paidInvoices.length})</TabsTrigger>
            <TabsTrigger value="all">All ({invoices.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-4">
            <InvoiceList
              invoices={pendingInvoices}
              slug={slug}
              statusColors={statusColors}
              formatCurrency={formatCurrency}
            />
          </TabsContent>

          <TabsContent value="paid" className="mt-4">
            <InvoiceList
              invoices={paidInvoices}
              slug={slug}
              statusColors={statusColors}
              formatCurrency={formatCurrency}
            />
          </TabsContent>

          <TabsContent value="all" className="mt-4">
            <InvoiceList
              invoices={invoices}
              slug={slug}
              statusColors={statusColors}
              formatCurrency={formatCurrency}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function InvoiceList({
  invoices,
  slug,
  statusColors,
  formatCurrency,
}: {
  invoices: Invoice[];
  slug: string;
  statusColors: Record<string, string>;
  formatCurrency: (cents: number) => string;
}) {
  if (invoices.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No invoices in this category
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {invoices.map((invoice) => (
        <Link key={invoice.id} href={`/portal/${slug}/invoices/${invoice.id}`}>
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{invoice.invoiceNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {invoice.status === "PAID"
                        ? `Paid on ${new Date(invoice.paidAt!).toLocaleDateString()}`
                        : `Due ${new Date(invoice.dueDate).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge className={statusColors[invoice.status]}>
                    {invoice.status.replace("_", " ")}
                  </Badge>
                  <div className="text-right">
                    <p className="font-semibold text-lg">
                      {formatCurrency(invoice.total)}
                    </p>
                  </div>
                  {["SENT", "VIEWED", "OVERDUE"].includes(invoice.status) && (
                    <Button size="sm">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Pay Now
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
