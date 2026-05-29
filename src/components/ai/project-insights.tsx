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
import { useProjectInsights } from "@/hooks/use-ai";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useEffect } from "react";

interface ProjectInsightsCardProps {
  projectId: string;
  autoLoad?: boolean;
  className?: string;
}

export function ProjectInsightsCard({
  projectId,
  autoLoad = false,
  className,
}: ProjectInsightsCardProps) {
  const { insights, isLoading, error, fetchInsights, clearInsights } =
    useProjectInsights();

  useEffect(() => {
    if (autoLoad) {
      fetchInsights(projectId);
    }
  }, [autoLoad, projectId, fetchInsights]);

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-blue-600";
    if (score >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  const getHealthLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Needs Attention";
    return "At Risk";
  };

  const getHealthBgColor = (score: number) => {
    if (score >= 80) return "from-green-500 to-emerald-600";
    if (score >= 60) return "from-blue-500 to-cyan-600";
    if (score >= 40) return "from-yellow-500 to-orange-600";
    return "from-red-500 to-rose-600";
  };

  return (
    <Card className={cn("relative overflow-hidden", className)}>
      {/* Gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500" />

      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">Project Insights</CardTitle>
              <CardDescription>AI-powered project analysis</CardDescription>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchInsights(projectId)}
            disabled={isLoading}
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : insights ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Analyze
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {error && (
          <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        ) : !insights ? (
          <div className="text-center py-8 text-muted-foreground">
            <TrendingUp className="h-8 w-8 mx-auto mb-3 opacity-50" />
            <p className="text-sm">
              Click "Analyze" to get AI-powered insights
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Health Score */}
            <div
              className={cn(
                "p-4 rounded-lg bg-gradient-to-r text-white",
                getHealthBgColor(insights.healthScore),
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium opacity-90">
                  Project Health
                </span>
                <Badge
                  variant="secondary"
                  className="bg-white/20 text-white border-0"
                >
                  {getHealthLabel(insights.healthScore)}
                </Badge>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold">
                  {insights.healthScore}
                </span>
                <span className="text-lg opacity-80 mb-1">/ 100</span>
              </div>
              <Progress
                value={insights.healthScore}
                className="h-2 mt-2 bg-white/20"
              />
            </div>

            {/* Summary */}
            <div className="text-sm text-muted-foreground">
              {insights.summary}
            </div>

            {/* Recommendations */}
            {insights.recommendations.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-yellow-500" />
                  Recommendations
                </h4>
                <ul className="space-y-2">
                  {insights.recommendations.map((rec, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-sm p-2 rounded bg-yellow-50 dark:bg-yellow-950/20"
                    >
                      <ArrowRight className="h-4 w-4 text-yellow-600 mt-0.5 shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Risks */}
              {insights.risks.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-500" />
                    Risks
                  </h4>
                  <ul className="space-y-1">
                    {insights.risks.map((risk, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <span className="text-orange-500">•</span>
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Opportunities */}
              {insights.opportunities.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    Opportunities
                  </h4>
                  <ul className="space-y-1">
                    {insights.opportunities.map((opp, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <span className="text-green-500">•</span>
                        {opp}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
