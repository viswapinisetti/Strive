import { Task, Book, Habit, Workout } from "@/types";

export interface AppNotification {
  id: string;
  type: "task" | "workout" | "reading" | "habit";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface ReminderSettings {
  enabled: boolean;
  taskReminders: boolean;
  workoutReminders: boolean;
  readingReminders: boolean;
  habitReminders: boolean;
}

export const defaultReminderSettings: ReminderSettings = {
  enabled: true,
  taskReminders: true,
  workoutReminders: true,
  readingReminders: true,
  habitReminders: true,
};

export function generateNotifications(
  tasks: Task[],
  books: Book[],
  habits: Habit[],
  workouts: Workout[],
  settings: ReminderSettings
): AppNotification[] {
  const notifications: AppNotification[] = [];
  const today = new Date().toISOString().split("T")[0];
  const now = new Date();

  if (settings.taskReminders) {
    // Overdue tasks
    const overdue = tasks.filter(
      (t) => t.status === "pending" && t.dueDate && t.dueDate < today
    );
    if (overdue.length > 0) {
      notifications.push({
        id: `task-overdue-${today}`,
        type: "task",
        title: "Overdue Tasks",
        message: `You have ${overdue.length} overdue task${overdue.length > 1 ? "s" : ""}: ${overdue.slice(0, 2).map((t) => t.title).join(", ")}${overdue.length > 2 ? "..." : ""}`,
        timestamp: now.toISOString(),
        read: false,
      });
    }

    // Tasks due today
    const dueToday = tasks.filter(
      (t) => t.status === "pending" && t.dueDate === today
    );
    if (dueToday.length > 0) {
      notifications.push({
        id: `task-today-${today}`,
        type: "task",
        title: "Tasks Due Today",
        message: `${dueToday.length} task${dueToday.length > 1 ? "s" : ""} due today: ${dueToday.slice(0, 2).map((t) => t.title).join(", ")}${dueToday.length > 2 ? "..." : ""}`,
        timestamp: now.toISOString(),
        read: false,
      });
    }

    // High priority pending
    const highPriority = tasks.filter(
      (t) => t.status === "pending" && t.priority === "high"
    );
    if (highPriority.length > 0) {
      notifications.push({
        id: `task-high-${today}`,
        type: "task",
        title: "High Priority Tasks",
        message: `${highPriority.length} high priority task${highPriority.length > 1 ? "s" : ""} pending`,
        timestamp: now.toISOString(),
        read: false,
      });
    }
  }

  if (settings.workoutReminders) {
    const todayWorkouts = workouts.filter((w) => w.date === today);
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];
    const yesterdayWorkouts = workouts.filter((w) => w.date === yesterdayStr);

    if (todayWorkouts.length === 0) {
      notifications.push({
        id: `workout-reminder-${today}`,
        type: "workout",
        title: "Workout Reminder",
        message: "No workout logged today. Time to hit the gym! 💪",
        timestamp: now.toISOString(),
        read: false,
      });
    }

    if (todayWorkouts.length === 0 && yesterdayWorkouts.length === 0) {
      notifications.push({
        id: `workout-streak-${today}`,
        type: "workout",
        title: "Workout Streak Alert",
        message: "You haven't worked out in 2 days. Keep the momentum going!",
        timestamp: now.toISOString(),
        read: false,
      });
    }
  }

  if (settings.readingReminders) {
    const reading = books.filter((b) => b.status === "reading");
    if (reading.length > 0) {
      notifications.push({
        id: `reading-${today}`,
        type: "reading",
        title: "Reading Reminder",
        message: `You're reading ${reading.length} book${reading.length > 1 ? "s" : ""}: ${reading.map((b) => b.title).join(", ")}. Keep going! 📚`,
        timestamp: now.toISOString(),
        read: false,
      });
    }

    // Books with low progress
    const slowBooks = reading.filter(
      (b) => b.totalPages > 0 && b.pagesRead / b.totalPages < 0.2
    );
    if (slowBooks.length > 0) {
      notifications.push({
        id: `reading-slow-${today}`,
        type: "reading",
        title: "Book Progress",
        message: `"${slowBooks[0].title}" is under 20% — dedicate some reading time today!`,
        timestamp: now.toISOString(),
        read: false,
      });
    }
  }

  if (settings.habitReminders) {
    const incompleteHabits = habits.filter(
      (h) => !h.completionLog.includes(today)
    );
    if (incompleteHabits.length > 0) {
      notifications.push({
        id: `habit-incomplete-${today}`,
        type: "habit",
        title: "Habit Reminders",
        message: `${incompleteHabits.length} habit${incompleteHabits.length > 1 ? "s" : ""} not done today: ${incompleteHabits.slice(0, 3).map((h) => h.name).join(", ")}`,
        timestamp: now.toISOString(),
        read: false,
      });
    }

    // Streak at risk
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];
    const streakAtRisk = habits.filter(
      (h) =>
        h.completionLog.includes(yesterdayStr) &&
        !h.completionLog.includes(today)
    );
    if (streakAtRisk.length > 0) {
      notifications.push({
        id: `habit-streak-${today}`,
        type: "habit",
        title: "Streak at Risk! 🔥",
        message: `Don't break your streak for: ${streakAtRisk.map((h) => h.name).join(", ")}`,
        timestamp: now.toISOString(),
        read: false,
      });
    }
  }

  return notifications;
}
