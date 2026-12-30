import { Router, type Request, type Response } from "express";
import { authenticateSidecar } from "../lib/sidecarAuth";
import { handleMcpRpc } from "../lib/mcpGateway";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  const auth = await authenticateSidecar(req, res);
  if (!auth) return;
  const result = await handleMcpRpc({
    apiKey: String(req.headers["x-api-key"] || ""),
    orgProfileId: auth.orgProfileId,
    publicKeyPem: auth.publicKeyPem,
    privateKeyPem: auth.privateKeyPem,
    request: req.body ?? {},
  });
  return res.json(result);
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
