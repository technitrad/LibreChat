# Upgrade: technitrad fork onto LibreChat v0.8.9

Branch `upgrade/v0.8.9` starts at upstream tag `v0.8.9` (`d4e85d2205`, 2026-11-17, `LibreChat-AI/LibreChat`) and re-applies the fork in three commits. The old fork base is `59bd27b4` (2026-02-25): 4,343 upstream commits behind, 48 fork commits plus 2 merges.

| # | Commit | What it carries |
|---|---|---|
| 1 | `feat(mcp): relay MCP progress notifications to the tool row` | MCP progress, rebuilt on the v0.8.9 chat stack |
| 2 | `chore(config): carry NEOLO librechat.yaml onto config 1.3.19` | `librechat.yaml` (MCP server, cost caps, enforced agent specs, balance) and the `.dockerignore` exception |
| 3 | `chore(admin): carry activity-report CLI and NEOLO agent seed` | `config/activity-report.js`, `neolo-seed/`, `.gitignore` entries, `docx` devDependency |

## What upstream now covers (dropped from the fork)

- **SSE keepalive**: upstream `startSseKeepalive` (25 s default) replaces the fork's 25 s comment pings.
- **Anthropic 1-hour prompt cache**: upstream `promptCacheTtl`, defaulting to `1h` in `@librechat/agents`, replaces `cacheTtl.ts` and the `ANTHROPIC_PROMPT_CACHE_TTL` env var.
- **Source-build Dockerfile**: upstream's own `Dockerfile` builds from source on Node 24.22.3.
- **Custom progress-token plumbing** in `connection.ts` / `MCPManager.ts`: the MCP SDK's native `onprogress` does the same job (see the commit 1 notes).
- **`DEFAULT_TIMEOUT` raise**: `neolo-mcp` sets its own `timeout: 1800000`, and progress now resets the timer.

## Why MCP progress still needed a port

Upstream PR #11510 was never merged, and v0.8.9 never passes `onprogress`. So with pristine v0.8.9:

1. NEOLO's `notifications/progress` would hit the SDK's "unknown token" error path.
2. `resetTimeoutOnProgress: true` would never fire.
3. Users would see no progress.

Commit 1 follows upstream's own `on_sandbox_starting` pattern end to end:

- **Server**: `MCP.js` sets `options.onprogress`, throttled to 200 ms with completion always sent, and emits `on_mcp_progress` through `GenerationJobManager.emitChunk` (or `sendEvent` when there is no stream).
- **Reducer**: an `'mcp-progress'` effect sets `mcpProgressByToolCallId`.
- **Cleanup**: the atom clears on run-step completion and on stream reset.
- **UI**: `ToolCall` shows `<server message> (NN%)` while running.

## Per-commit inventory (48 non-merge commits, oldest first)

KEEP = carried as is. ADAPT = re-implemented for v0.8.9. FOLDED = a `librechat.yaml` edit whose final state is carried. DROP = covered by upstream or superseded.

| Commit | Date | Subject | Verdict | Evidence / where it went |
|---|---|---|---|---|
| `84029f06fa` | 2026-01-15 | Add MCP server configuration for xliff-mcp translation tools | **FOLDED** | First `mcpServers` block. in `librechat.yaml` (commit 2); only the final file state matters |
| `9efdf8b876` | 2026-01-15 | Add Dockerfile using pre-built image with MCP config | **DROP** | Pre-built-image Dockerfile, superseded by 7c235103dd, itself superseded by upstream (see 7c235103dd). |
| `c382ff7160` | 2026-01-15 | Fix: Allow librechat.yaml in Docker build context | **KEEP** | `.dockerignore` `!librechat.yaml` exception (commit 2). Still needed: upstream ignores `librechat*` and its Dockerfile does `COPY . .`. |
| `df2f47f140` | 2026-01-15 | Trigger redeploy for MCP reconnection | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `263168146e` | 2026-01-15 | Force redeploy | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `78b05ff999` | 2026-01-15 | fix: Use trailing slash in MCP SSE URL to avoid redirect | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `b584deb531` | 2026-01-15 | Redeploy to retry MCP connection | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `bccfd5dbec` | 2026-01-15 | Redeploy with sse_app fix | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `da060b64b9` | 2026-01-15 | fix: Remove trailing slash from SSE URL | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `6d138d53f1` | 2026-01-15 | fix: Add trailing slash to SSE URL for Mount redirect | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `dd933c30af` | 2026-01-15 | chore: trigger MCP reconnection | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `8a5fa739c5` | 2026-01-15 | chore: trigger reconnect after route fix | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `4012833516` | 2026-01-15 | chore: trigger reconnect after handler fix | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `72bf8d5270` | 2026-01-15 | chore: trigger reconnect after ASGI handler fix | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `0310ab6ca9` | 2026-01-15 | fix: Update SSE URL to /sse (no trailing slash) | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `e21415139a` | 2026-01-15 | trigger: Force rebuild to test xliff-mcp SSE connection | **DROP** | Redeploy trigger / SSE URL flip-flop (1-line `librechat.yaml` edit); superseded by the final file state. |
| `59b21cee90` | 2026-01-16 | feat(mcp): Replace xliff-mcp with neolo-tms-mcp | **FOLDED** | xliff-mcp to neolo-tms-mcp swap. in `librechat.yaml` (commit 2); only the final file state matters |
| `b98fb257f4` | 2026-01-19 | feat: Update MCP config to use neolo-tms with env variables | **FOLDED** | Server env vars. in `librechat.yaml` (commit 2); only the final file state matters |
| `b867f21821` | 2026-01-19 | chore: Rename MCP server from neolo-tms to neolo-mcp | **FOLDED** | Server rename to `neolo-mcp`. in `librechat.yaml` (commit 2); only the final file state matters |
| `5a1b59e3aa` | 2026-01-22 | feat: increase MCP timeout to 2 minutes for long-running operations | **FOLDED** | MCP timeout raise; final value `timeout: 1800000`. in `librechat.yaml` (commit 2); only the final file state matters |
| `c2a6682dc4` | 2026-01-25 | fix(mcp): Increase timeout to 15 minutes for long-running operations | **FOLDED** | MCP timeout raise; final value `timeout: 1800000`. in `librechat.yaml` (commit 2); only the final file state matters |
| `8e1c8b6694` | 2026-01-25 | feat: support MCP progress notification | **ADAPT** | MCP progress notifications. Re-implemented on v0.8.9 (commit 1): SDK-native `options.onprogress` in `api/server/services/MCP.js`, `on_mcp_progress` step event, `mcpProgressByToolCallId` atom, `ToolCall.tsx` label. Upstream PR #11510 was never merged (`git log --grep 11510 59bd27b4..v0.8.9` is empty). |
| `698bdc8856` | 2026-01-25 | fix(mcp): Accept server-generated progress tokens | **DROP** | Server-generated token auto-registration. MCP SDK 1.32.1 `Protocol._onprogress` keys handlers by `Number(progressToken)` = JSON-RPC message id, and NEOLO sends `ctx.request_id` (same id), so native `onprogress` matches without it. |
| `f1442c9d8e` | 2026-02-25 | feat(mcp): MCP progress spinner for resumable SSE streams | **ADAPT** | Progress over resumable SSE. Upstream rewrote streaming (sequenced job transport, `packages/chat`). Now emitted with `GenerationJobManager.emitChunk` like upstream `on_sandbox_starting` (commit 1); `emitTransientEvent`, `sendProgress`, `useProgressTracking`, `store/progress.ts` dropped. |
| `7c235103dd` | 2026-03-04 | fix(deploy): build from source to include MCP progress patches | **DROP** | Source-build Dockerfile. Upstream v0.8.9 `Dockerfile` builds from source itself (`COPY . .` + `npm run frontend`) on Node 24.22.3; the yaml half is folded into commit 2. |
| `cee06c698d` | 2026-03-04 | fix(deps): sync package-lock.json for source build | **DROP** | Lockfile sync; lock regenerated on v0.8.9 (commit 3 adds only `docx`). |
| `c20d5abd22` | 2026-03-04 | feat(mcp): switch to private networking for SSE timeout bypass | **FOLDED** | Private-network MCP URL. in `librechat.yaml` (commit 2); only the final file state matters |
| `93b770d2ca` | 2026-03-04 | fix(mcp): allow railway.internal domain in SSRF allowlist | **FOLDED** | `mcpSettings.allowedDomains` with `mcp.railway.internal`. in `librechat.yaml` (commit 2); only the final file state matters |
| `0205534048` | 2026-03-04 | fix(mcp): increase default tool timeout to 30 minutes | **DROP** | `DEFAULT_TIMEOUT` 30 min in `connection.ts`. The yaml sets `timeout: 1800000` for `neolo-mcp`, which overrides the default (`connection.ts` `effectiveTimeout = timeout || DEFAULT_TIMEOUT`), and progress now resets the timer (`resetTimeoutOnProgress: true`, `MCPManager.ts`). |
| `ce73add14c` | 2026-03-04 | fix(mcp): increase default tool timeout to 2 hours | **DROP** | `DEFAULT_TIMEOUT` 2 h; same reason as 0205534048. |
| `60dcc21204` | 2026-03-04 | fix(mcp): show percentage next to progress message text | **ADAPT** | Percentage next to message; reproduced by `formatMcpProgress` (commit 1). |
| `d757674520` | 2026-03-04 | fix(mcp): use real MCP progress instead of simulated animation | **ADAPT** | Real progress instead of simulated; commit 1 shows only server-reported progress. |
| `368e1fae5d` | 2026-03-04 | fix(mcp): align progress display with PR #11510 design | **ADAPT** | Align display with PR #11510 design; commit 1 label format. |
| `111f69975a` | 2026-03-04 | fix(mcp): remove simulated progress fallback, use real MCP progress | **ADAPT** | Remove simulated fallback; commit 1 has no fallback animation. |
| `9087704eec` | 2026-03-04 | fix(sse): prevent browser disconnect during long MCP tool calls | **DROP** | SSE keepalive in `/chat/stream/:streamId`. Upstream ships `startSseKeepalive` + `loadStreamKeepaliveMs` (`packages/api/src/stream/keepalive.ts`, used in `api/server/routes/agents/index.js`), default 25 s (`endpoints.agents.streamKeepaliveIntervalMs`). |
| `1476d980df` | 2026-04-30 | feat(config): add activity-report.js admin CLI | **KEEP** | `config/activity-report.js` + `npm run activity-report` + `docx` devDependency + `.gitignore` entries (commit 3). |
| `75066ab3b1` | 2026-05-01 | feat(mcp): cut LibreChat over to embedded NEOLO MCP at api.neolo.ai/mcp | **FOLDED** | Cutover to `https://api.neolo.ai/mcp/sse`. in `librechat.yaml` (commit 2); only the final file state matters |
| `b7df2076f2` | 2026-06-05 | fix(cost): cap chat context at 32k to stop runaway token re-send | **FOLDED** | 32k context cap (later revised). in `librechat.yaml` (commit 2); only the final file state matters |
| `e7edf0d9f9` | 2026-06-06 | fix(cost): add $20/user/day balance cap as runaway-spend backstop | **FOLDED** | `balance` cap. in `librechat.yaml` (commit 2); only the final file state matters |
| `159dc7d4e9` | 2026-06-08 | feat(cost): force NEOLO Assistant agent + raise cap to $30/user/day | **FOLDED** | Forced NEOLO Assistant spec, $30 cap. in `librechat.yaml` (commit 2); only the final file state matters |
| `eb87bbb0ce` | 2026-06-08 | fix(cost): lock interface options to make enforced agent spec airtight | **FOLDED** | `interface` lock-down. in `librechat.yaml` (commit 2); only the final file state matters; `interface.sidePanel` removed (no longer in the v0.8.9 schema). |
| `31ddb85152` | 2026-06-08 | feat: add ChatGPT + Gemini as capped specs alongside NEOLO Assistant | **FOLDED** | ChatGPT + Gemini specs. in `librechat.yaml` (commit 2); only the final file state matters |
| `fb7d66e063` | 2026-06-08 | feat: ChatGPT + Gemini become tool-capable agents (all 91 NEOLO MCP tools) | **FOLDED** | ChatGPT + Gemini as agents. in `librechat.yaml` (commit 2); only the final file state matters |
| `d0afb00722` | 2026-06-08 | fix(ui): hide raw endpoints from model picker (endpointsMenu: false) | **FOLDED** | `endpointsMenu: false` (later replaced by `modelSelect: false`). in `librechat.yaml` (commit 2); only the final file state matters |
| `98c03bb2ad` | 2026-06-08 | fix(ui): show only the 3 capped specs in the picker (modelSelect: false) | **FOLDED** | `modelSelect: false`. in `librechat.yaml` (commit 2); only the final file state matters. Behaviour re-checked: `useEndpoints.ts` still returns no endpoints when `modelSelect` is false and `ModelSelector.tsx:118` still renders specs. |
| `ca3ebff276` | 2026-06-10 | chore(seed): version-control the NEOLO capped agents (DB-only -> git) | **KEEP** | `neolo-seed/` (commit 3); now declares mongosh globals and is prettier-formatted, with byte-identical upserts verified. |
| `b16f61e499` | 2026-06-10 | feat(cost): opt-in 1-hour Anthropic prompt-cache TTL (ANTHROPIC_PROMPT_CACHE_TTL=1h) | **DROP** | `cacheTtl.ts` fetch wrapper for `ANTHROPIC_PROMPT_CACHE_TTL=1h`. Upstream added native `promptCacheTtl` (`packages/api/src/endpoints/anthropic/llm.ts`) and `@librechat/agents` defaults it to 1h (`resolvePromptCacheTtl(ttl) { return ttl ?? "1h" }`); 1h writes are priced at the 1h rate (upstream #17208). |
| `dc79758610` | 2026-06-23 | fix(agents): route MQM to start_job + raise recursionLimit 150->300 | **FOLDED** | `recursionLimit` 300 / `maxRecursionLimit` 400 and seed prompt fix. in `librechat.yaml` (commit 2); only the final file state matters and `neolo-seed/` (commit 3). |

The two merge commits (`8f439d21b0`, `e3de5a6f80`) were upstream syncs and are superseded by the new base.

Totals: 3 KEEP, 6 ADAPT, 18 FOLDED, 21 DROP.

## `librechat.yaml` against config 1.3.19

- **Version**: `1.2.1` to `1.3.19`.
- **Validated**: `configSchema.safeParse` from the built v0.8.9 `librechat-data-provider` returns `success: true`. It keeps `modelSpecs.enforce: true`, all three agent ids, `recursionLimit` 300 / `maxRecursionLimit` 400, the `neolo-mcp` server (`timeout: 1800000`, `initTimeout: 30000`, `type: sse`), and `balance` (now with `refillMode: add`, which is the old additive daily refill).
- **`interface.sidePanel` removed**: the v0.8.9 schema strips it. A probe with the key present shows it is dropped.
- **`modelSelect: false` behaviour re-checked**: `useEndpoints.ts` still returns no endpoints and `ModelSelector.tsx:118` still renders the specs, so the picker shows only the three capped specs.
- **New `credentials.writeFormat: legacy`**: v0.8.9 writes stored user credentials (tool keys, MCP custom user vars) in a `v3` format that the current production build cannot read. `legacy` keeps every write readable by the old build, so rolling back stays lossless. Both formats stay readable by v0.8.9. Remove the block once the upgrade has soaked.

## Verification (run on Windows, Node 24.14.0, npm 11.18.0)

| Check | Result |
|---|---|
| `npm ci` | exit 0 |
| `npm run frontend` (data-provider, data-schemas, api, client-package, chat, client) | exit 0 |
| `api`: `npx jest server/services/MCP.spec.js` | 105 passed / 105 (includes 2 new progress-relay tests) |
| `packages/chat`: `npx jest src/core/__tests__/reducer.spec.ts src/components/parts` | 32 suites, 475 passed / 475 (includes 1 new reducer test and 3 new `ToolCall` tests) |
| `client`: `npx jest src/hooks/SSE/__tests__/useStepHandler.spec.ts` | 118 passed / 118 (includes 2 new atom-lifecycle tests) |
| `packages/chat` `npm run typecheck`; `data-provider` and `client` `tsc --noEmit` | exit 0 |
| ESLint on every changed source file | clean |
| v0.8.9 pre-commit hook (husky: design rules, circular deps, package.json) | passed on all three commits |
| `librechat.yaml` through `configSchema.safeParse` | valid |
| `neolo-seed/restore-neolo-agents.js` after reformat | byte-identical `replaceOne` upserts against the `main` version (9 calls) |
| `docker build -t librechat-upgrade:v0.8.9 .` | exit 0 on Docker 29.9.2: image `6c1da38e83b0`, 4.67 GB. Inside it: `node -v` = v24.22.3, `/app/librechat.yaml` present (matches `CONFIG_PATH`), the built data-provider contains `on_mcp_progress`, `client/dist/index.html` built |

**Tests that would fail if the port were reverted:**

- The relay tests call `options.onprogress`, which is undefined without commit 1.
- The `ToolCall` tests assert `Running QA checks (60%)`, which the stock label never renders.

**Not verified locally:** booting the image against MongoDB, and an end-to-end chat against the live NEOLO MCP server. Both need the deployed environment.

## Release audit: 59bd27b4 to v0.8.9

**MongoDB**

- **Tenant indexes**: upstream's upgrade guide says existing single-tenant databases can log `Index build failed` for User, Role, Preset, AccessRole, MCPServer, AgentCategory, Message or Conversation. If those lines show up in the first boot logs:
  1. Stop the LibreChat service.
  2. Run `npm run migrate:tenant-indexes:dry-run`, then `npm run migrate:tenant-indexes`, from `/app`.
  3. Exit status must be 0 before restarting.

  The same offline run also covers the MCP name reservations index (`mcpnames`).
- **Authorization duplicates**: `node config/repair-authorization-duplicates.js --dry-run` is needed only if the tenant-index build fails on duplicates in `systemgrants`, `roles` or `agentcategories`.
- **Other new scripts** (`migrate:shared-link-permissions`, `migrate:orphaned-agent-files`, `migrate:code-file-duplicates`, `migrate-search-tokens`, `migrate-terms-timestamp`): optional cleanups, each with a `:dry-run`. None is listed as required in the upgrade guide.

**Services**

- **MongoDB**: upstream compose pins `mongo:8.0.20`. Production `mongo` (latest) is fine.
- **Meilisearch**: upstream pins `v1.35.1`. Production runs `v1.55.0` (newer), and the upgrade guide states no minimum.
- **RAG API**: upstream compose now names `registry.librechat.ai/librechat-ai/librechat-rag-api-dev-lite:latest`. Production pulls `ghcr.io/danny-avila/librechat-rag-api-dev-lite:latest`, and on 2026-12-10 both tags resolved to the same digest (`sha256:31944d50e1e4dc5ad8ff38efcfadc022bac8e3dbd108c802db646a534f5236e9`, built 2026-11-18). The ghcr path is still current, so the RAG service is left unchanged. Switch only if the ghcr tag ever stops tracking the new registry.

**Behaviour changes worth knowing**

- The `chain` agent capability is removed from the defaults.
- Enter sends messages by default.
- `AUDIT_LOG_FAIL_CLOSED` defaults to fail-closed for system-grant and sharing changes.
- `toolCallPreviews` is on.
- `endpoints.agents.toolApproval.allowAlways` defaults to false.
- No `.env.example` variable was renamed. The only deprecated variables still warned about at startup are `CHECK_BALANCE`, `START_BALANCE` and `GOOGLE_API_KEY` (`packages/api/src/app/checks.ts`).

## Railway `LibreChat` variables (read 2026-12-10, names only)

95 variables were read with a project-scoped token (`RAILWAY_TOKEN_LIBRECHAT`). Only `CONFIG_PATH`, `SEARCH`, `CHECK_BALANCE`, `ANTHROPIC_PROMPT_CACHE_TTL` and `ENDPOINTS` values were read; no secret was printed.

**No variable needs to be added or renamed for v0.8.9.**

| Variable | Value | v0.8.9 | Action |
|---|---|---|---|
| `CONFIG_PATH` | `/app/librechat.yaml` | read | Keep. The image carries the file at exactly that path. |
| `ENDPOINTS` | `openAI,google,anthropic,agents,assistants` | read (`packages/api/src/admin/catalog.ts`, endpoint config service) | Keep. It includes `agents`, so the three enforced agent specs stay served. |
| `SEARCH` | `true` | read | Keep (Meilisearch search on). |
| `CHECK_BALANCE` | `false` | deprecated: startup warning only (`packages/api/src/app/checks.ts`); `balance` in `librechat.yaml` governs | Delete after the deploy to silence the warning. |
| `ANTHROPIC_PROMPT_CACHE_TTL` | `1h` | not read (0 references) | Delete after the deploy. Upstream already defaults to 1h. **Do not delete before merging**: the current production build still reads it. |
| `BINGAI_TOKEN`, `CHATGPT_TOKEN`, `ANYSCALE_API_KEY`, `DEBUG_OPENAI`, `DEBUG_PLUGINS`, `PERPLEXITY_MODELS`, `OPENAI_TITLE_MODEL` | (not read) | not read (0 references) | Dead. Optional cleanup; harmless if left. |
| `CREDS_KEY`, `CREDS_IV`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `MEILI_MASTER_KEY`, `MONGO_URI` | (not read) | read | Must stay **unchanged**. Stored credentials and sessions depend on them. |

## Pre-deploy checklist (David)

1. **Back up MongoDB** before merging. Use the public URL from the MongoDB service's `MONGO_PUBLIC_URL` variable; do not paste it anywhere:
   `mongodump --uri "<MONGO_PUBLIC_URL>" --gzip --archive=librechat-pre-v0.8.9-2026-12-xx.gz`
   Restore if needed: `mongorestore --uri "<MONGO_PUBLIC_URL>" --gzip --archive=<file> --drop`.
2. **Rollback target (recorded 2026-12-10)**: active deployment `95116ead-6434-4d53-942c-301921cfafa0` (SUCCESS, built from `dc797586`, 2026-10-22). Re-check it is still the active one right before merging.
3. **Variables**: nothing to change before merging (see the table above).
4. **Merge the PR**. This triggers the production build: the first source build on Node 24 takes noticeably longer than before.
5. **Watch the first boot logs** for `Index build failed`. If it appears, run the tenant-index migration (Release audit above).
6. **Smoke test**:
   - Sign in.
   - Pick each of the three specs.
   - Run a long NEOLO tool (for example MQM via `start_job`) and confirm the tool row shows the server message and a percentage.
   - Confirm the balance still deducts.

## Rollback

Code is reversible through the steps below. Database state is reversible because of the `credentials.writeFormat: legacy` setting and the `mongodump` from step 1.

1. **Fastest**: in the Railway dashboard, open LibreChat deployment `95116ead-6434-4d53-942c-301921cfafa0` and choose **Redeploy**. Railway rolls the service back to that image with no rebuild.
2. **Git**: `git revert -m 1 <merge-commit-sha> && git push origin main`. This rebuilds the pre-upgrade code.
3. **If data must also roll back**: restore the step 1 archive with `mongorestore ... --drop`. Writes made after the upgrade are lost.
