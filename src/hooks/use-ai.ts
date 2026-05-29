"use client";

import type { ProjectInsight, TaskSuggestion, TimeEstimate } from "@/lib/openai";
import { useCallback, useState } from "react";

// Hook for generating AI task suggestions
export function useTaskSuggestions() {
    const [suggestions, setSuggestions] = useState<TaskSuggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const generateSuggestions = useCallback(async (projectId: string, count?: number) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/ai/task-suggestions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ projectId, count }),
            });

            if (!response.ok) {
                throw new Error("Failed to generate suggestions");
            }

            const data = await response.json();
            setSuggestions(data.suggestions || []);
            return data.suggestions;
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
            return [];
        } finally {
            setIsLoading(false);
        }
    }, []);

    const clearSuggestions = useCallback(() => {
        setSuggestions([]);
        setError(null);
    }, []);

    return {
        suggestions,
        isLoading,
        error,
        generateSuggestions,
        clearSuggestions,
    };
}

// Hook for AI time estimation
export function useTimeEstimate() {
    const [estimate, setEstimate] = useState<TimeEstimate | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const estimateTime = useCallback(
        async (taskInfo: {
            title: string;
            description: string;
            projectType?: string;
            complexity?: string;
            existingCodebase?: boolean;
            techStack?: string[];
        }) => {
            setIsLoading(true);
            setError(null);

            try {
                const response = await fetch("/api/ai/time-estimate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(taskInfo),
                });

                if (!response.ok) {
                    throw new Error("Failed to generate estimate");
                }

                const data = await response.json();
                setEstimate(data.estimate);
                return data.estimate;
            } catch (err) {
                setError(err instanceof Error ? err.message : "An error occurred");
                return null;
            } finally {
                setIsLoading(false);
            }
        },
        []
    );

    const clearEstimate = useCallback(() => {
        setEstimate(null);
        setError(null);
    }, []);

    return {
        estimate,
        isLoading,
        error,
        estimateTime,
        clearEstimate,
    };
}

// Hook for project insights
export function useProjectInsights() {
    const [insights, setInsights] = useState<ProjectInsight | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchInsights = useCallback(async (projectId: string) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/ai/project-insights/${projectId}`);

            if (!response.ok) {
                throw new Error("Failed to fetch insights");
            }

            const data = await response.json();
            setInsights(data.insights);
            return data.insights;
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const clearInsights = useCallback(() => {
        setInsights(null);
        setError(null);
    }, []);

    return {
        insights,
        isLoading,
        error,
        fetchInsights,
        clearInsights,
    };
}
