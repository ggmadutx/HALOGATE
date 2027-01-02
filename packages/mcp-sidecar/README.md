# @halogate/mcp-sidecar

Stdio MCP sidecar for Halogate. It forwards JSON-RPC to `https://halogate.io/mcp`, sends an `Idempotency-Key` derived from the request, and receipts every `tools/call`.

## Run without cloning the repo

```bash
HALOGATE_API_KEY=hg_live_replace_me npx -y @halogate/mcp-sidecar
```

If you cannot reach the npm registry:

```bash
HALOGATE_API_KEY=hg_live_replace_me npx -y https://halogate.io/sdk/halogate-mcp-sidecar-1.0.2.tgz
```

Cursor or Claude Desktop:

```json
{
  "mcpServers": {
    "halogate": {
      "command": "npx",
      "args": ["-y", "@halogate/mcp-sidecar"],
      "env": {
        "HALOGATE_API_KEY": "hg_live_replace_me",
        "HALOGATE_MCP_URL": "https://halogate.io/mcp"
      }
    }
  }
}
```

`HALOGATE_MCP_URL` defaults to `https://halogate.io/mcp`. Set it only when you are pointing at a local server.
