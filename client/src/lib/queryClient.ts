import { QueryClient, QueryFunction, MutationCache } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

let csrfToken: string | null = null;
let csrfFetchPromise: Promise<string | null> | null = null;

// Deduplication mechanism for 401 redirects
let is401RedirectPending = false;
let redirectTimeout: ReturnType<typeof setTimeout> | null = null;

function handle401Redirect() {
  if (is401RedirectPending) return;
  
  is401RedirectPending = true;
  clearCsrfToken();
  
  const currentPath = window.location.pathname;
  const isOnPublicPage = currentPath === "/" || currentPath === "/login" || currentPath.startsWith("/public");
  
  if (!isOnPublicPage) {
    sessionStorage.setItem("halogate_return_to", currentPath + window.location.search + window.location.hash);
    toast({
      title: "Session Expired",
      description: "Your session has expired. Please log in again.",
      variant: "destructive",
    });
  }
  
  if (redirectTimeout) {
    clearTimeout(redirectTimeout);
  }
  
  redirectTimeout = setTimeout(() => {
    if (!isOnPublicPage) {
      window.location.href = "/";
    }
    is401RedirectPending = false;
    redirectTimeout = null;
  }, 500);
}

export async function getCsrfToken(): Promise<string | null> {
  if (csrfToken) return csrfToken;
  
  if (csrfFetchPromise) return csrfFetchPromise;
  
  csrfFetchPromise = (async () => {
    try {
      const res = await fetch("/api/csrf-token", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        csrfToken = data.csrfToken;
        return csrfToken;
      }
      if (res.status === 401) {
        return null;
      }
    } catch {
      console.warn("Failed to fetch CSRF token");
    } finally {
      csrfFetchPromise = null;
    }
    return null;
  })();
  
  return csrfFetchPromise;
}

export function clearCsrfToken(): void {
  csrfToken = null;
}

export async function fetchWithCsrf(url: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method || "GET").toUpperCase();
  const headers = new Headers(init.headers);
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const token = await getCsrfToken();
    if (token) {
      headers.set("x-csrf-token", token);
    }
  }
  const credentials = init.credentials || "include";
  return fetch(url, { ...init, headers, credentials });
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method.toUpperCase());

  const buildRequest = async (): Promise<Response> => {
    const headers: Record<string, string> = {};
    if (data) {
      headers["Content-Type"] = "application/json";
    }
    if (isMutation) {
      const token = await getCsrfToken();
      if (token) {
        headers["x-csrf-token"] = token;
      }
    }
    return fetch(url, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
      credentials: "include",
    });
  };

  let res = await buildRequest();

  // Retry once on CSRF rejection — the cached token may be stale or was
  // missing on the first call (race with session bootstrap).
  if (isMutation && res.status === 403) {
    let body = "";
    try { body = await res.clone().text(); } catch { /* ignore */ }
    if (/CSRF/i.test(body)) {
      clearCsrfToken();
      res = await buildRequest();
    }
  }

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

function handleQueryError(error: Error) {
  if (error.message.startsWith("401:")) {
    handle401Redirect();
    return;
  }
  
  if (is401RedirectPending) return;
  
  if (error.message.startsWith("429:")) return;
  
  toast({
    title: "Error",
    description: error.message || "An error occurred. Please try again.",
    variant: "destructive",
  });
}

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.options.onError) return;
      
      const errorMessage = error instanceof Error ? error.message : "";
      if (errorMessage.startsWith("401:")) {
        handle401Redirect();
        return;
      }
      
      if (is401RedirectPending) return;
      if (errorMessage.startsWith("429:")) return;
      
      toast({
        title: "Operation Failed",
        description: errorMessage || "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    },
  }),
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
      onError: (error) => {
        if (error instanceof Error) {
          handleQueryError(error);
        }
      },
    },
    mutations: {
      retry: false,
    },
  },
});
