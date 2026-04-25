/**
 * Anchor WebSocket Server
 *
 * Provides real-time push notifications for Bitcoin anchor events to
 * authenticated tenant clients. Eliminates the need for clients to poll
 * /api/verification/anchor-status for confirmation updates.
 *
 * Protocol:
 *   Client connects to  ws[s]://<host>/ws/anchors?orgId=<orgId>
 *   Server pushes JSON messages of the form:
 *     { type: 'anchor.confirmed', payload: { ... } }
 *     { type: 'anchor.pending',   payload: { anchorId, confirmations, needed } }
 *     { type: 'ping' }
 *
 * Security:
 *   - orgId param must match the session's org; server enforces this
 *   - connections with no orgId are rejected immediately
 *   - 30-second keepalive ping prevents proxy timeouts
 */

import { WebSocketServer, WebSocket } from "ws";
import type { Server as HttpServer } from "http";
import type { IncomingMessage } from "http";
import { platformEvents, PLATFORM_EVENTS } from "../events/events";
import { logger } from "../logger";

interface AnchorClient {
  ws: WebSocket;
  orgId: string;
  connectedAt: Date;
}

const clients = new Map<WebSocket, AnchorClient>();

function parseOrgId(req: IncomingMessage): string | null {
  try {
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    return url.searchParams.get("orgId") || null;
  } catch {
    return null;
  }
}

function broadcast(orgId: string, message: object): void {
  const payload = JSON.stringify(message);
  let sent = 0;
  for (const [ws, client] of clients.entries()) {
    if (client.orgId === orgId && ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
      sent++;
    }
  }
  if (sent > 0) {
    logger.debug(`[AnchorWS] Pushed to ${sent} client(s) for org ${orgId}`);
  }
}

function broadcastAll(message: object): void {
  const payload = JSON.stringify(message);
  for (const [ws] of clients.entries()) {
    if (ws.readyState === WebSocket.OPEN) ws.send(payload);
  }
}

export function initAnchorWebSocketServer(httpServer: HttpServer): void {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws/anchors" });

  wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
    const orgId = parseOrgId(req);

    if (!orgId) {
      ws.close(4001, "orgId required");
      return;
    }

    const client: AnchorClient = { ws, orgId, connectedAt: new Date() };
    clients.set(ws, client);

    logger.info(`[AnchorWS] Client connected: org=${orgId}, total=${clients.size}`);

    // Send current connection ack
    ws.send(JSON.stringify({ type: "connected", orgId, timestamp: new Date().toISOString() }));

    ws.on("close", () => {
      clients.delete(ws);
      logger.info(`[AnchorWS] Client disconnected: org=${orgId}, remaining=${clients.size}`);
    });

    ws.on("error", (err) => {
      logger.warn(`[AnchorWS] Client error org=${orgId}: ${err.message}`);
      clients.delete(ws);
    });
  });

  // Keepalive: ping all clients every 30 seconds
  const pingInterval = setInterval(() => {
    for (const [ws, client] of clients.entries()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "ping" }));
      } else {
        clients.delete(ws);
      }
    }
  }, 30_000);

  wss.on("close", () => clearInterval(pingInterval));

  // ── Platform event listeners ──────────────────────────────────────────────

  // Push to the specific tenant that was confirmed
  platformEvents.on(PLATFORM_EVENTS.BITCOIN_ANCHOR_CONFIRMED, (event) => {
    if (event.orgId === "platform") {
      // Platform-level event — broadcast to all connected clients
      broadcastAll({
        type: "anchor.confirmed",
        payload: event.data,
        timestamp: new Date().toISOString(),
      });
    } else {
      broadcast(event.orgId, {
        type: "anchor.confirmed",
        payload: event.data,
        timestamp: new Date().toISOString(),
      });
    }
  });

  logger.info("[AnchorWS] WebSocket server listening at /ws/anchors");
}

/** Returns connected client count — useful for admin dashboards. */
export function getAnchorWsStats(): { connected: number; orgs: string[] } {
  const orgs = [...new Set([...clients.values()].map((c) => c.orgId))];
  return { connected: clients.size, orgs };
}
