"use client";

import { DeliveryList } from "@/components/deliveries";

export default function DeliversPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto py-8">
      <DeliveryList projectId={params.id} />
    </div>
  );
}
