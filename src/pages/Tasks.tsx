import { useState } from "react";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Edit2, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const priorities = ["low", "medium", "high"];
const categories = ["learning", "work", "personal", "fitness", "reading"];
const priorityColors: Record<string, string> = { low: "bg-primary/20 text-primary", medium: "bg-accent/20 text-accent", high: "bg-destructive/20 text-destructive" };

export default function Tasks() {
  const { data: tasks, insert, update, remove } = useSupabaseData<any>("tasks");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [form, setForm] = useState({ title: "", description: "", priority: "medium", category: "personal", due_date: "", tags: "" });

  const resetForm = () => { setForm({ title: "", description: "", priority: "medium", category: "personal", due_date: "", tags: "" }); setEditingId(null); };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    const data = { title: form.title, description: form.description, priority: form.priority, category: form.category, due_date: form.due_date || null, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) };
    if (editingId) await update(editingId, data);
    else await insert(data);
    resetForm(); setOpen(false);
  };

  const handleEdit = (task: any) => {
    setEditingId(task.id);
    setForm({ title: task.title, description: task.description || "", priority: task.priority, category: task.category, due_date: task.due_date || "", tags: (task.tags || []).join(", ") });
    setOpen(true);
  };

  const toggleStatus = (task: any) => update(task.id, { status: task.status === "completed" ? "pending" : "completed" });

  const filtered = tasks.filter((t: any) => {
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    if (filterCategory !== "all" && t.category !== filterCategory) return false;
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;
    return true;
  });

  const completed = tasks.filter((t: any) => t.status === "completed").length;

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-text">Tasks</h1>
          <p className="text-muted-foreground mt-1">{completed}/{tasks.length} completed</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" />Add Task</Button></DialogTrigger>
          <DialogContent className="glass-card">
            <DialogHeader><DialogTitle>{editingId ? "Edit Task" : "New Task"}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Task title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{priorities.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent></Select>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{categories.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent></Select>
              </div>
              <Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
              <Input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
              <Button onClick={handleSave} className="w-full">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex gap-2 flex-wrap items-center">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Select value={filterStatus} onValueChange={setFilterStatus}><SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent></Select>
        <Select value={filterCategory} onValueChange={setFilterCategory}><SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Categories</SelectItem>{categories.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent></Select>
        <Select value={filterPriority} onValueChange={setFilterPriority}><SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Priorities</SelectItem>{priorities.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent></Select>
      </div>
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 && <p className="text-muted-foreground text-center py-12">No tasks yet. Add your first task!</p>}
        {filtered.map((task: any) => (
          <motion.div key={task.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="stat-card flex items-start gap-3">
            <Checkbox checked={task.status === "completed"} onCheckedChange={() => toggleStatus(task)} className="mt-1" />
            <div className="flex-1 min-w-0">
              <p className={`font-medium ${task.status === "completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>{task.title}</p>
              {task.description && <p className="text-sm text-muted-foreground mt-1 truncate">{task.description}</p>}
              <div className="flex gap-2 mt-2 flex-wrap">
                <Badge variant="secondary" className={priorityColors[task.priority]}>{task.priority}</Badge>
                <Badge variant="secondary">{task.category}</Badge>
                {task.due_date && <Badge variant="outline" className="text-xs">{task.due_date}</Badge>}
                {(task.tags || []).map((tag: string) => <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>)}
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button variant="ghost" size="icon" onClick={() => handleEdit(task)}><Edit2 className="h-3.5 w-3.5" /></Button>
              <Button variant="ghost" size="icon" onClick={() => remove(task.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
