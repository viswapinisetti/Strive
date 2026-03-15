import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

type TableName =
  | "tasks"
  | "books"
  | "habits"
  | "workouts"
  | "hobbies"
  | "skills"
  | "journal_entries";

export function useApiData<T extends Record<string, any>>(
  table: TableName,
  _orderBy?: string // kept for API compatibility; ordering is done server-side
) {
  const { user } = useAuth();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) { setData([]); setLoading(false); return; }
    try {
      const rows = await apiFetch<T[]>(`/api/${table}`);
      setData(rows ?? []);
    } catch (err: any) {
      toast.error(`Failed to load ${table}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [user, table]);

  useEffect(() => { fetch(); }, [fetch]);

  const insert = async (record: Omit<T, "id" | "user_id" | "created_at" | "updated_at">) => {
    if (!user) return null;
    try {
      const row = await apiFetch<T>(`/api/${table}`, {
        method: "POST",
        body: JSON.stringify(record),
      });
      setData((prev) => [row, ...prev]);
      return row;
    } catch (err: any) {
      toast.error(`Failed to add: ${err.message}`);
      return null;
    }
  };

  const update = async (id: string, updates: Partial<T>) => {
    try {
      const row = await apiFetch<T>(`/api/${table}/${id}`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });
      setData((prev) => prev.map((r) => ((r as any).id === id ? row : r)));
      return true;
    } catch (err: any) {
      toast.error(`Failed to update: ${err.message}`);
      return false;
    }
  };

  const remove = async (id: string) => {
    try {
      await apiFetch(`/api/${table}/${id}`, { method: "DELETE" });
      setData((prev) => prev.filter((r) => (r as any).id !== id));
      return true;
    } catch (err: any) {
      toast.error(`Failed to delete: ${err.message}`);
      return false;
    }
  };

  return { data, loading, fetch, insert, update, remove };
}

// Re-export as useSupabaseData for zero-change compatibility across all pages
export { useApiData as useSupabaseData };
