import type { PluginFlag } from "@/lib/types";

/**
 * The plugin contract.
 *
 * A plugin is data plus routes, never an import of the shell. The shell reads
 * this shape and nothing else, so adding a service means adding a manifest —
 * no edit to navigation, to the service list, or to the plugin API.
 */

/** Where a link is allowed to appear. */
export type Surface = "side" | "top";

export interface PluginLink {
  label: string;
  href: string;
  icon: string;
  title: string;
  flag?: PluginFlag;
  surfaces?: Surface[];
}

export interface ComposeAction {
  label: string;
  href: string;
  icon: string;
}

export interface MossPlugin {
  /** Stable id, also the value used in MOSS_PLUGINS. */
  id: string;
  name: string;
  /** One line for the plugin API and for humans reading the shelf. */
  summary: string;
  /** The script level of the plugin's primary page. */
  flag: PluginFlag;
  /** Routes the plugin owns. Every link href must be covered by one. */
  routes: string[];
  links: PluginLink[];
  /** Primary action offered by the shell's sidebar, if the plugin has one. */
  compose?: ComposeAction;
}

export function flagDescription(flag: PluginFlag): string {
  if (flag === "J") return "The page requires JavaScript to work";
  if (flag === "E") return "The page is improved with optional JavaScript";
  return "Server rendered only, no scripts at all";
}

/**
 * A link is owned by a plugin when its href is one of the declared routes, or
 * sits underneath one of them.
 */
export function routeCoveredBy(href: string, routes: string[]): boolean {
  const path = href.split("?")[0].split("#")[0];
  return routes.some((route) => {
    const base = route.replace(/\/\[[^\]]+\]/g, "");
    if (path === base) return true;
    if (base !== "/" && path.startsWith(base + "/")) return true;
    return false;
  });
}
