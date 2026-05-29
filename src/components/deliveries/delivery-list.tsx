"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/trpc";
import { format } from "date-fns";
import {
  AlertCircle,
  CheckCircle,
  ChevronRight,
  Clock,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";
import SubmitDeliveryDialog from "./submit-delivery-dialog";

interface DeliveriesListProps {
  projectId: string;
}

const statusColors = {
  SUBMITTED: "bg-blue-500/10 text-blue-600",
  UNDER_REVIEW: "bg-yellow-500/10 text-yellow-600",
  REVISION_REQUESTED: "bg-orange-500/10 text-orange-600",
  APPROVED: "bg-green-500/10 text-green-600",
  COMPLETED: "bg-green-700/10 text-green-700",
  REJECTED: "bg-red-500/10 text-red-600",
};

export default function DeliveriesList({ projectId }: DeliveriesListProps) {
  const { data: deliveries, isLoading } = api.deliveries.listByProject.useQuery(
    {
      projectId,
    },
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    const iconClass = "h-5 w-5";
    switch (status) {
      case "APPROVED":
      case "COMPLETED":
        return <CheckCircle className={iconClass + " text-green-600"} />;
      case "REVISION_REQUESTED":
        return <AlertCircle className={iconClass + " text-orange-600"} />;
      case "UNDER_REVIEW":
        return <Clock className={iconClass + " text-yellow-600"} />;
      default:
        return <Clock className={iconClass + " text-blue-600"} />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Deliveries</h2>
        <SubmitDeliveryDialog projectId={projectId} />
      </div>

      {!deliveries || deliveries.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircle className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground mb-4">
              No deliveries yet. Submit your first one to get started.
            </p>
            <SubmitDeliveryDialog projectId={projectId} />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {deliveries.map((delivery) => (
            <Link
              key={delivery.id}
              href={`/projects/${projectId}/deliveries/${delivery.id}`}
            >
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      {getStatusIcon(delivery.status)}
                      <div className="flex-1">
                        <h3 className="font-semibold">{delivery.title}</h3>
                        {delivery.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {delivery.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <Badge
                            className={
                              statusColors[
                                delivery.status as keyof typeof statusColors
                              ]
                            }
                          >
                            {delivery.status.replace(/_/g, " ")}
                          </Badge>
                          {delivery._count.revisions > 0 && (
                            <Badge variant="outline">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              {delivery._count.revisions} revision
                              {delivery._count.revisions !== 1 ? "s" : ""}
                            </Badge>
                          )}
                          {delivery._count.comments > 0 && (
                            <Badge variant="outline">
                              <MessageCircle className="h-3 w-3 mr-1" />
                              {delivery._count.comments} comment
                              {delivery._count.comments !== 1 ? "s" : ""}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(delivery.submittedAt), "MMM d, yyyy")}
                      </p>
                      <ChevronRight className="h-5 w-5 text-muted-foreground mt-4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
