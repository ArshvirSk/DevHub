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
import { FolderKanban } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  priority: string;
  progress: number;
  startDate: string | null;
  deadline: string | null;
  _count: {
    tasks: number;
    milestones: number;
  };
}

export default function PortalProjectsPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/portal/${slug}/projects`)
      .then((res) => res.json())
      .then((data) => setProjects(data.projects || []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [slug]);

  const statusColors: Record<string, string> = {
    PLANNING: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    IN_PROGRESS: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    REVIEW: "bg-purple-500/10 text-purple-600 border-purple-500/20",
    COMPLETED: "bg-green-500/10 text-green-600 border-green-500/20",
    ON_HOLD: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    CANCELLED: "bg-gray-500/10 text-gray-600 border-gray-500/20",
  };

  const priorityColors: Record<string, string> = {
    LOW: "text-green-600",
    MEDIUM: "text-yellow-600",
    HIGH: "text-orange-600",
    URGENT: "text-red-600",
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Your Projects</h1>
        <p className="text-muted-foreground">
          View progress and details for all your projects
        </p>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <FolderKanban className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Projects Yet</h3>
            <p className="text-muted-foreground">
              Your projects will appear here once they're created.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/portal/${slug}/projects/${project.id}`}
            >
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle>{project.name}</CardTitle>
                      {project.description && (
                        <CardDescription className="line-clamp-2">
                          {project.description}
                        </CardDescription>
                      )}
                    </div>
                    <Badge className={statusColors[project.status]}>
                      {project.status.replace("_", " ")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} />
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex gap-4">
                      <span className="text-muted-foreground">
                        {project._count.tasks} Tasks
                      </span>
                      <span className="text-muted-foreground">
                        {project._count.milestones} Milestones
                      </span>
                    </div>
                    <span className={priorityColors[project.priority]}>
                      {project.priority} Priority
                    </span>
                  </div>

                  {project.deadline && (
                    <p className="text-sm text-muted-foreground">
                      Deadline:{" "}
                      {new Date(project.deadline).toLocaleDateString()}
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
