"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format, isPast, isToday, isTomorrow } from "date-fns";
import {
  AlertCircle,
  Calendar,
  Clock,
  GripVertical,
  MessageSquare,
} from "lucide-react";
import { useState } from "react";
import TaskDetailModal from "./task-detail-modal";

interface KanbanCardProps {
  task: {
    id: string;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    order: number;
    dueDate: Date | null;
    estimatedMinutes: number | null;
    _count?: {
      comments: number;
      timeEntries: number;
    };
  };
  isDragging?: boolean;
}

const priorityColors = {
  LOW: "bg-green-500/10 text-green-600 border-green-500/20",
  MEDIUM: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  HIGH: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  URGENT: "bg-red-500/10 text-red-600 border-red-500/20",
};

function formatEstimate(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function getDueDateLabel(date: Date): { label: string; urgent: boolean } {
  if (isPast(date) && !isToday(date)) {
    return { label: "Overdue", urgent: true };
  }
  if (isToday(date)) {
    return { label: "Today", urgent: true };
  }
  if (isTomorrow(date)) {
    return { label: "Tomorrow", urgent: false };
  }
  return { label: format(date, "MMM d"), urgent: false };
}

export default function KanbanCard({ task, isDragging }: KanbanCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const dueDateInfo = task.dueDate
    ? getDueDateLabel(new Date(task.dueDate))
    : null;

  return (
    <>
      <Card
        ref={setNodeRef}
        style={style}
        className={`cursor-grab active:cursor-grabbing transition-all ${
          isDragging || isSortableDragging
            ? "opacity-50 shadow-lg scale-105 rotate-2"
            : "hover:shadow-md hover:cursor-pointer"
        }`}
        {...attributes}
        {...listeners}
        onClick={() => !isSortableDragging && setIsModalOpen(true)}
      >
        <CardContent className="p-3 space-y-2">
          {/* Header with drag handle */}
          <div className="flex items-start gap-2">
            <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm leading-tight">{task.title}</p>
            </div>
          </div>

          {/* Description preview */}
          {task.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 pl-6">
              {task.description}
            </p>
          )}

          {/* Tags and metadata */}
          <div className="flex items-center gap-2 flex-wrap pl-6">
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 ${
                priorityColors[task.priority as keyof typeof priorityColors]
              }`}
            >
              {task.priority}
            </Badge>

            {dueDateInfo && (
              <span
                className={`flex items-center gap-1 text-[10px] ${
                  dueDateInfo.urgent ? "text-red-600" : "text-muted-foreground"
                }`}
              >
                {dueDateInfo.urgent && <AlertCircle className="h-3 w-3" />}
                <Calendar className="h-3 w-3" />
                {dueDateInfo.label}
              </span>
            )}

            {task.estimatedMinutes && (
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatEstimate(task.estimatedMinutes)}
              </span>
            )}

            {task._count?.comments ? (
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <MessageSquare className="h-3 w-3" />
                {task._count.comments}
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <TaskDetailModal
        taskId={task.id}
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </>
  );
}
