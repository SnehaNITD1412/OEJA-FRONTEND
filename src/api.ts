/* eslint-disable @typescript-eslint/no-explicit-any */
// Support both VITE_API_BASE and VITE_API_URL for backwards compatibility.
export const API_BASE: string = (
  (import.meta.env.VITE_API_BASE as string) || (import.meta.env.VITE_API_URL as string) || '/api'
) as string;

// Generic fetch helper
export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const headers = new Headers(options.headers);

  // Don't overwrite Content-Type when uploading FormData or when header already set
  const body = (options as any).body;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const isURLSearchParams = typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams;
  if (!headers.has('Content-Type') && !isFormData && !isURLSearchParams) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) headers.set('Authorization', `Bearer ${token}`);

  // Normalize base and avoid duplicating "/api" when callers pass a path starting with the base
  const base = (API_BASE || '').replace(/\/$/, '');
  let url: string;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    url = path;
  } else if (base && path.startsWith(base)) {
    url = path; // caller already included base
  } else {
    url = `${base}${path.startsWith('/') ? path : '/' + path}`;
  }

  const res = await fetch(url, { ...options, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || (json && json.success === false)) {
    throw new Error((json && json.error) || `HTTP ${res.status}`);
  }
  return json;
}


// --- YEH NAYA CODE ADD KIYA GAYA HAI ---

// Ek 'api' object banayein jismein project-specific functions honge
const api = {
  /**
   * Saare conversations ki list fetch karta hai
   */
  fetchConversations: () => {
    // Aapke logs ke hisaab se route '/chats' hai, agar '/conversations' hai to change kar lein
    return apiFetch('/chats'); 
  },

  /**
   * Ek specific patient ke saare messages fetch karta hai
   */
  fetchMessagesForPatient: (patientId: string) => {
    return apiFetch(`/chats/${patientId}`);
  },

  /**
   * Naya message bhejta hai
   */
  sendMessage: (data: { patientId: string; text: string }) => {
    return apiFetch('/chats', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Aap yahan apne baaki saare API functions add kar sakte hain...
};

// Ab 'api' object ko NAMED EXPORT karein
export { api };