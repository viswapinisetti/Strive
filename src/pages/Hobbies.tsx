import { useState } from "react";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit2, Palette } from "lucide-react";
import { motion } from "framer-motion";

const levels = ["beginner", "intermediate", "advanced", "expert"];

export default function Hobbies() {
  const { data: hobbies, insert, update, remove } = useSupabaseData<any>("hobbies");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", frequency: "", skill_level: "beginner", notes: "", time_spent: 0 });

  const resetForm = () => { setForm({ name: "", frequency: "", skill_level: "beginner", notes: "", time_spent: 0 }); setEditingId(null); };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (editingId) await update(editingId, form);
    else await insert(form);
    resetForm(); setOpen(false);
  };

  const handleEdit = (h: any) => { setEditingId(h.id); setForm({ name: h.name, frequency: h.frequency || "", skill_level: h.skill_level, notes: h.notes || "", time_spent: h.time_spent || 0 }); setOpen(true); };

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-text">Hobbies</h1>
          <p className="text-muted-foreground mt-1">Track your interests and growth</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" />Add Hobby</Button></DialogTrigger>
          <DialogContent className="glass-card">
            <DialogHeader><DialogTitle>{editingId ? "Edit Hobby" : "New Hobby"}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Hobby name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input placeholder="Frequency (e.g. 3x/week)" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} />
              <Select value={form.skill_level} onValueChange={(v) => setForm({ ...form, skill_level: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{levels.map((l) => <SelectItem key={l} value={l} className="capitalize">{l}</SelectItem>)}</SelectContent></Select>
              <Input type="number" placeholder="Hours spent" value={form.time_spent || ""} onChange={(e) => setForm({ ...form, time_spent: +e.target.value })} />
              <Textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              <Button onClick={handleSave} className="w-full">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      {hobbies.length === 0 && <p className="text-muted-foreground text-center py-12">No hobbies tracked yet.</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {hobbies.map((h: any) => (
          <motion.div key={h.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="stat-card">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2"><Palette className="h-4 w-4 text-accent" /><p className="font-medium text-foreground">{h.name}</p></div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(h)}><Edit2 className="h-3.5 w-3.5" /></Button>
                <Button variant="ghost" size="icon" onClick={() => remove(h.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Badge variant="secondary" className="capitalize">{h.skill_level}</Badge>
              {h.frequency && <Badge variant="outline">{h.frequency}</Badge>}
              {h.time_spent > 0 && <Badge variant="outline">{h.time_spent}h spent</Badge>}
            </div>
            {h.notes && <p className="text-sm text-muted-foreground mt-2">{h.notes}</p>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
