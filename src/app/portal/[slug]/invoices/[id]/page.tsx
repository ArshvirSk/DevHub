"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { usePortal } from "../../layout";

interface InvoiceDetail {
  id: string;
  invoiceNumber: string;
  status: string;
  lineItems: Array<{
    description: string;
    quantity: number;
    rate: number;
    amount: number;
  }>;
  subtotal: number;
  taxRate: number | null;
  taxAmount: number;
  total: number;
  dueDate: string;
  createdAt: string;
  paidAt: string | null;
  notes: string | null;
  terms: string | null;
  developer: {
    businessName: string | null;
    firstName: string | null;
    lastName: string | null;
    businessEmail: string | null;
    email: string;
  };
}

export default function PortalInvoiceDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const invoiceId = params.id as string;
  const { client } = usePortal();

  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    fetch(`/api/portal/${slug}/invoices/${invoiceId}`)
      .then((res) => res.json())
      .then(setInvoice)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [slug, invoiceId]);

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const handlePayment = async () => {
    setIsPaying(true);
    try {
      const res = await fetch(`/api/portal/${slug}/invoices/${invoiceId}/pay`, {
        method: "POST",
      });
      const data = await res.json();

      if (data.checkoutUrl) {
        // Redirect to Stripe Checkout
        window.location.href = data.checkoutUrl;
      } else if (data.success) {
        toast.success("Payment recorded successfully!");
        setInvoice((prev) =>
          prev
            ? { ...prev, status: "PAID", paidAt: new Date().toISOString() }
            : null,
        );
      } else {
        toast.error(data.error || "Payment failed");
      }
    } catch {
      toast.error("Payment failed. Please try again.");
    } finally {
      setIsPaying(false);
    }
  };

  const statusColors: Record<string, string> = {
    DRAFT: "bg-gray-500/10 text-gray-600",
    SENT: "bg-blue-500/10 text-blue-600",
    VIEWED: "bg-purple-500/10 text-purple-600",
    PAID: "bg-green-500/10 text-green-600",
    PARTIALLY_PAID: "bg-yellow-500/10 text-yellow-600",
    OVERDUE: "bg-red-500/10 text-red-600",
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <h3 className="text-lg font-medium">Invoice Not Found</h3>
        </CardContent>
      </Card>
    );
  }

  const canPay = ["SENT", "VIEWED", "OVERDUE", "PARTIALLY_PAID"].includes(
    invoice.status,
  );
  const developerName =
    invoice.developer.businessName ||
    `${invoice.developer.firstName || ""} ${invoice.developer.lastName || ""}`.trim() ||
    "Developer";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/portal/${slug}/invoices`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{invoice.invoiceNumber}</h1>
            <p className="text-muted-foreground">
              {invoice.status === "PAID"
                ? `Paid on ${new Date(invoice.paidAt!).toLocaleDateString()}`
                : `Due ${new Date(invoice.dueDate).toLocaleDateString()}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={statusColors[invoice.status]}>
            {invoice.status === "PAID" && (
              <CheckCircle2 className="h-3 w-3 mr-1" />
            )}
            {invoice.status.replace("_", " ")}
          </Badge>
          {canPay && (
            <Button onClick={handlePayment} disabled={isPaying}>
              {isPaying ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4 mr-2" />
              )}
              Pay {formatCurrency(invoice.total)}
            </Button>
          )}
        </div>
      </div>

      {/* Invoice Card */}
      <Card>
        <CardContent className="p-8">
          {/* Header Info */}
          <div className="flex justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold mb-2">{developerName}</h2>
              <p className="text-sm text-muted-foreground">
                {invoice.developer.businessEmail || invoice.developer.email}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Bill To:</p>
              <p className="font-medium">{client?.name}</p>
              {client?.company && (
                <p className="text-sm text-muted-foreground">
                  {client.company}
                </p>
              )}
            </div>
          </div>

          <Separator className="my-6" />

          {/* Line Items */}
          <div className="space-y-4">
            <div className="grid grid-cols-12 text-sm font-medium text-muted-foreground">
              <div className="col-span-6">Description</div>
              <div className="col-span-2 text-right">Qty</div>
              <div className="col-span-2 text-right">Rate</div>
              <div className="col-span-2 text-right">Amount</div>
            </div>

            {invoice.lineItems.map((item, index) => (
              <div key={index} className="grid grid-cols-12 py-3 border-b">
                <div className="col-span-6">{item.description}</div>
                <div className="col-span-2 text-right">{item.quantity}</div>
                <div className="col-span-2 text-right">
                  {formatCurrency(item.rate)}
                </div>
                <div className="col-span-2 text-right font-medium">
                  {formatCurrency(item.amount)}
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="mt-6 space-y-2">
            <div className="flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(invoice.subtotal)}</span>
                </div>
                {invoice.taxRate && invoice.taxRate > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Tax ({invoice.taxRate}%)
                    </span>
                    <span>{formatCurrency(invoice.taxAmount)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(invoice.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          {(invoice.notes || invoice.terms) && (
            <>
              <Separator className="my-6" />
              <div className="grid gap-6 md:grid-cols-2">
                {invoice.notes && (
                  <div>
                    <h4 className="font-medium mb-2">Notes</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {invoice.notes}
                    </p>
                  </div>
                )}
                {invoice.terms && (
                  <div>
                    <h4 className="font-medium mb-2">Terms & Conditions</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {invoice.terms}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Download PDF
        </Button>
      </div>
    </div>
  );
}
