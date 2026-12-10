import { atom } from 'jotai';
import { atomFamily } from 'jotai/utils';
import type { McpProgressEvent } from 'librechat-data-provider';
import type { Family } from '../steer/family';

export type McpProgress = Pick<McpProgressEvent, 'progress' | 'total' | 'message'>;

/**
 * Latest MCP `notifications/progress` reported for a running MCP tool call
 * (`on_mcp_progress` SSE event). Keyed by `tool_call_id`; `ToolCall` shows the
 * message and percentage in place of its generic running label while set.
 * Cleared when the tool call's run step completes and at stream boundaries,
 * like the sandbox-starting flag: it is live status, never persisted.
 */
export const mcpProgressByToolCallId: Family<McpProgress | null> = atomFamily(
  (_toolCallId: string) => atom<McpProgress | null>(null),
);

/** Running label for a tool call with MCP progress: the server's message (or
 *  the tool name) plus the percentage when the server sent a total. */
export function formatMcpProgress(progress: McpProgress, fallback: string): string {
  const label = progress.message?.trim() || fallback;
  if (progress.total != null && progress.total > 0) {
    const pct = Math.max(0, Math.min(100, Math.round((progress.progress / progress.total) * 100)));
    return `${label} (${pct}%)`;
  }
  return label;
}
