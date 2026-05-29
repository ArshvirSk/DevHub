"use client";

import { FeedbackWidget } from "@/components/feedback/feedback-widget";
import { AlertCircle, Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface ProjectInfo {
  id: string;
  name: string;
  clientName: string;
  developerName: string;
  primaryColor: string;
}

export default function FeedbackPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const token = params.token as string;

  const [projectInfo, setProjectInfo] = useState<ProjectInfo | null>(null);
  const [targetUrl, setTargetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/feedback/${projectId}/${token}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setProjectInfo(data.project);
          setTargetUrl(data.targetUrl);
        }
      })
      .catch(() => setError("Failed to load feedback session"))
      .finally(() => setIsLoading(false));
  }, [projectId, token]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
          <p className="mt-4 text-slate-600">Loading feedback tool...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 mb-2">
            Access Denied
          </h1>
          <p className="text-slate-600">{error}</p>
          <p className="text-sm text-slate-500 mt-4">
            Please contact the project owner for a new feedback link.
          </p>
        </div>
      </div>
    );
  }

  if (!projectInfo || !targetUrl) {
    return null;
  }

  return (
    <FeedbackWidget
      projectId={projectId}
      token={token}
      projectInfo={projectInfo}
      targetUrl={targetUrl}
    />
  );
}
