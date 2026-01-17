"use client";

import { useState, useMemo, useEffect } from "react";
import type { Task } from "@/lib/types";
import { format, isSameDay, subDays, startOfDay } from "date-fns";
import { TaskItem } from "@/components/task-item";
import { TaskForm } from "@/components/task-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Plus, ListTodo, Flame } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "./ui/separator";

const initialTasks: Task[] = [
  {
    id: "1",
    content: "Set up the project structure for the new TaskFlow app",
    dueDate: new Date(new Date().setDate(new Date().getDate() + 1)),
    priority: "high",
    completed: true,
    createdAt: new Date(new Date().setDate(new Date().getDate() - 3)),
    completedAt: new Date(new Date().setDate(new Date().getDate() - 2)),
  },
  {
    id: "2",
    content: "Design the main UI components and color scheme",
    dueDate: new Date(new Date().setDate(new Date().getDate() + 3)),
    priority: "high",
    completed: true,
    createdAt: new Date(new Date().setDate(new Date().getDate() - 2)),
    completedAt: new Date(new Date().setDate(new Date().getDate() - 1)),
  },
  {
    id: "3",
    content: "Implement task creation and listing features",
    dueDate: null,
    priority: "medium",
    completed: false,
    createdAt: new Date(),
    completedAt: null,
  },
  {
    id: "4",
    content: "Buy groceries for the week",
    dueDate: new Date(new Date().setDate(new Date().getDate() + 2)),
    priority: "low",
    completed: false,
    createdAt: new Date(),
    completedAt: null,
  },
  {
    id: '5',
    content: 'Walk the dog',
    dueDate: new Date(),
    priority: 'medium',
    completed: true,
    createdAt: new Date(new Date().setDate(new Date().getDate() - 4)),
    completedAt: new Date(new Date().setDate(new Date().getDate() - 4)),
  },
];

export function TodoList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [sortBy, setSortBy] = useState<"createdAt" | "dueDate" | "priority">(
    "createdAt"
  );
  const [showCompleted, setShowCompleted] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    setIsClient(true);
    // In a real app, you might load from localStorage here
    setTasks(initialTasks);
  }, []);

  const streak = useMemo(() => {
    const completedDates = tasks
      .filter((task) => task.completed && task.completedAt)
      .map((task) => task.completedAt!);

    if (completedDates.length === 0) return 0;

    const uniqueCompletionDays = [
      ...new Set(completedDates.map((date) => startOfDay(date).getTime())),
    ].sort((a, b) => b - a);
    
    if (uniqueCompletionDays.length === 0) return 0;

    let currentStreak = 0;
    const today = startOfDay(new Date());
    const yesterday = subDays(today, 1);
    
    const mostRecentCompletion = new Date(uniqueCompletionDays[0]);

    if (!isSameDay(mostRecentCompletion, today) && !isSameDay(mostRecentCompletion, yesterday)) {
      return 0;
    }

    let dayToMatch = isSameDay(mostRecentCompletion, today) ? today : yesterday;

    for (const completionTime of uniqueCompletionDays) {
      if (isSameDay(new Date(completionTime), dayToMatch)) {
        currentStreak++;
        dayToMatch = subDays(dayToMatch, 1);
      } else {
        break;
      }
    }

    return currentStreak;
  }, [tasks]);

  const handleAddTask = (data: Omit<Task, "id" | "completed" | "createdAt" | "completedAt">) => {
    const newTask: Task = {
      ...data,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: new Date(),
      completedAt: null,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed, completedAt: !task.completed ? new Date() : null } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const openEditDialog = (task: Task) => {
    setEditingTask(task);
    setIsDialogOpen(true);
  };
  
  const openAddDialog = () => {
    setEditingTask(null);
    setIsDialogOpen(true);
  }

  const sortedAndFilteredTasks = useMemo(() => {
    const priorityOrder = { high: 1, medium: 2, low: 3 };

    return tasks
      .filter((task) => showCompleted || !task.completed)
      .sort((a, b) => {
        if (sortBy === "priority") {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        if (sortBy === "dueDate") {
          if (a.dueDate === null) return 1;
          if (b.dueDate === null) return -1;
          return a.dueDate.getTime() - b.dueDate.getTime();
        }
        // Default to 'createdAt'
        return b.createdAt.getTime() - a.createdAt.getTime();
      });
  }, [tasks, sortBy, showCompleted]);

  if (!isClient) {
    return (
        <div className="flex flex-col justify-center items-center min-h-[400px]">
            <h1 className="text-5xl font-bold font-headline text-primary animate-pulse">TaskFlow</h1>
            <p className="text-muted-foreground mt-2">Loading your tasks...</p>
        </div>
    );
  }

  return (
    <>
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-4xl font-bold text-primary tracking-tight">
            TaskFlow
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">
            {format(new Date(), "EEEE, MMMM d")}
          </p>
        </div>
        <div className="flex items-center gap-3 bg-card border rounded-lg p-3 shadow-sm">
          <Flame className="w-8 h-8 text-amber-500" />
          <div className="text-left">
            <p className="font-bold text-2xl text-amber-500">{streak}</p>
            <p className="text-xs text-muted-foreground font-medium">DAY STREAK</p>
          </div>
        </div>
      </div>

      <Card className="shadow-lg">
        <CardHeader className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Label htmlFor="sort-by">Sort by</Label>
              <Select
                value={sortBy}
                onValueChange={(value) => setSortBy(value as typeof sortBy)}
              >
                <SelectTrigger id="sort-by" className="w-[140px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">Recent</SelectItem>
                  <SelectItem value="dueDate">Due Date</SelectItem>
                  <SelectItem value="priority">Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="show-completed" checked={showCompleted} onCheckedChange={setShowCompleted} />
              <Label htmlFor="show-completed">Show Completed</Label>
            </div>
            <Button onClick={openAddDialog} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Add Task
            </Button>
          </div>
        </CardHeader>
        <Separator/>
        <CardContent className="p-0">
          {sortedAndFilteredTasks.length > 0 ? (
            <ul className="divide-y divide-border">
              {sortedAndFilteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDeleteTask}
                  onEdit={openEditDialog}
                />
              ))}
            </ul>
          ) : (
            <div className="text-center p-12 text-muted-foreground">
              <ListTodo className="mx-auto h-12 w-12" />
              <p className="mt-4 text-lg">No tasks here!</p>
              <p className="text-sm">Click "Add Task" to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingTask ? "Edit Task" : "Add New Task"}</DialogTitle>
            <DialogDescription>
              {editingTask
                ? "Update the details of your task."
                : "Fill in the details for your new task."}
            </DialogDescription>
          </DialogHeader>
          <TaskForm
            onSubmit={editingTask ? handleUpdateTask : handleAddTask}
            initialData={editingTask}
            onDone={() => setIsDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
