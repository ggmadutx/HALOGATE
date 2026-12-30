export const BITCOIN_OPT_IN_LABEL = "Opt-In Interest / Beta (Queued)";

export function anchoringDisclosure(bitcoinOptIn = false) {
  return {
    active: {
      anchor_type: "RFC3161_TSA",
      status: "active",
      label: "RFC 3161 TSA (active)",
      description: "RFC 3161 is the live timestamp anchor for execution receipts.",
    },
    bitcoin: {
      anchor_type: "BITCOIN_OP_RETURN",
      status: "on-request",
      mode: "opt-in-interest-beta-queued",
      label: BITCOIN_OPT_IN_LABEL,
      optedIn: bitcoinOptIn,
      broadcast: false,
      txid: null,
      description:
        "Bitcoin OP_RETURN is opt-in interest only. The worker queues a Merkle payload and does not broadcast a mainnet transaction or emit a live TXID.",
    },
  };
}
