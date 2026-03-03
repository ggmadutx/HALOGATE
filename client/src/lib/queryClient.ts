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
  sessionStorage.setItem("halogate_return_to", window.location.pathname + window.location.search + window.location.hash);
  toast({
    title: "Session Expired",
    description: "Your session has expired. Please log in again.",
    variant: "destructive",
  });
  
  // Clear any pending timeout and set a new one to batch multiple 401s
  if (redirectTimeout) {
    clearTimeout(redirectTimeout);
  }
  
  redirectTimeout = setTimeout(() => {
    window.location.href = "/";
    is401RedirectPending = false;
    redirectTimeout = null;
  }, 500); // 500ms delay to batch multiple concurrent 401s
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

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const headers: Record<string, string> = {};
  
  if (data) {
    headers["Content-Type"] = "application/json";
  }
  
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method.toUpperCase())) {
    const token = await getCsrfToken();
    if (token) {
      headers["x-csrf-token"] = token;
    }
  }
  
  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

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
  // Check if the error is from a 401 response
  if (error.message.startsWith("401:")) {
    handle401Redirect();
    return;
  }
  
  // Don't show generic error toast for 401s since handle401Redirect shows specific message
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
      
      // Check if the error is from a 401 response
      const errorMessage = error instanceof Error ? error.message : "";
      if (errorMessage.startsWith("401:")) {
        handle401Redirect();
        return;
      }
      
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
