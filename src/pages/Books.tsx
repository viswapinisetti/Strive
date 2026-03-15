import { useState } from "react";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, Trash2, Edit2, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const statuses = ["wishlist", "reading", "completed"];

export default function Books() {
  const { data: books, insert, update, remove } = useSupabaseData<any>("books");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tab, setTab] = useState("reading");
  const [form, setForm] = useState({ title: "", author: "", category: "", start_date: "", completion_date: "", status: "wishlist", pages_read: 0, total_pages: 0 });

  const resetForm = () => { setForm({ title: "", author: "", category: "", start_date: "", completion_date: "", status: "wishlist", pages_read: 0, total_pages: 0 }); setEditingId(null); };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    const data = { ...form, start_date: form.start_date || null, completion_date: form.completion_date || null };
    if (editingId) await update(editingId, data);
    else await insert(data);
    resetForm(); setOpen(false);
  };

  const handleEdit = (book: any) => {
    setEditingId(book.id);
    setForm({ title: book.title, author: book.author || "", category: book.category || "", start_date: book.start_date || "", completion_date: book.completion_date || "", status: book.status, pages_read: book.pages_read || 0, total_pages: book.total_pages || 0 });
    setOpen(true);
  };

  const filtered = books.filter((b: any) => b.status === tab);
  const totalRead = books.filter((b: any) => b.status === "completed").length;

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-text">Book Tracker</h1>
          <p className="text-muted-foreground mt-1">{totalRead} completed · {books.filter((b: any) => b.status === "reading").length} reading</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" />Add Book</Button></DialogTrigger>
          <DialogContent className="glass-card">
            <DialogHeader><DialogTitle>{editingId ? "Edit Book" : "New Book"}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Book title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <Input placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
              <Input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{statuses.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent></Select>
              <div className="grid grid-cols-2 gap-3">
                <Input type="number" placeholder="Pages read" value={form.pages_read || ""} onChange={(e) => setForm({ ...form, pages_read: +e.target.value })} />
                <Input type="number" placeholder="Total pages" value={form.total_pages || ""} onChange={(e) => setForm({ ...form, total_pages: +e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground">Start date</label><Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} /></div>
                <div><label className="text-xs text-muted-foreground">Completion date</label><Input type="date" value={form.completion_date} onChange={(e) => setForm({ ...form, completion_date: e.target.value })} /></div>
              </div>
              <Button onClick={handleSave} className="w-full">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="reading">Reading ({books.filter((b: any) => b.status === "reading").length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({books.filter((b: any) => b.status === "completed").length})</TabsTrigger>
          <TabsTrigger value="wishlist">Wishlist ({books.filter((b: any) => b.status === "wishlist").length})</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 && <p className="text-muted-foreground text-center py-12">No books in this category.</p>}
            {filtered.map((book: any) => (
              <motion.div key={book.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="stat-card flex items-start gap-4 mb-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><BookOpen className="h-5 w-5 text-primary" /></div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground">{book.title}</p>
                  <p className="text-sm text-muted-foreground">{book.author}</p>
                  {book.total_pages > 0 && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1"><span>{book.pages_read}/{book.total_pages} pages</span><span>{Math.round((book.pages_read / book.total_pages) * 100)}%</span></div>
                      <Progress value={(book.pages_read / book.total_pages) * 100} className="h-1.5" />
                    </div>
                  )}
                  {book.category && <Badge variant="secondary" className="mt-2">{book.category}</Badge>}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(book)}><Edit2 className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(book.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </TabsContent>
      </Tabs>
    </div>
  );
}
