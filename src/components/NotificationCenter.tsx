import { useState } from "react";
import { Bell, Check, CheckCheck, Settings2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useReminders } from "@/hooks/useReminders";
import { motion, AnimatePresence } from "framer-motion";

const typeIcons: Record<string, string> = {
  task: "📋",
  workout: "💪",
  reading: "📚",
  habit: "🔥",
};

const typeColors: Record<string, string> = {
  task: "border-l-primary",
  workout: "border-l-accent",
  reading: "border-l-primary",
  habit: "border-l-destructive",
};

export function NotificationCenter() {
  const {
    notifications,
    unreadCount,
    settings,
    setSettings,
    markAsRead,
    markAllRead,
  } = useReminders();
  const [showSettings, setShowSettings] = useState(false);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[10px] flex items-center justify-center font-bold animate-fade-in">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 glass-card" align="end" sideOffset={8}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-sm text-foreground">Notifications</h3>
          <div className="flex gap-1">
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={markAllRead}>
                <CheckCheck className="h-3 w-3" /> Mark all read
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {showSettings ? (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground">Enable Reminders</span>
                <Switch
                  checked={settings.enabled}
                  onCheckedChange={(v) => setSettings({ ...settings, enabled: v })}
                />
              </div>
              <Separator />
              <div className="space-y-3">
                {([
                  ["taskReminders", "Task Reminders", "📋"],
                  ["workoutReminders", "Workout Reminders", "💪"],
                  ["readingReminders", "Reading Reminders", "📚"],
                  ["habitReminders", "Habit Reminders", "🔥"],
                ] as const).map(([key, label, icon]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {icon} {label}
                    </span>
                    <Switch
                      checked={settings[key]}
                      disabled={!settings.enabled}
                      onCheckedChange={(v) => setSettings({ ...settings, [key]: v })}
                    />
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => setShowSettings(false)}
              >
                Back to notifications
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
            >
              <ScrollArea className="max-h-80">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">All caught up! No reminders.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`px-4 py-3 border-l-2 ${typeColors[n.type]} ${
                          n.read ? "opacity-50" : ""
                        } hover:bg-muted/30 transition-colors cursor-pointer`}
                        onClick={() => markAsRead(n.id)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm">{typeIcons[n.type]}</span>
                              <span className="text-sm font-medium text-foreground">{n.title}</span>
                              {!n.read && (
                                <Badge variant="secondary" className="h-4 px-1 text-[9px] bg-primary/20 text-primary">
                                  New
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                              {n.message}
                            </p>
                          </div>
                          {!n.read && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(n.id);
                              }}
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </motion.div>
          )}
        </AnimatePresence>
      </PopoverContent>
    </Popover>
  );
}
