import { Router, type Request, type Response } from "express";
import { authenticateSidecar } from "../lib/sidecarAuth";
import { handleMcpRpc } from "../lib/mcpGateway";
import { McpIdempotencyError, readIdempotencyKey, withMcpIdempotency } from "../lib/mcpIdempotency";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  const auth = await authenticateSidecar(req, res);
  if (!auth) return;
  try {
    const key = readIdempotencyKey(req.headers["idempotency-key"]);
    const result = await withMcpIdempotency(auth.orgProfileId, key, req.body ?? {}, () =>
      handleMcpRpc({
        apiKey: String(req.headers["x-api-key"] || ""),
        orgProfileId: auth.orgProfileId,
        publicKeyPem: auth.publicKeyPem,
        privateKeyPem: auth.privateKeyPem,
        request: req.body ?? {},
      }),
    );
    return res.json(result);
  } catch (err) {
    if (err instanceof McpIdempotencyError) {
      return res.status(err.status).json({ error: err.message, code: err.code });
    }
    throw err;
  }
});

router.get("/", (_req: Request, res: Response) => {
  return res.json({
    name: "halogate-mcp-sidecar",
    transport: "http",
    methods: ["initialize", "tools/list", "tools/call"],
    auth: "x-api-key",
  });
});

export default router;
