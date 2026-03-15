import { useState } from "react";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Dumbbell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const muscleGroups = ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio"];
const workoutTypes = ["Strength", "Cardio", "HIIT", "Flexibility", "Sports"];

export default function Fitness() {
  const { data: workouts, insert, remove } = useSupabaseData<any>("workouts", "date");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: "Strength", muscle_group: "Chest", duration: 0, sets: 0, reps: 0, weight: 0, date: new Date().toISOString().split("T")[0] });

  const handleSave = async () => {
    if (!form.type) return;
    await insert(form);
    setForm({ type: "Strength", muscle_group: "Chest", duration: 0, sets: 0, reps: 0, weight: 0, date: new Date().toISOString().split("T")[0] });
    setOpen(false);
  };

  const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d.toISOString().split("T")[0]; });
  const chartData = last7.map((day) => ({ day: new Date(day).toLocaleDateString("en", { weekday: "short" }), workouts: workouts.filter((w: any) => w.date === day).length }));

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-text">Fitness</h1>
          <p className="text-muted-foreground mt-1">{workouts.length} total workouts logged</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" />Log Workout</Button></DialogTrigger>
          <DialogContent className="glass-card">
            <DialogHeader><DialogTitle>Log Workout</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{workoutTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
              <Select value={form.muscle_group} onValueChange={(v) => setForm({ ...form, muscle_group: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{muscleGroups.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select>
              <div className="grid grid-cols-2 gap-3">
                <Input type="number" placeholder="Duration (min)" value={form.duration || ""} onChange={(e) => setForm({ ...form, duration: +e.target.value })} />
                <Input type="number" placeholder="Sets" value={form.sets || ""} onChange={(e) => setForm({ ...form, sets: +e.target.value })} />
                <Input type="number" placeholder="Reps" value={form.reps || ""} onChange={(e) => setForm({ ...form, reps: +e.target.value })} />
                <Input type="number" placeholder="Weight (kg)" value={form.weight || ""} onChange={(e) => setForm({ ...form, weight: +e.target.value })} />
              </div>
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <Button onClick={handleSave} className="w-full">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="stat-card">
        <p className="text-sm text-muted-foreground mb-4">Weekly Activity</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData}>
            <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="workouts" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <AnimatePresence mode="popLayout">
        {workouts.map((w: any) => (
          <motion.div key={w.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="stat-card flex items-center gap-4 mb-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><Dumbbell className="h-5 w-5 text-primary" /></div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground">{w.type} — {w.muscle_group}</p>
              <div className="flex gap-2 mt-1 flex-wrap">
                {w.duration > 0 && <Badge variant="secondary">{w.duration} min</Badge>}
                {w.sets > 0 && <Badge variant="outline">{w.sets}×{w.reps} @ {w.weight}kg</Badge>}
                <Badge variant="outline" className="text-xs">{w.date}</Badge>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => remove(w.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
