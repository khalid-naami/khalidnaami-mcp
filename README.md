# khalidnaami-mcp

Official **Code-Mode Model Context Protocol (MCP)** server for **[khalidnaami.com](https://khalidnaami.com)** — built by [Khalid Naami](https://khalidnaami.com) ([LinkedIn](https://www.linkedin.com/in/khalid-naami/)), Founder & CEO of [KRONVEX](https://kronvex.org) ([LinkedIn](https://www.linkedin.com/company/kronvex-org/)).

[![Live Endpoint](https://img.shields.io/badge/Live%20MCP-mcp.khalidnaami.com%2Fmcp-0ea5e9?style=for-the-badge)](https://mcp.khalidnaami.com/mcp)
[![Token Footprint](https://img.shields.io/badge/Code%20Mode-~433%20tokens-10b981?style=for-the-badge)](https://khalidnaami.com/mcp/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20Deps-111827?style=for-the-badge)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-6366f1?style=for-the-badge)](./LICENSE)

[![MCP Badge](https://lobehub.com/badge/mcp/khalid-naami-khalidnaami-mcp)](https://lobehub.com/mcp/khalid-naami-khalidnaami-mcp)

---

## Why Code Mode?

Instead of loading dozens of verbose JSON schemas into every LLM turn, `khalidnaami-mcp` exposes **2 compact read-only tools (~433 tokens total)** with field projection and on-demand single-article Markdown loading:

| Mode | Transport | Tools | Context Footprint |
| :--- | :--- | :--- | :---: |
| **Code Mode (Default)** | Streamable HTTP & `stdio` | `khalidnaami_search` + `khalidnaami_query` (or `khalidnaami_execute`) | **~433 tokens** |
| **Classic Mode (`--mode classic`)** | Local `stdio` | 6 read-only `khalidnaami_*` tools | ~1,400 tokens |

---

## Quick Connect

### Option 1 — Remote Streamable HTTP (Zero Install, Recommended)

Endpoint: **`https://mcp.khalidnaami.com/mcp`** (public, strictly read-only, Dual-Era `2025-03-26` + `2026-07-28 server/discover`).

**Antigravity (`~/.gemini/config/mcp_config.json`)**
```json
{
  "mcpServers": {
    "khalidnaami": {
      "url": "https://mcp.khalidnaami.com/mcp"
    }
  }
}
```

**Claude Desktop · Cursor · Windsurf · Cline**
```json
{
  "mcpServers": {
    "khalidnaami": {
      "type": "http",
      "url": "https://mcp.khalidnaami.com/mcp"
    }
  }
}
```

**Claude Code**
```bash
claude mcp add --transport http khalidnaami https://mcp.khalidnaami.com/mcp
```

### Option 2 — Local Stdio (Zero Dependencies, Node.js >= 18)

```bash
node bin/khalidnaami-mcp.mjs
# or Classic Mode:
node bin/khalidnaami-mcp.mjs --mode classic
```

---

## 4-Layer Security Architecture

1. **Isolated `node:vm` Sandbox:** `khalidnaami_execute` runs inside `Object.create(null)` with zero access to `process`, `require`, `fetch`, or env secrets.
2. **Per-Call UUID Data Boundaries:** Every payload is wrapped inside `<untrusted-data-{UUID}>...</untrusted-data-{UUID}>` to neutralize prompt injection.
3. **Strict Read-Only Annotations:** Every tool sets `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`.
4. **FilteredStdio & SSRF Guard:** Pure JSON-RPC stdout framing + strict allowlist restricted to `https://khalidnaami.com/mcp/data/*`.

---

## Development & Tests

```bash
npm test
```

- **Web Playground:** [https://khalidnaami.com/mcp/](https://khalidnaami.com/mcp/)
- **LobeHub Marketplace:** [https://lobehub.com/mcp/khalid-naami-khalidnaami-mcp](https://lobehub.com/mcp/khalid-naami-khalidnaami-mcp)
- **Discovery Manifest:** [https://khalidnaami.com/.well-known/mcp.json](https://khalidnaami.com/.well-known/mcp.json)
- **Agent Skill:** [SKILL.md](./SKILL.md)
- **Official Terminal CLI:** [khalidnaami-cli](https://github.com/khalid-naami/khalidnaami-cli)
