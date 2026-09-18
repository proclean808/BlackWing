import { createServerFn } from "@tanstack/react-start";
import { type HermesDiscovery, isHermesAction } from "./cli-core";

export type { HermesAction, HermesDiscovery } from "./cli-core";

export const runHermesAction = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const action = String((input as { action?: string }).action ?? "");
    return { action };
  })
  .handler(async ({ data }): Promise<HermesDiscovery> => {
    const { emptyDiscovery, execHermesAction } = await import("./cli-exec.server");
    if (!isHermesAction(data.action)) {
      return emptyDiscovery("BLOCKED — NOT AUTHORIZED", data.action);
    }
    return execHermesAction(data.action);
  });

export const discoverHermesRuntime = createServerFn({ method: "POST" })
  .validator(() => ({}))
  .handler(async (): Promise<{ version: HermesDiscovery; catalog: HermesDiscovery; list: HermesDiscovery }> => {
    const { emptyDiscovery, execHermesAction } = await import("./cli-exec.server");
    const version = await execHermesAction("version");
    const catalog = version.discovered
      ? await execHermesAction("mcp.catalog")
      : emptyDiscovery(version.error ?? "BLOCKED — CLI ADAPTER UNAVAILABLE", "mcp.catalog");
    const list = version.discovered
      ? await execHermesAction("mcp.list")
      : emptyDiscovery(version.error ?? "BLOCKED — CLI ADAPTER UNAVAILABLE", "mcp.list");
    return { version, catalog, list };
  });
