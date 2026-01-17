"use client";

import type { Task } from "@/lib/types";
import { format, isPast } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowDown,
  ArrowUp,
  CalendarIcon,
  Minus,
  Pencil,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

type TaskItemProps = {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
};

const PriorityIcon = ({ priority }: { priority: Task["priority"] }) => {
  const commonClass = "h-4 w-4 mr-1";
  switch (priority) {
    case "high":
      return <ArrowUp className={cn(commonClass, "text-red-500")} />;
    case "medium":
      return <Minus className={cn(commonClass, "text-yellow-500")} />;
    case "low":
      return <ArrowDown className={cn(commonClass, "text-green-500")} />;
  }
};

export function TaskItem({
  task,
  onToggleComplete,
  onDelete,
  onEdit,
}: TaskItemProps) {
  return (
    <li className="flex items-center p-4 transition-colors hover:bg-secondary/50">
      <Checkbox
        id={`task-${task.id}`}
        checked={task.completed}
        onCheckedChange={() => onToggleComplete(task.id)}
        className="h-5 w-5 mr-4"
        aria-label={`Mark task as ${task.completed ? 'incomplete' : 'complete'}`}
      />
      <div className="flex-grow grid gap-1">
        <label
          htmlFor={`task-${task.id}`}
          className={cn(
            "font-medium transition-all cursor-pointer",
            task.completed && "line-through text-muted-foreground"
          )}
        >
          {task.content}
        </label>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Badge
            variant="outline"
            className={cn(
              "capitalize",
              task.priority === "high" && "border-red-500/50 text-red-500",
              task.priority === "medium" && "border-yellow-500/50 text-yellow-500",
              task.priority === "low" && "border-green-500/50 text-green-500"
            )}
          >
            <PriorityIcon priority={task.priority} />
            {task.priority}
          </Badge>
          {task.dueDate && (
            <div className={cn("flex items-center", isPast(task.dueDate) && !task.completed && "text-destructive font-medium")}>
              <CalendarIcon className="mr-1.5 h-4 w-4" />
              {format(task.dueDate, "MMM d, yyyy")}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center ml-4 space-x-2">
        <Button variant="ghost" size="icon" onClick={() => onEdit(task)} aria-label="Edit task">
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(task.id)}
          className="text-destructive hover:text-destructive"
          aria-label="Delete task"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </li>
  );
}
