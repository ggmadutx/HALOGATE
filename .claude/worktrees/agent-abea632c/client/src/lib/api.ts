// Re-export apiRequest from queryClient for backwards compatibility.
// Some pages import from @/lib/api — this shim keeps them working.
export { apiRequest } from "./queryClient";
