import { useState, useEffect, useCallback } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import {
  AppNotification,
  ReminderSettings,
  defaultReminderSettings,
  generateNotifications,
} from "@/lib/notifications";
import { toast } from "sonner";

export function useReminders() {
  const { data: tasks } = useSupabaseData<any>("tasks");
  const { data: books } = useSupabaseData<any>("books");
  const { data: habits } = useSupabaseData<any>("habits");
  const { data: workouts } = useSupabaseData<any>("workouts");
  const [settings, setSettings] = useLocalStorage<ReminderSettings>(
    "lifeos-reminder-settings",
    defaultReminderSettings
  );
  const [readIds, setReadIds] = useLocalStorage<string[]>("lifeos-read-notifications", []);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [lastToastDate, setLastToastDate] = useLocalStorage<string>("lifeos-last-toast-date", "");

  // Map DB data to the format notifications expects
  const mappedTasks = tasks.map((t: any) => ({
    ...t,
    dueDate: t.due_date,
    createdAt: t.created_at,
  }));

  const mappedHabits = habits.map((h: any) => ({
    ...h,
    completionLog: h.completion_log || [],
  }));

  const refresh = useCallback(() => {
    if (!settings.enabled) { setNotifications([]); return; }
    const generated = generateNotifications(mappedTasks as any, books as any, mappedHabits as any, workouts as any, settings);
    const withReadState = generated.map((n) => ({ ...n, read: readIds.includes(n.id) }));
    setNotifications(withReadState);
  }, [tasks, books, habits, workouts, settings, readIds]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    if (lastToastDate === today || !settings.enabled) return;
    const unread = notifications.filter((n) => !n.read);
    if (unread.length > 0) {
      unread.slice(0, 3).forEach((n, i) => {
        setTimeout(() => {
          const icons: Record<string, string> = { task: "📋", workout: "💪", reading: "📚", habit: "🔥" };
          toast(n.title, { description: n.message, icon: icons[n.type], duration: 6000 });
        }, i * 1500);
      });
      setLastToastDate(today);
    }
  }, [notifications, lastToastDate, settings.enabled]);

  const markAsRead = useCallback((id: string) => { setReadIds((prev) => [...prev, id]); }, [setReadIds]);
  const markAllRead = useCallback(() => { setReadIds(notifications.map((n) => n.id)); }, [notifications, setReadIds]);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return { notifications, unreadCount, settings, setSettings, markAsRead, markAllRead, refresh };
}
