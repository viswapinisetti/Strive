const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function getToken(): string | null {
  return localStorage.getItem('strive_token');
}

export function setToken(token: string): void {
  localStorage.setItem('strive_token', token);
}

export function removeToken(): void {
  localStorage.removeItem('strive_token');
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errorMsg = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      errorMsg = body.error || errorMsg;
    } catch {
      // no json body
    }
    throw new Error(errorMsg);
  }

  // Handle empty responses (e.g. DELETE returning {} )
  const text = await res.text();
  return text ? JSON.parse(text) : ({} as T);
}

/** Upload a file using multipart/form-data */
export async function apiUpload<T = unknown>(
  path: string,
  formData: FormData
): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      // Do NOT set Content-Type here — browser sets it with boundary
    },
    body: formData,
  });

  if (!res.ok) {
    let errorMsg = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      errorMsg = body.error || errorMsg;
    } catch {}
    throw new Error(errorMsg);
  }
  return res.json();
}
