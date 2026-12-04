import type { PluginLink, Surface } from "./contract";
import { flagDescription, routeCoveredBy } from "./contract";
import { createRegistry } from "./registry";
import type { ServiceGroup } from "./registry";
import { chatPlugin } from "./manifests/chat";
import { commonsPlugin } from "./manifests/commons";
import { forgePlugin } from "./manifests/forge";
import { postcardPressPlugin } from "./manifests/postcard-press";
import { timelinePlugin } from "./manifests/timeline";
import {
  shellFederation,
  shellLeadLinks,
  shellRoutes,
  shellServiceHead,
  shellServiceTail,
  shellTailLinks,
} from "./shell";

/**
 * The composition root.
 *
 * This is the only file that names a plugin module. The core system registers
 * whatever is listed here and then works entirely from the registry: the
 * navigation, the service list, the plugin API and the node metadata all ask
 * the registry, never a plugin.
 *
 * Adding a service: write lib/plugins/manifests/<id>.ts, add one line to this
 * file. Removing one: delete the line. Nothing else in the shell changes.
 */

const defaultPlugins = "timeline,forge,chat,commons";

function enabledIdsFromEnv(): string[] {
  const raw = process.env.MOSS_PLUGINS ?? defaultPlugins;
  return raw
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export const registry = createRegistry({ enabledIds: enabledIdsFromEnv() });
registry.registerAll([timelinePlugin, forgePlugin, chatPlugin, commonsPlugin, postcardPressPlugin]);

// The shell validates its own links once, at import. A link with no route is a
// dead link, and it should fail the build rather than wait for a user to find it.
for (const link of [
  ...shellLeadLinks,
  ...shellTailLinks,
  ...shellServiceHead,
  ...shellServiceTail,
  ...shellFederation,
]) {
  if (!routeCoveredBy(link.href, shellRoutes)) {
    throw new Error(
      `shell link ${link.href} is not covered by any route in lib/plugins/shell.ts`,
    );
  }
}

/** Ids of the plugins this instance turned on. */
export const enabledPlugins: Set<string> = new Set(registry.enabledIds());

export function pluginEnabled(id: string): boolean {
  return registry.isEnabled(id);
}

/** Ids of every plugin the shell knows about, enabled or not. */
export function knownPluginIds(): string[] {
  return registry.allIds();
}

export interface NavEntry {
  label: string;
  href: string;
  icon: string;
  /** Set for plugin links; the shell filters those against the enabled ids. */
  plugin?: string;
}

function surfaceMatches(link: { surfaces?: Surface[] }, surface: Surface): boolean {
  return (link.surfaces ?? ["side"]).includes(surface);
}

/**
 * The navigation, as one ordered list: shell leading links, then the plugin
 * shelf, then shell trailing links. Plugin links carry their plugin id so a
 * client component can hide the ones this instance disabled.
 */
export function navEntries(surface: Surface): NavEntry[] {
  const plain = (links: PluginLink[]): NavEntry[] =>
    links
      .filter((link) => surfaceMatches(link, surface))
      .map((link) => ({ label: link.label, href: link.href, icon: link.icon }));

  return [
    ...plain(shellLeadLinks),
    ...registry
      .linkEntries()
      .filter((link) => surfaceMatches(link, surface))
      .map((link) => ({
        label: link.label,
        href: link.href,
        icon: link.icon,
        plugin: link.plugin,
      })),
    ...plain(shellTailLinks),
  ];
}

/** The primary actions plugins contribute to the sidebar, unfiltered. */
export function composeOffers() {
  return registry.composeOffers();
}

/** Service list for /api/plugins: shell chrome around the enabled shelf. */
export function serviceGroups(): ServiceGroup[] {
  return [
    {
      title: "Local services",
      items: [...shellServiceHead, ...registry.links(), ...shellServiceTail],
    },
    { title: "Federation", items: shellFederation },
  ];
}

/** The plugin table for /api/plugins, derived from the registry. */
export function pluginManifests() {
  return registry.entries().map(({ plugin, enabled }) => ({
    id: plugin.id,
    name: plugin.name,
    summary: plugin.summary,
    flag: plugin.flag,
    enabled: enabled,
    routes: plugin.routes,
  }));
}

export { flagDescription };
export type { ComposeAction, MossPlugin, PluginLink, Surface } from "./contract";
export type { ServiceGroup, ServiceLink } from "./registry";
