/**
 * useAnchorWebSocket
 *
 * Connects to the Bitcoin anchor confirmation WebSocket server at /ws/anchors.
 * When a BITCOIN_ANCHOR_CONFIRMED event arrives it:
 *   1. Shows a toast with block height + tx ID
 *   2. Invalidates anchor-related query keys so tables refresh automatically
 *
 * Reconnects automatically after 5 s on unexpected close.
 */

import { useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "./use-toast";

interface AnchorConfirmedPayload {
  anchorId: string;
  txId: string;
  blockHeight: number;
  confirmations: number;
  merkleRoot: string;
  orgId?: string;
}

type WsMessage =
  | { type: "BITCOIN_ANCHOR_CONFIRMED"; data: AnchorConfirmedPayload }
  | { type: "pong" }
  | { type: "error"; message: string };

export function useAnchorWebSocket(orgId?: string | null) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const connect = useCallback(() => {
    if (!orgId) return;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${protocol}//${window.location.host}/ws/anchors?orgId=${encodeURIComponent(orgId)}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const msg: WsMessage = JSON.parse(event.data as string);
        if (msg.type === "BITCOIN_ANCHOR_CONFIRMED") {
          const { blockHeight, confirmations, txId } = msg.data;
          toast({
            title: "Bitcoin Anchor Confirmed",
            description: `Block #${blockHeight} · ${confirmations} confirmation${confirmations !== 1 ? "s" : ""} · tx ${txId.slice(0, 14)}…`,
          });
          queryClient.invalidateQueries({ queryKey: ["/api/verification/anchor-status"] });
          queryClient.invalidateQueries({ queryKey: ["/api/verification/anchors"] });
          queryClient.invalidateQueries({ queryKey: ["/api/bitcoin-anchoring/anchors"] });
        }
      } catch {
        // ignore malformed frames
      }
    };

    ws.onclose = () => {
      reconnectRef.current = setTimeout(connect, 5000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [orgId, queryClient, toast]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
      wsRef.current?.close();
    };
  }, [connect]);
}
