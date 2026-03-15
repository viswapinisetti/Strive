export type Priority = "low" | "medium" | "high";
export type TaskStatus = "pending" | "completed";
export type TaskCategory = "learning" | "work" | "personal" | "fitness" | "reading";
export type ReadingStatus = "wishlist" | "reading" | "completed";
export type HabitFrequency = "daily" | "weekly";
export type SkillLevel = "beginner" | "intermediate" | "advanced" | "expert";
export type JournalCategory = "reflection" | "idea" | "learning";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: TaskCategory;
  dueDate: string;
  status: TaskStatus;
  tags: string[];
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  startDate: string;
  completionDate: string;
  status: ReadingStatus;
  pagesRead: number;
  totalPages: number;
}

export interface Habit {
  id: string;
  name: string;
  frequency: HabitFrequency;
  completionLog: string[]; // array of date strings
  createdAt: string;
}

export interface Workout {
  id: string;
  type: string;
  muscleGroup: string;
  duration: number;
  sets: number;
  reps: number;
  weight: number;
  date: string;
}

export interface Hobby {
  id: string;
  name: string;
  frequency: string;
  skillLevel: SkillLevel;
  notes: string;
  timeSpent: number; // hours
}

export interface Skill {
  id: string;
  name: string;
  progress: number;
  resources: string;
  level: SkillLevel;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  category: JournalCategory;
  date: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  bio: string;
  interests: string[];
  hobbies: string[];
  currentStatus: string;
  favoriteNames: string[];
}
