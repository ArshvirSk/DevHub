"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/trpc";
import type { TaskStatus } from "@/types";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useMemo, useState } from "react";
import KanbanCard from "./kanban-card";
import KanbanColumn from "./kanban-column";

const columns: { id: TaskStatus; title: string; color: string }[] = [
  { id: "TODO", title: "To Do", color: "bg-gray-500" },
  { id: "IN_PROGRESS", title: "In Progress", color: "bg-blue-500" },
  { id: "IN_REVIEW", title: "In Review", color: "bg-purple-500" },
  { id: "DONE", title: "Done", color: "bg-green-500" },
];

interface KanbanBoardProps {
  projectId: string;
}

export default function KanbanBoard({ projectId }: KanbanBoardProps) {
  const { data: tasks, isLoading } = api.tasks.listByProject.useQuery({
    projectId,
  });
  const utils = api.useUtils();

  const moveMutation = api.tasks.move.useMutation({
    onSuccess: () => {
      utils.tasks.listByProject.invalidate({ projectId });
    },
  });

  const [activeTask, setActiveTask] = useState<any | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const tasksByColumn = useMemo<Record<TaskStatus, any[]>>(() => {
    if (!tasks) return {} as Record<TaskStatus, any[]>;
    return columns.reduce(
      (acc, column) => {
        acc[column.id] = tasks
          .filter((task) => task.status === column.id)
          .sort((a, b) => a.order - b.order);
        return acc;
      },
      {} as Record<TaskStatus, any[]>,
    );
  }, [tasks]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks?.find((t) => t.id === active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Handle drag over for visual feedback
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the task being dragged
    const activeTask = tasks?.find((t) => t.id === activeId);
    if (!activeTask) return;

    // Determine target column
    let targetStatus: TaskStatus;
    let targetOrder: number;

    // Check if dropped on a column
    const targetColumn = columns.find((c) => c.id === overId);
    if (targetColumn) {
      targetStatus = targetColumn.id;
      const columnTasks = tasksByColumn[targetStatus] || [];
      targetOrder =
        columnTasks.length > 0
          ? Math.max(...columnTasks.map((t) => t.order)) + 1
          : 0;
    } else {
      // Dropped on another task
      const overTask = tasks?.find((t) => t.id === overId);
      if (!overTask) return;
      targetStatus = overTask.status as TaskStatus;
      targetOrder = overTask.order;
    }

    // Only mutate if something changed
    if (
      activeTask.status !== targetStatus ||
      activeTask.order !== targetOrder
    ) {
      moveMutation.mutate({
        id: activeId,
        status: targetStatus,
        order: targetOrder,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-4 gap-4">
        {columns.map((column) => (
          <div key={column.id} className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((column) => (
          <KanbanColumn
            key={column.id}
            column={column}
            tasks={tasksByColumn[column.id] || []}
            projectId={projectId}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <KanbanCard task={activeTask} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}
