import type {
  ComposeAction,
  MossPlugin,
  PluginLink,
  Surface,
} from "./contract";
import { routeCoveredBy } from "./contract";

/**
 * The plugin registry.
 *
 * The core system knows this object. It knows no plugin by name: the enabled
 * set comes from the environment, and the service list, the navigation and the
 * plugin API are all derived from whatever is registered.
 *
 * Registration validates, because a manifest that advertises a route it does
 * not own is how a shell ends up with dead links.
 */

export interface ServiceLink {
  label: string;
  href: string;
  flag?: PluginLink["flag"];
  icon: string;
  title: string;
  plugin?: string;
}

export interface ServiceGroup {
  title: string;
  items: ServiceLink[];
}

export interface RegisteredPlugin {
  plugin: MossPlugin;
  enabled: boolean;
}

export interface RegistryOptions {
  /** Ids the instance turned on; omit to enable every registered plugin. */
  enabledIds?: string[];
}

export function createRegistry(options: RegistryOptions = {}) {
  const registered: MossPlugin[] = [];
  const enabledIds = options.enabledIds ? new Set(options.enabledIds) : null;

  function register(plugin: MossPlugin): void {
    if (!plugin || !plugin.id) {
      throw new Error("plugin needs an id");
    }
    if (registered.some((entry) => entry.id === plugin.id)) {
      throw new Error(`duplicate plugin id: ${plugin.id}`);
    }
    if (!plugin.routes.length) {
      throw new Error(`plugin ${plugin.id} declares no routes`);
    }
    for (const link of plugin.links) {
      if (!routeCoveredBy(link.href, plugin.routes)) {
        throw new Error(
          `plugin ${plugin.id} links to ${link.href}, which is not one of its routes`,
        );
      }
    }
    if (plugin.compose && !routeCoveredBy(plugin.compose.href, plugin.routes)) {
      throw new Error(
        `plugin ${plugin.id} composes to ${plugin.compose.href}, which is not one of its routes`,
      );
    }
    registered.push(plugin);
  }

  function registerAll(plugins: MossPlugin[]): void {
    for (const plugin of plugins) register(plugin);
  }

  function isEnabled(id: string): boolean {
    return enabledIds === null || enabledIds.has(id);
  }

  function entries(): RegisteredPlugin[] {
    return registered.map((plugin) => ({ plugin, enabled: isEnabled(plugin.id) }));
  }

  function enabled(): MossPlugin[] {
    return registered.filter((plugin) => isEnabled(plugin.id));
  }

  function enabledIdsList(): string[] {
    return enabled().map((plugin) => plugin.id);
  }

  function get(id: string): MossPlugin | undefined {
    return registered.find((plugin) => plugin.id === id);
  }

  /** The plugin that owns a path, or undefined for shell-only pages. */
  function pluginFor(path: string): MossPlugin | undefined {
    return enabled().find((plugin) => routeCoveredBy(path, plugin.routes));
  }

  function links(): ServiceLink[] {
    return enabled().flatMap((plugin) =>
      plugin.links.map((link) => ({
        label: link.label,
        href: link.href,
        icon: link.icon,
        title: link.title,
        flag: link.flag,
        plugin: plugin.id,
      })),
    );
  }

  function navLinks(surface: Surface): PluginLink[] {
    return enabled()
      .flatMap((plugin) => plugin.links)
      .filter((link) => (link.surfaces ?? ["side"]).includes(surface));
  }

  /**
   * Every link every registered plugin declares, with the owning plugin id and
   * regardless of whether the plugin is on. The client filters this list
   * against the enabled ids its server render handed down, which is why it
   * cannot be pre-filtered here.
   */
  function linkEntries(): (PluginLink & { plugin: string })[] {
    return registered.flatMap((plugin) =>
      plugin.links.map((link) => ({ ...link, plugin: plugin.id })),
    );
  }

  function allIds(): string[] {
    return registered.map((plugin) => plugin.id);
  }

  /**
   * Compose actions offered by registered plugins, with the offering plugin id
   * and regardless of enabled state — the client filters by the ids its server
   * render handed down, same as the navigation.
   */
  function composeOffers(): { plugin: string; action: ComposeAction }[] {
    return registered
      .filter((plugin) => plugin.compose)
      .map((plugin) => ({ plugin: plugin.id, action: plugin.compose as ComposeAction }));
  }

  return {
    register,
    registerAll,
    entries,
    enabled,
    enabledIds: enabledIdsList,
    get,
    isEnabled,
    pluginFor,
    links,
    navLinks,
    linkEntries,
    allIds,
    composeOffers,
    size: () => registered.length,
  };
}

export type Registry = ReturnType<typeof createRegistry>;
