import { useSupabaseData } from "@/hooks/useSupabaseData";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["hsl(172,66%,50%)", "hsl(260,60%,60%)", "hsl(25,90%,55%)", "hsl(350,70%,55%)", "hsl(200,80%,55%)"];

export default function Analytics() {
  const { data: tasks } = useSupabaseData<any>("tasks");
  const { data: books } = useSupabaseData<any>("books");
  const { data: habits } = useSupabaseData<any>("habits");
  const { data: workouts } = useSupabaseData<any>("workouts");

  const tasksByCategory = ["learning", "work", "personal", "fitness", "reading"].map((cat) => {
    const catTasks = tasks.filter((t: any) => t.category === cat);
    return { name: cat, total: catTasks.length, completed: catTasks.filter((t: any) => t.status === "completed").length };
  }).filter((d) => d.total > 0);

  const readingData = [
    { name: "Wishlist", value: books.filter((b: any) => b.status === "wishlist").length },
    { name: "Reading", value: books.filter((b: any) => b.status === "reading").length },
    { name: "Completed", value: books.filter((b: any) => b.status === "completed").length },
  ].filter((d) => d.value > 0);

  const workoutWeekly = Array.from({ length: 4 }, (_, i) => {
    const start = new Date(); start.setDate(start.getDate() - (3 - i) * 7 - 6);
    const end = new Date(); end.setDate(end.getDate() - (3 - i) * 7);
    return { week: `W${i + 1}`, workouts: workouts.filter((w: any) => { const d = new Date(w.date); return d >= start && d <= end; }).length };
  });

  const habitConsistency = habits.map((h: any) => {
    const last30 = Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return d.toISOString().split("T")[0]; });
    const completed = last30.filter((d: string) => (h.completion_log || []).includes(d)).length;
    return { name: h.name, consistency: Math.round((completed / 30) * 100) };
  });

  const dayCount: Record<string, number> = {};
  tasks.filter((t: any) => t.status === "completed").forEach((t: any) => {
    const day = new Date(t.created_at).toLocaleDateString("en", { weekday: "long" });
    dayCount[day] = (dayCount[day] || 0) + 1;
  });
  const mostProductiveDay = Object.entries(dayCount).sort(([, a], [, b]) => b - a)[0]?.[0] || "N/A";
  const noData = tasks.length === 0 && books.length === 0 && habits.length === 0 && workouts.length === 0;

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight gradient-text">Analytics</h1>
        <p className="text-muted-foreground mt-1">Insights into your progress</p>
      </div>
      {noData && <p className="text-muted-foreground text-center py-12">Start adding data to see analytics here.</p>}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card text-center"><p className="text-sm text-muted-foreground">Tasks Completed</p><p className="text-3xl font-bold text-foreground mt-1">{tasks.filter((t: any) => t.status === "completed").length}</p></div>
        <div className="stat-card text-center"><p className="text-sm text-muted-foreground">Books Read</p><p className="text-3xl font-bold text-foreground mt-1">{books.filter((b: any) => b.status === "completed").length}</p></div>
        <div className="stat-card text-center"><p className="text-sm text-muted-foreground">Most Productive Day</p><p className="text-3xl font-bold text-foreground mt-1">{mostProductiveDay}</p></div>
      </div>
      {tasksByCategory.length > 0 && (
        <div className="stat-card">
          <p className="text-sm text-muted-foreground mb-4">Task Completion by Category</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={tasksByCategory}>
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="total" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {readingData.length > 0 && (
          <div className="stat-card">
            <p className="text-sm text-muted-foreground mb-4">Reading Distribution</p>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart><Pie data={readingData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${value}`}>{readingData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} /></PieChart>
            </ResponsiveContainer>
          </div>
        )}
        {workoutWeekly.some((w) => w.workouts > 0) && (
          <div className="stat-card">
            <p className="text-sm text-muted-foreground mb-4">Workout Trend (4 Weeks)</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={workoutWeekly}>
                <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="workouts" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      {habitConsistency.length > 0 && (
        <div className="stat-card">
          <p className="text-sm text-muted-foreground mb-4">Habit Consistency (30 days)</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={habitConsistency} layout="vertical">
              <XAxis type="number" domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={100} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => `${v}%`} />
              <Bar dataKey="consistency" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
