import { createServerFn } from "@tanstack/react-start";
import type { McpHttpDiscovery } from "./mcp-core";

export type { McpHttpDiscovery, McpTool } from "./mcp-core";
export { mcpUrlAllowed } from "./mcp-core";

export const discoverMcpHttp = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const url = String((input as { url?: string }).url ?? "").trim();
    return { url };
  })
  .handler(async ({ data }): Promise<McpHttpDiscovery> => {
    const { execMcpHttpDiscover } = await import("./mcp-exec.server");
    return execMcpHttpDiscover(data.url);
  });
