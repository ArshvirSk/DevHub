import { getOpenAI, ProjectInsight, TaskSuggestion, TimeEstimate } from "@/lib/openai";

// Generate task suggestions based on project context
export async function generateTaskSuggestions(
    projectContext: {
        name: string;
        description: string;
        type: string;
        existingTasks: { title: string; status: string }[];
        milestones: { name: string; status: string }[];
        deadline?: string;
    },
    count: number = 5
): Promise<TaskSuggestion[]> {
    const openai = getOpenAI();

    const existingTasksList = projectContext.existingTasks
        .map((t) => `- ${t.title} (${t.status})`)
        .join("\n");

    const milestonesList = projectContext.milestones
        .map((m) => `- ${m.name} (${m.status})`)
        .join("\n");

    const prompt = `You are a project management assistant for freelance developers. Based on the following project, suggest ${count} new tasks that would help complete the project successfully.

PROJECT DETAILS:
Name: ${projectContext.name}
Type: ${projectContext.type}
Description: ${projectContext.description}
${projectContext.deadline ? `Deadline: ${projectContext.deadline}` : ""}

EXISTING TASKS:
${existingTasksList || "None yet"}

MILESTONES:
${milestonesList || "None defined"}

Generate ${count} practical, actionable tasks that:
1. Don't duplicate existing tasks
2. Are appropriate for the project type
3. Help move the project toward completion
4. Include a mix of development, testing, documentation, and client communication tasks

Respond with a JSON array of task objects, each with:
- title: string (concise task title)
- description: string (2-3 sentences explaining the task)
- estimatedHours: number (realistic estimate)
- priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
- category: string (e.g., "Development", "Testing", "Documentation", "Design", "Communication")

Return ONLY the JSON array, no other text.`;

    const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "system",
                content: "You are a helpful project management assistant. You respond only with valid JSON.",
            },
            {
                role: "user",
                content: prompt,
            },
        ],
        temperature: 0.7,
        max_tokens: 1500,
    });

    const content = response.choices[0]?.message?.content || "[]";

    try {
        // Parse the JSON response
        const suggestions = JSON.parse(content);
        return suggestions as TaskSuggestion[];
    } catch (error) {
        console.error("Failed to parse AI response:", content);
        return [];
    }
}

// Estimate time for a task or feature
export async function estimateTime(
    taskContext: {
        title: string;
        description: string;
        projectType: string;
        complexity?: string;
        existingCodebase?: boolean;
        techStack?: string[];
    }
): Promise<TimeEstimate> {
    const openai = getOpenAI();

    const prompt = `You are an experienced freelance developer estimating time for a task. Provide an accurate time estimate based on your experience.

TASK DETAILS:
Title: ${taskContext.title}
Description: ${taskContext.description}
Project Type: ${taskContext.projectType}
Complexity: ${taskContext.complexity || "Not specified"}
Working with existing codebase: ${taskContext.existingCodebase ? "Yes" : "No/New project"}
${taskContext.techStack?.length ? `Tech Stack: ${taskContext.techStack.join(", ")}` : ""}

Consider:
- Development time
- Testing time
- Code review and revisions
- Documentation
- Buffer for unexpected issues (typically 20-30%)

Respond with a JSON object:
{
  "estimatedHours": number,
  "confidence": "low" | "medium" | "high",
  "breakdown": [
    { "phase": string, "hours": number, "description": string }
  ],
  "factors": [string] (factors that increase/decrease estimate),
  "risks": [string] (potential issues that could extend the timeline)
}

Return ONLY the JSON object, no other text.`;

    const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "system",
                content: "You are an experienced software developer providing accurate time estimates. You respond only with valid JSON.",
            },
            {
                role: "user",
                content: prompt,
            },
        ],
        temperature: 0.5,
        max_tokens: 800,
    });

    const content = response.choices[0]?.message?.content || "{}";

    try {
        const estimate = JSON.parse(content);
        return estimate as TimeEstimate;
    } catch (error) {
        console.error("Failed to parse AI response:", content);
        return {
            estimatedHours: 0,
            confidence: "low",
            factors: ["Unable to estimate - please try again"],
            risks: [],
        };
    }
}

// Generate project insights and health assessment
export async function generateProjectInsights(
    projectData: {
        name: string;
        description: string;
        status: string;
        progress: number;
        deadline?: string;
        budget?: number;
        spent?: number;
        tasks: { title: string; status: string; dueDate?: string }[];
        milestones: { name: string; status: string; dueDate?: string }[];
        lastActivityDays?: number;
    }
): Promise<ProjectInsight> {
    const openai = getOpenAI();

    const tasksSummary = projectData.tasks
        .map((t) => `- ${t.title}: ${t.status}${t.dueDate ? ` (due: ${t.dueDate})` : ""}`)
        .join("\n");

    const milestonesSummary = projectData.milestones
        .map((m) => `- ${m.name}: ${m.status}${m.dueDate ? ` (due: ${m.dueDate})` : ""}`)
        .join("\n");

    const prompt = `Analyze this freelance project and provide insights:

PROJECT:
Name: ${projectData.name}
Description: ${projectData.description}
Status: ${projectData.status}
Progress: ${projectData.progress}%
${projectData.deadline ? `Deadline: ${projectData.deadline}` : "No deadline set"}
${projectData.budget ? `Budget: $${(projectData.budget / 100).toFixed(2)}` : "No budget set"}
${projectData.spent ? `Spent: $${(projectData.spent / 100).toFixed(2)}` : ""}
${projectData.lastActivityDays !== undefined ? `Days since last activity: ${projectData.lastActivityDays}` : ""}

TASKS (${projectData.tasks.length} total):
${tasksSummary || "No tasks"}

MILESTONES:
${milestonesSummary || "No milestones"}

Analyze the project's health and provide:
1. A brief summary of the project status
2. A health score (0-100) based on progress, timeline, and activity
3. Key recommendations for improvement
4. Potential risks to watch for
5. Opportunities to add value or complete faster

Respond with a JSON object:
{
  "summary": string (2-3 sentences),
  "healthScore": number (0-100),
  "recommendations": [string] (3-5 actionable items),
  "risks": [string] (2-4 potential issues),
  "opportunities": [string] (2-3 opportunities)
}

Return ONLY the JSON object, no other text.`;

    const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "system",
                content: "You are a project management consultant helping freelance developers. You respond only with valid JSON.",
            },
            {
                role: "user",
                content: prompt,
            },
        ],
        temperature: 0.6,
        max_tokens: 1000,
    });

    const content = response.choices[0]?.message?.content || "{}";

    try {
        const insights = JSON.parse(content);
        return insights as ProjectInsight;
    } catch (error) {
        console.error("Failed to parse AI response:", content);
        return {
            summary: "Unable to analyze project at this time.",
            healthScore: 0,
            recommendations: [],
            risks: [],
            opportunities: [],
        };
    }
}

// Generate a scope document or project brief
export async function generateProjectBrief(
    projectInfo: {
        name: string;
        clientName: string;
        description: string;
        type: string;
        features: string[];
        budget?: number;
        deadline?: string;
    }
): Promise<string> {
    const openai = getOpenAI();

    const prompt = `Create a professional project brief/scope document for a freelance development project:

PROJECT DETAILS:
Project Name: ${projectInfo.name}
Client: ${projectInfo.clientName}
Type: ${projectInfo.type}
Description: ${projectInfo.description}

REQUESTED FEATURES:
${projectInfo.features.map((f) => `- ${f}`).join("\n")}

${projectInfo.budget ? `Budget: $${(projectInfo.budget / 100).toFixed(2)}` : ""}
${projectInfo.deadline ? `Target Deadline: ${projectInfo.deadline}` : ""}

Generate a professional project brief that includes:
1. Executive Summary
2. Project Objectives
3. Scope of Work (detailed feature breakdown)
4. Deliverables
5. Timeline (phases and milestones)
6. Out of Scope (clearly define what's NOT included)
7. Assumptions & Dependencies
8. Success Criteria

Format the output in Markdown with proper headings and bullet points.`;

    const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "system",
                content: "You are a professional freelance developer creating client-facing documentation. Write clear, professional, and comprehensive project briefs.",
            },
            {
                role: "user",
                content: prompt,
            },
        ],
        temperature: 0.7,
        max_tokens: 2000,
    });

    return response.choices[0]?.message?.content || "Unable to generate project brief.";
}
