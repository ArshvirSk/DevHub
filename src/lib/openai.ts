import OpenAI from "openai";

// Singleton OpenAI client
let openaiClient: OpenAI | null = null;

export function getOpenAI() {
    if (!openaiClient) {
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            throw new Error("OPENAI_API_KEY environment variable is not set");
        }

        openaiClient = new OpenAI({
            apiKey,
        });
    }

    return openaiClient;
}

// AI feature types
export interface TaskSuggestion {
    title: string;
    description: string;
    estimatedHours: number;
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    category: string;
}

export interface TimeEstimate {
    estimatedHours: number;
    confidence: "low" | "medium" | "high";
    breakdown?: {
        phase: string;
        hours: number;
        description: string;
    }[];
    factors: string[];
    risks: string[];
}

export interface ProjectInsight {
    summary: string;
    healthScore: number;
    recommendations: string[];
    risks: string[];
    opportunities: string[];
}
