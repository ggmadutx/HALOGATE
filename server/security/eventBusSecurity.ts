import crypto from "crypto";
import type { Request, Response, NextFunction, RequestHandler } from "express";
import { logger } from "../logger";
import { hashIp } from "../utils/logSanitizer";

function resolveHmacSecret(): string {
  const fromEnv = process.env.EVENT_BUS_SECRET;
  if (fromEnv && fromEnv.length >= 32) {
    return fromEnv;
  }
  if (process.env.NODE_ENV === 'production') {
    // SECURITY: never silently fall back to a volatile in-memory secret in production.
    // Volatile secret causes signed events to fail verification across processes/restarts
    // and silently breaks tenant-isolated event integrity guarantees.
    throw new Error(
      '[SECURITY] EVENT_BUS_SECRET is required in production (>=32 chars). ' +
      'Refusing to start with a volatile HMAC secret.'
    );
  }
  const fallback = crypto.randomBytes(32).toString('hex');
  logger.error(
    '[SECURITY] EVENT_BUS_SECRET not set — generated VOLATILE secret for development. ' +
    'Webhook verification will break across restarts. Set EVENT_BUS_SECRET to a stable >=32-char value.'
  );
  return fallback;
}

const HMAC_SECRET = resolveHmacSecret();
const SIGNATURE_VALIDITY_WINDOW_MS = 5 * 60 * 1000;
const MAX_NONCE_AGE_MS = 10 * 60 * 1000;

const usedNonces = new Map<string, number>();

setInterval(() => {
  const now = Date.now();
  for (const [nonce, timestamp] of Array.from(usedNonces.entries())) {
    if (now - timestamp > MAX_NONCE_AGE_MS) {
      usedNonces.delete(nonce);
    }
  }
}, 60000);

export interface SignedPayload {
  payload: any;
  signature: string;
  timestamp: number;
  nonce: string;
}

export function generateEventSignature(payload: any, timestamp: number, nonce: string): string {
  const data = JSON.stringify({ payload, timestamp, nonce });
  return crypto
    .createHmac('sha256', HMAC_SECRET)
    .update(data)
    .digest('hex');
}

export function signEvent(payload: any): SignedPayload {
  const timestamp = Date.now();
  const nonce = crypto.randomBytes(16).toString('hex');
  const signature = generateEventSignature(payload, timestamp, nonce);
  
  return {
    payload,
    signature,
    timestamp,
    nonce
  };
}

export function verifyEventSignature(signedPayload: SignedPayload): {
  valid: boolean;
  error?: string;
} {
  try {
    const { payload, signature, timestamp, nonce } = signedPayload;
    
    if (!payload || !signature || !timestamp || !nonce) {
      return { valid: false, error: "Missing required signature fields" };
    }
    
    if (typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) {
      return { valid: false, error: "Invalid signature format" };
    }
    
    const now = Date.now();
    if (typeof timestamp !== 'number' || Math.abs(now - timestamp) > SIGNATURE_VALIDITY_WINDOW_MS) {
      return { valid: false, error: "Signature expired or timestamp invalid" };
    }
    
    if (usedNonces.has(nonce)) {
      return { valid: false, error: "Nonce already used (replay attack detected)" };
    }
    
    const expectedSignature = generateEventSignature(payload, timestamp, nonce);
    
    const signatureBuffer = Buffer.from(signature, 'hex');
    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    
    if (signatureBuffer.length !== expectedBuffer.length) {
      return { valid: false, error: "Invalid signature" };
    }
    
    const isValid = crypto.timingSafeEqual(signatureBuffer, expectedBuffer);
    
    if (!isValid) {
      return { valid: false, error: "Invalid signature" };
    }
    
    usedNonces.set(nonce, timestamp);
    
    return { valid: true };
  } catch (error) {
    logger.warn("[EventSecurity] Signature verification error:", error);
    return { valid: false, error: "Signature verification failed" };
  }
}

export function requireSignedEvent(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const signedPayload = req.body as SignedPayload;
    
    const result = verifyEventSignature(signedPayload);
    if (!result.valid) {
      logger.warn("[EventSecurity] Signature verification failed:", {
        error: result.error,
        ipHash: hashIp(req.ip),
        path: req.path
      });
      return res.status(401).json({ error: result.error });
    }
    
    req.body = signedPayload.payload;
    next();
  };
}

export function generateWebhookSignature(payload: any, secret: string): string {
  const data = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('hex');
}

export function verifyWebhookSignature(
  payload: any,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = generateWebhookSignature(payload, secret);
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  } catch {
    return false;
  }
}

export function createWebhookSignatureMiddleware(getSecret: (orgId: string) => Promise<string | null>): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    const signature = req.headers['x-webhook-signature'] as string;
    const timestamp = req.headers['x-webhook-timestamp'] as string;
    const orgId = req.params.orgId;
    
    if (!signature) {
      return res.status(401).json({ error: "Missing webhook signature" });
    }
    
    if (timestamp) {
      const timestampMs = parseInt(timestamp, 10);
      if (isNaN(timestampMs) || Math.abs(Date.now() - timestampMs) > SIGNATURE_VALIDITY_WINDOW_MS) {
        return res.status(401).json({ error: "Webhook timestamp expired" });
      }
    }
    
    const secret = await getSecret(orgId);
    if (!secret) {
      return res.status(401).json({ error: "Unknown organization" });
    }
    
    const dataToSign = timestamp 
      ? `${timestamp}.${JSON.stringify(req.body)}`
      : JSON.stringify(req.body);
    
    if (!verifyWebhookSignature(dataToSign, signature, secret)) {
      logger.warn("[WebhookSecurity] Invalid signature:", {
        orgId,
        ipHash: hashIp(req.ip)
      });
      return res.status(401).json({ error: "Invalid webhook signature" });
    }
    
    next();
  };
}

const sseClients = new Map<string, Set<Response>>();

export function authenticateSSEConnection(userId: string, orgProfileId: string | null): string {
  const token = crypto.randomBytes(32).toString('hex');
  const key = `${userId}:${orgProfileId || 'none'}`;
  
  sseTokens.set(token, {
    userId,
    orgProfileId,
    createdAt: Date.now()
  });
  
  setTimeout(() => {
    sseTokens.delete(token);
  }, 60000);
  
  return token;
}

const sseTokens = new Map<string, {
  userId: string;
  orgProfileId: string | null;
  createdAt: number;
}>();

export function validateSSEToken(token: string): {
  valid: boolean;
  userId?: string;
  orgProfileId?: string | null;
} {
  const data = sseTokens.get(token);
  if (!data) {
    return { valid: false };
  }
  
  if (Date.now() - data.createdAt > 60000) {
    sseTokens.delete(token);
    return { valid: false };
  }
  
  sseTokens.delete(token);
  return { 
    valid: true, 
    userId: data.userId,
    orgProfileId: data.orgProfileId
  };
}

export function createSecureSSEEndpoint(): {
  middleware: RequestHandler;
  broadcast: (event: string, data: any, filter?: { userId?: string; orgProfileId?: string }) => void;
} {
  const clients = new Map<string, {
    response: Response;
    userId: string;
    orgProfileId: string | null;
  }>();
  
  const middleware: RequestHandler = (req, res) => {
    const token = req.query.token as string;
    
    if (!token) {
      return res.status(401).json({ error: "SSE token required" });
    }
    
    const validation = validateSSEToken(token);
    if (!validation.valid) {
      return res.status(401).json({ error: "Invalid or expired SSE token" });
    }
    
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    
    const clientId = crypto.randomBytes(16).toString('hex');
    clients.set(clientId, {
      response: res,
      userId: validation.userId!,
      orgProfileId: validation.orgProfileId || null
    });
    
    res.write(`data: ${JSON.stringify({ type: 'connected', clientId })}\n\n`);
    
    const heartbeat = setInterval(() => {
      res.write(': heartbeat\n\n');
    }, 30000);
    
    req.on('close', () => {
      clearInterval(heartbeat);
      clients.delete(clientId);
    });
  };
  
  const broadcast = (event: string, data: any, filter?: { userId?: string; orgProfileId?: string }) => {
    for (const [clientId, client] of Array.from(clients.entries())) {
      if (filter) {
        if (filter.userId && client.userId !== filter.userId) continue;
        if (filter.orgProfileId && client.orgProfileId !== filter.orgProfileId) continue;
      }
      
      try {
        client.response.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      } catch (error) {
        clients.delete(clientId);
      }
    }
  };
  
  return { middleware, broadcast };
}

export function createIdempotencyKey(method: string, path: string, body: any): string {
  const data = `${method}:${path}:${JSON.stringify(body)}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

const processedOperations = new Map<string, {
  response: any;
  timestamp: number;
}>();

export function withIdempotency(ttlMs: number = 3600000): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const idempotencyKey = req.headers['idempotency-key'] as string;
    
    if (!idempotencyKey) {
      return next();
    }
    
    const cached = processedOperations.get(idempotencyKey);
    if (cached && Date.now() - cached.timestamp < ttlMs) {
      res.setHeader('X-Idempotency-Replayed', 'true');
      return res.json(cached.response);
    }
    
    const originalJson = res.json.bind(res);
    res.json = (body: any) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        processedOperations.set(idempotencyKey, {
          response: body,
          timestamp: Date.now()
        });
      }
      return originalJson(body);
    };
    
    next();
  };
}

setInterval(() => {
  const now = Date.now();
  for (const [key, data] of Array.from(processedOperations.entries())) {
    if (now - data.timestamp > 3600000) {
      processedOperations.delete(key);
    }
  }
}, 300000);

export const eventSecurityAuditLog: Array<{
  timestamp: Date;
  type: string;
  success: boolean;
  details: any;
}> = [];

export function logSecurityEvent(type: string, success: boolean, details: any): void {
  eventSecurityAuditLog.push({
    timestamp: new Date(),
    type,
    success,
    details
  });
  
  if (eventSecurityAuditLog.length > 10000) {
    eventSecurityAuditLog.splice(0, 5000);
  }
  
  if (!success) {
    logger.warn(`[EventSecurity] ${type}:`, details);
  }
}
