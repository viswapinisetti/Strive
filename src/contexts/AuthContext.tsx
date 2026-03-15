import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { apiFetch, getToken, setToken, removeToken } from "@/lib/api";
import { jwtDecode } from "jwt-decode";

interface AuthUser {
  id: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getUserFromToken(): AuthUser | null {
  const token = getToken();
  if (!token) return null;
  try {
    const decoded = jwtDecode<{ userId: string; exp: number }>(token);
    if (decoded.exp * 1000 < Date.now()) {
      removeToken();
      return null;
    }
    // Fetch email separately if needed; for now store minimal info
    return { id: decoded.userId, email: "" };
  } catch {
    removeToken();
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount: restore session from token + fetch email from /api/auth/me
  useEffect(() => {
    const tokenUser = getUserFromToken();
    if (!tokenUser) {
      setLoading(false);
      return;
    }
    // Fetch actual user details
    apiFetch<{ user: AuthUser }>("/api/auth/me")
      .then(({ user: u }) => setUser(u))
      .catch(() => { removeToken(); })
      .finally(() => setLoading(false));
  }, []);

  // Handle OAuth redirect: check URL for ?token=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get("token");
    if (oauthToken) {
      setToken(oauthToken);
      // Clean URL
      window.history.replaceState({}, "", window.location.pathname);
      apiFetch<{ user: AuthUser }>("/api/auth/me")
        .then(({ user: u }) => setUser(u))
        .catch(() => removeToken())
        .finally(() => setLoading(false));
    }
  }, []);

  const signUp = async (email: string, password: string): Promise<{ error: Error | null }> => {
    try {
      const { token, user: u } = await apiFetch<{ token: string; user: AuthUser }>("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setToken(token);
      setUser(u);
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signIn = async (email: string, password: string): Promise<{ error: Error | null }> => {
    try {
      const { token, user: u } = await apiFetch<{ token: string; user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setToken(token);
      setUser(u);
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signOut = () => {
    removeToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
