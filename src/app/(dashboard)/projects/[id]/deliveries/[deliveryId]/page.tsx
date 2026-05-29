"use client";

import { DeliveryDetail } from "@/components/deliveries";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function DeliveryDetailPage({
  params,
}: {
  params: { id: string; deliveryId: string };
}) {
  return (
    <div className="container mx-auto py-8">
      <Link href={`/projects/${params.id}/deliveries`}>
        <Button variant="ghost" className="mb-4">
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back to Deliveries
        </Button>
      </Link>
      <DeliveryDetail deliveryId={params.deliveryId} />
    </div>
  );
}
