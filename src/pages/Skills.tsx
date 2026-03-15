import { useState } from "react";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit2, Brain } from "lucide-react";
import { motion } from "framer-motion";

const levels = ["beginner", "intermediate", "advanced", "expert"];

export default function Skills() {
  const { data: skills, insert, update, remove } = useSupabaseData<any>("skills");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", progress: 0, resources: "", level: "beginner" });

  const resetForm = () => { setForm({ name: "", progress: 0, resources: "", level: "beginner" }); setEditingId(null); };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (editingId) await update(editingId, form);
    else await insert(form);
    resetForm(); setOpen(false);
  };

  const handleEdit = (s: any) => { setEditingId(s.id); setForm({ name: s.name, progress: s.progress, resources: s.resources || "", level: s.level }); setOpen(true); };

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-text">Skills</h1>
          <p className="text-muted-foreground mt-1">Track your learning journey</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" />Add Skill</Button></DialogTrigger>
          <DialogContent className="glass-card">
            <DialogHeader><DialogTitle>{editingId ? "Edit Skill" : "New Skill"}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Skill name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div><label className="text-xs text-muted-foreground">Progress: {form.progress}%</label><Input type="range" min="0" max="100" value={form.progress} onChange={(e) => setForm({ ...form, progress: +e.target.value })} className="h-2" /></div>
              <Select value={form.level} onValueChange={(v) => setForm({ ...form, level: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{levels.map((l) => <SelectItem key={l} value={l} className="capitalize">{l}</SelectItem>)}</SelectContent></Select>
              <Textarea placeholder="Learning resources" value={form.resources} onChange={(e) => setForm({ ...form, resources: e.target.value })} />
              <Button onClick={handleSave} className="w-full">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      {skills.length === 0 && <p className="text-muted-foreground text-center py-12">No skills tracked yet.</p>}
      <div className="space-y-3">
        {skills.map((s: any) => (
          <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="stat-card">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2"><Brain className="h-4 w-4 text-primary" /><p className="font-medium text-foreground">{s.name}</p><Badge variant="secondary" className="capitalize">{s.level}</Badge></div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(s)}><Edit2 className="h-3.5 w-3.5" /></Button>
                <Button variant="ghost" size="icon" onClick={() => remove(s.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
              </div>
            </div>
            <div className="flex justify-between text-sm mb-1"><span className="text-muted-foreground">Progress</span><span className="text-foreground font-medium">{s.progress}%</span></div>
            <Progress value={s.progress} className="h-2" />
            {s.resources && <p className="text-sm text-muted-foreground mt-2">{s.resources}</p>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
