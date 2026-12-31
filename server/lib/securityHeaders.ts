export const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

export const DEVELOPMENT_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self' ws: wss:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const PUBLIC_HOSTS = new Set(["halogate.io", "www.halogate.io"]);

export interface SecurityHeaderOptions {
  https?: boolean;
  development?: boolean;
}

export function visitorScheme(request: Request): "http" | "https" {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwarded === "http" || forwarded === "https") return forwarded;
  const visitor = request.headers.get("cf-visitor") || "";
  if (/"scheme"\s*:\s*"https"/i.test(visitor)) return "https";
  if (/"scheme"\s*:\s*"http"/i.test(visitor)) return "http";
  return new URL(request.url).protocol === "https:" ? "https" : "http";
}

export function publicHttpsRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (!PUBLIC_HOSTS.has(url.hostname)) return null;
  if (!request.headers.get("cf-ray")) return null;
  if (url.pathname.startsWith("/.well-known/")) return null;
  if (visitorScheme(request) !== "http") return null;
  url.protocol = "https:";
  return Response.redirect(url.toString(), 301);
}

export function securityHeaderRecord(options: SecurityHeaderOptions = {}): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Security-Policy": options.development ? DEVELOPMENT_CSP : PRODUCTION_CSP,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy":
      "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-Permitted-Cross-Domain-Policies": "none",
    "X-XSS-Protection": "0",
  };
  if (options.https && !options.development) {
    headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload";
  }
  return headers;
}

export function applySecurityHeaders(headers: Headers, options: SecurityHeaderOptions = {}): void {
  for (const [name, value] of Object.entries(securityHeaderRecord(options))) {
    headers.set(name, value);
  }
  if (!options.https || options.development) {
    headers.delete("Strict-Transport-Security");
  }
  headers.delete("X-Powered-By");
}

export function withSecurityHeaders(response: Response, request: Request): Response {
  const headers = new Headers(response.headers);
  applySecurityHeaders(headers, {
    https: visitorScheme(request) === "https",
    development: process.env.NODE_ENV !== "production",
  });
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
