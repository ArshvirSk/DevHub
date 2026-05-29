"use client";

import type { TaskStatus } from "@/types";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import CreateTaskDialog from "./create-task-dialog";
import KanbanCard from "./kanban-card";

interface KanbanColumnProps {
  column: {
    id: TaskStatus;
    title: string;
    color: string;
  };
  tasks: Array<{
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
  }>;
  projectId: string;
}

export default function KanbanColumn({
  column,
  tasks,
  projectId,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg border bg-muted/30 p-3 min-h-125 transition-colors ${
        isOver ? "border-primary bg-primary/5" : ""
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${column.color}`} />
          <h3 className="font-semibold text-sm">{column.title}</h3>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        <CreateTaskDialog projectId={projectId} />
      </div>

      {/* Tasks */}
      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {tasks.map((task) => (
            <KanbanCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>

      {/* Empty State */}
      {tasks.length === 0 && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          No tasks
        </div>
      )}
    </div>
  );
}
