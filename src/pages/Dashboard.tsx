import { useState } from "react";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { apiFetch } from "@/lib/api";
import { CheckSquare, BookOpen, Target, Dumbbell, TrendingUp, Focus, Sparkles, X } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

export default function Dashboard() {
  const { data: tasks } = useSupabaseData<any>("tasks");
  const { data: books } = useSupabaseData<any>("books");
  const { data: habits } = useSupabaseData<any>("habits");
  const { data: workouts } = useSupabaseData<any>("workouts");
  const { data: skills } = useSupabaseData<any>("skills");

  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const today = new Date().toISOString().split("T")[0];
  const todayTasks = tasks.filter((t: any) => t.due_date === today);
  const completedToday = todayTasks.filter((t: any) => t.status === "completed").length;
  const pendingTasks = tasks.filter((t: any) => t.status === "pending").length;
  const booksReading = books.filter((b: any) => b.status === "reading").length;
  const booksCompleted = books.filter((b: any) => b.status === "completed").length;
  const todayHabits = habits.filter((h: any) => h.completion_log?.includes(today)).length;
  const weekWorkouts = workouts.filter((w: any) => {
    const d = new Date(w.date);
    const now = new Date();
    return (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24) <= 7;
  }).length;

  const weekTasks = tasks.filter((t: any) => {
    const d = new Date(t.created_at);
    const now = new Date();
    return (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24) <= 7;
  });
  const weekCompleted = weekTasks.filter((t: any) => t.status === "completed").length;
  const weekScore = weekTasks.length > 0 ? Math.round((weekCompleted / weekTasks.length) * 100) : 0;

  const stats = [
    { label: "Today's Tasks", value: `${completedToday}/${todayTasks.length}`, icon: CheckSquare, color: "text-primary", progress: todayTasks.length > 0 ? (completedToday / todayTasks.length) * 100 : 0 },
    { label: "Pending Tasks", value: pendingTasks, icon: CheckSquare, color: "text-accent" },
    { label: "Reading", value: `${booksReading} active · ${booksCompleted} done`, icon: BookOpen, color: "text-primary" },
    { label: "Habits Today", value: `${todayHabits}/${habits.length}`, icon: Target, color: "text-accent", progress: habits.length > 0 ? (todayHabits / habits.length) * 100 : 0 },
    { label: "Workouts This Week", value: weekWorkouts, icon: Dumbbell, color: "text-primary" },
    { label: "Weekly Productivity", value: `${weekScore}%`, icon: TrendingUp, color: "text-accent", progress: weekScore },
  ];

  const handleGetInsights = async () => {
    setAiLoading(true);
    try {
      const { insights } = await apiFetch<{ insights: string }>("/api/ai/insights", {
        method: "POST",
        body: JSON.stringify({
          stats: {
            completedToday,
            todayTasks: todayTasks.length,
            pendingTasks,
            weekScore,
            booksReading,
            booksCompleted,
            todayHabits,
            totalHabits: habits.length,
            weekWorkouts,
            totalSkills: skills.length,
          },
        }),
      });
      setAiInsights(insights);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-text">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Your life at a glance</p>
        </div>
        <Button onClick={handleGetInsights} disabled={aiLoading} className="gap-2">
          <Sparkles className="h-4 w-4" />
          {aiLoading ? "Generating..." : "AI Insights"}
        </Button>
      </div>

      <AnimatePresence>
        {aiInsights && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="stat-card border-primary/30 relative"
          >
            <button
              onClick={() => setAiInsights(null)}
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Gemini AI Insights</span>
            </div>
            <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">{aiInsights}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <motion.div key={s.label} variants={item} className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{s.label}</span>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            {s.progress !== undefined && <Progress value={s.progress} className="mt-3 h-1.5" />}
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={item} initial="hidden" animate="show" className="stat-card">
        <div className="flex items-center gap-2 mb-3">
          <Focus className="h-4 w-4 text-primary" />
          <span className="text-sm text-muted-foreground">Skill Progress</span>
        </div>
        {skills.length === 0 ? (
          <p className="text-muted-foreground text-sm">No skills tracked yet. Add some in the Skills page.</p>
        ) : (
          <div className="space-y-3">
            {skills.slice(0, 5).map((s: any) => (
              <div key={s.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-foreground">{s.name}</span>
                  <span className="text-muted-foreground">{s.progress}%</span>
                </div>
                <Progress value={s.progress} className="h-1.5" />
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
