import { useSupabaseData } from "@/hooks/useSupabaseData";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Flame, Check } from "lucide-react";
import { motion } from "framer-motion";

function getStreak(log: string[]): number {
  if (!log || log.length === 0) return 0;
  const sorted = [...log].sort().reverse();
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 60; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().split("T")[0];
    if (sorted.includes(ds)) streak++;
    else if (i > 0) break;
  }
  return streak;
}

function getLongestStreak(log: string[]): number {
  if (!log || log.length === 0) return 0;
  const sorted = [...new Set(log)].sort();
  let max = 1, cur = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    if (diff === 1) { cur++; max = Math.max(max, cur); }
    else cur = 1;
  }
  return max;
}

export default function Habits() {
  const { data: habits, insert, update, remove } = useSupabaseData<any>("habits");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", frequency: "daily" });

  const today = new Date().toISOString().split("T")[0];

  const handleSave = async () => {
    if (!form.name.trim()) return;
    await insert({ name: form.name, frequency: form.frequency, completion_log: [] });
    setForm({ name: "", frequency: "daily" });
    setOpen(false);
  };

  const toggleToday = async (habit: any) => {
    const log: string[] = habit.completion_log || [];
    const newLog = log.includes(today) ? log.filter((d: string) => d !== today) : [...log, today];
    await update(habit.id, { completion_log: newLog });
  };

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split("T")[0];
  });

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-text">Habits</h1>
          <p className="text-muted-foreground mt-1">Build consistency, track streaks</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" />Add Habit</Button></DialogTrigger>
          <DialogContent className="glass-card">
            <DialogHeader><DialogTitle>New Habit</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Habit name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Select value={form.frequency} onValueChange={(v) => setForm({ ...form, frequency: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="daily">Daily</SelectItem><SelectItem value="weekly">Weekly</SelectItem></SelectContent>
              </Select>
              <Button onClick={handleSave} className="w-full">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      {habits.length === 0 && <p className="text-muted-foreground text-center py-12">No habits yet. Start building your routine!</p>}
      <div className="space-y-3">
        {habits.map((habit: any) => {
          const log = habit.completion_log || [];
          const streak = getStreak(log);
          const longest = getLongestStreak(log);
          const doneToday = log.includes(today);
          return (
            <motion.div key={habit.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="stat-card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <button onClick={() => toggleToday(habit)} className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all ${doneToday ? "bg-primary border-primary" : "border-muted-foreground/30 hover:border-primary/50"}`}>
                    {doneToday && <Check className="h-4 w-4 text-primary-foreground" />}
                  </button>
                  <div>
                    <p className="font-medium text-foreground">{habit.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{habit.frequency}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-sm"><Flame className="h-4 w-4 text-accent" /><span className="text-foreground font-medium">{streak}</span><span className="text-muted-foreground text-xs">streak</span></div>
                  <span className="text-xs text-muted-foreground">Best: {longest}</span>
                  <Button variant="ghost" size="icon" onClick={() => remove(habit.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                </div>
              </div>
              <div className="flex gap-1.5">
                {last7.map((day) => (
                  <div key={day} className={`h-6 flex-1 rounded text-[10px] flex items-center justify-center ${log.includes(day) ? "bg-primary/30 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {new Date(day).toLocaleDateString("en", { weekday: "narrow" })}
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
