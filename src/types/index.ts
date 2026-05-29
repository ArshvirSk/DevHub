// Shared types for the application

export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE" | "BLOCKED";

export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type ProjectStatus = "PLANNING" | "IN_PROGRESS" | "REVIEW" | "COMPLETED" | "ON_HOLD" | "CANCELLED";

export type ClientStatus = "ACTIVE" | "INACTIVE" | "PROSPECTIVE" | "ARCHIVED";

export type InvoiceStatus = "DRAFT" | "SENT" | "VIEWED" | "PAID" | "OVERDUE" | "CANCELLED";

export type BillingType = "FIXED" | "HOURLY" | "RETAINER" | "MILESTONE";

export interface Task {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: Priority;
    order: number;
    dueDate: Date | null;
    estimatedMinutes: number | null;
    projectId: string;
    milestoneId: string | null;
    assigneeId: string | null;
    createdAt: Date;
    updatedAt: Date;
    _count?: {
        comments: number;
        timeEntries: number;
    };
}

export interface Project {
    id: string;
    name: string;
    description: string | null;
    type: string;
    status: ProjectStatus;
    priority: Priority;
    progress: number;
    budget: number;
    billingType: BillingType;
    hourlyRate: number | null;
    deadline: Date | null;
    startDate: Date | null;
    clientId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Client {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    company: string | null;
    website: string | null;
    logo: string | null;
    status: ClientStatus;
    portalSlug: string | null;
    timezone: string | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface TimeEntry {
    id: string;
    description: string | null;
    startTime: Date;
    endTime: Date | null;
    duration: number;
    isBillable: boolean;
    isRunning: boolean;
    pausedAt: Date | null;
    pausedDuration: number;
    projectId: string;
    taskId: string | null;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Invoice {
    id: string;
    invoiceNumber: string;
    status: InvoiceStatus;
    issueDate: Date;
    dueDate: Date | null;
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    notes: string | null;
    terms: string | null;
    clientId: string;
    projectId: string | null;
    createdAt: Date;
    updatedAt: Date;
}
