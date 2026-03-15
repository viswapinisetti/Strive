import { useState } from "react";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit2, PenLine, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const categories = ["reflection", "idea", "learning"];
const catColors: Record<string, string> = { reflection: "bg-primary/20 text-primary", idea: "bg-accent/20 text-accent", learning: "bg-secondary text-secondary-foreground" };

export default function Journal() {
  const { data: entries, insert, update, remove } = useSupabaseData<any>("journal_entries", "date");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [form, setForm] = useState({ title: "", content: "", category: "reflection", date: new Date().toISOString().split("T")[0] });

  const resetForm = () => { setForm({ title: "", content: "", category: "reflection", date: new Date().toISOString().split("T")[0] }); setEditingId(null); };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    if (editingId) await update(editingId, form);
    else await insert(form);
    resetForm(); setOpen(false);
  };

  const handleEdit = (e: any) => { setEditingId(e.id); setForm({ title: e.title, content: e.content || "", category: e.category, date: e.date }); setOpen(true); };

  const filtered = entries
    .filter((e: any) => filterCat === "all" || e.category === filterCat)
    .filter((e: any) => search === "" || e.title.toLowerCase().includes(search.toLowerCase()) || (e.content || "").toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-text">Journal</h1>
          <p className="text-muted-foreground mt-1">{entries.length} entries</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" />New Entry</Button></DialogTrigger>
          <DialogContent className="glass-card">
            <DialogHeader><DialogTitle>{editingId ? "Edit Entry" : "New Entry"}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{categories.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent></Select>
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <Textarea placeholder="Write your thoughts..." value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="min-h-[150px]" />
              <Button onClick={handleSave} className="w-full">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search entries..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filterCat} onValueChange={setFilterCat}><SelectTrigger className="w-36"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All Categories</SelectItem>{categories.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent></Select>
      </div>
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 && <p className="text-muted-foreground text-center py-12">No entries found.</p>}
        {filtered.map((entry: any) => (
          <motion.div key={entry.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="stat-card mb-3">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <PenLine className="h-4 w-4 text-primary" />
                <span className="font-medium text-foreground">{entry.title}</span>
                <Badge variant="secondary" className={catColors[entry.category]}>{entry.category}</Badge>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(entry)}><Edit2 className="h-3.5 w-3.5" /></Button>
                <Button variant="ghost" size="icon" onClick={() => remove(entry.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mb-2">{entry.date}</p>
            <p className="text-sm text-foreground/80 whitespace-pre-wrap">{entry.content}</p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
