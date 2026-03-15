import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  CheckSquare, BookOpen, Target, Dumbbell,
  Palette, Brain, PenLine, BarChart3, ArrowRight, Sparkles
} from "lucide-react";

const features = [
  { icon: CheckSquare, title: "Task Management", desc: "Organize your to-dos with priorities, categories, and due dates." },
  { icon: Target, title: "Habit Tracking", desc: "Build streaks and track daily, weekly, or custom habits." },
  { icon: BookOpen, title: "Reading Log", desc: "Track books you're reading, want to read, and have finished." },
  { icon: Dumbbell, title: "Fitness Tracker", desc: "Log workouts, sets, reps, and monitor your progress." },
  { icon: Brain, title: "Skill Building", desc: "Map your learning journey and track skill levels." },
  { icon: PenLine, title: "Journaling", desc: "Capture thoughts, reflections, and gratitude entries." },
  { icon: Palette, title: "Hobby Manager", desc: "Keep tabs on your hobbies, time spent, and skill levels." },
  { icon: BarChart3, title: "Analytics", desc: "Visualize your progress with charts and insights." },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(172_66%_50%/0.12),transparent_60%)]" />
        <nav className="relative z-10 flex items-center justify-between max-w-6xl mx-auto px-6 py-5">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold">S</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-foreground">Strive</span>
          </div>
          <Link to="/auth">
            <Button variant="outline" size="sm">Sign In</Button>
          </Link>
        </nav>

        <div className="relative z-10 max-w-3xl mx-auto text-center px-6 pt-20 pb-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-6">
              <Sparkles className="h-3 w-3" /> Your life, organized
            </div>
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-foreground leading-[1.1] mb-6">
              One place for{" "}
              <span className="gradient-text">everything</span>{" "}
              that matters
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10">
              Tasks, habits, fitness, reading, journaling, skills — all synced to the cloud. 
              Take control of your personal growth with a single dashboard.
            </p>
            <Link to="/auth">
              <Button size="lg" className="gap-2 text-base px-8">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </header>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-3xl font-bold text-foreground mb-4"
        >
          Everything you need to level up
        </motion.h2>
        <p className="text-center text-muted-foreground mb-14 max-w-lg mx-auto">
          Eight powerful trackers in one beautiful interface. No more juggling separate apps.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="glass-card p-6 group hover:border-primary/30 transition-colors"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-12 border-primary/20"
        >
          <h2 className="text-3xl font-bold text-foreground mb-3">
            Ready to take control?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Join Strive today and start tracking what matters. Free to use, synced across all your devices.
          </p>
          <Link to="/auth">
            <Button size="lg" className="gap-2 px-8">
              Create Your Account <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center">
        <p className="text-xs text-muted-foreground">© 2026 Strive. Built with Lovable.</p>
      </footer>
    </div>
  );
}
