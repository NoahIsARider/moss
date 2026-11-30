import { config } from "@/lib/config";
import type { PluginLink } from "./contract";

/**
 * The core system's own links.
 *
 * These belong to the shell, not to a plugin: they exist whether or not any
 * plugin is enabled. They are declared in the same shape as plugin links so
 * the navigation renders one list instead of two, and the shell validates that
 * each of them is covered by a shell route at import time.
 */

/** Links that come before the plugin shelf. */
export const shellLeadLinks: PluginLink[] = [
  {
    label: "Home",
    href: "/",
    icon: "home",
    title: "The shell",
    surfaces: ["side", "top"],
  },
];

/** Links that come after the plugin shelf. */
export const shellTailLinks: PluginLink[] = [
  {
    label: "Explore",
    href: "/explore",
    icon: "search",
    title: "People, posts and threads",
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: "bell",
    title: "Replies and follows",
  },
  {
    label: "Bookmarks",
    href: "/bookmarks",
    icon: "bookmark",
    title: "Saved for later",
  },
  {
    label: "Profile",
    href: "/home",
    icon: "account",
    title: "Your corner",
  },
  {
    label: "Docs",
    href: "/docs",
    icon: "docs",
    title: "Deploy your own instance",
    flag: "S",
  },
];

export const shellServiceHead = [
  { label: "Home", href: "/", icon: "home", title: "The shell" },
];

export const shellServiceTail = [
  {
    label: "Account",
    href: "/home",
    icon: "account",
    flag: "J" as const,
    title: "One handle for every plugin",
  },
  {
    label: "Docs",
    href: "/docs",
    icon: "docs",
    flag: "S" as const,
    title: "Deploy your own instance",
  },
];

/** Federation endpoints the shell serves on behalf of every plugin. */
export const shellFederation = [
  {
    label: "Feed",
    href: "/feed.xml",
    icon: "feed",
    flag: "S" as const,
    title: "RSS 2.0 of every plugin",
  },
  {
    label: "WebFinger",
    href: `/.well-known/webfinger?resource=acct:relay@${config.domain}`,
    icon: "finger",
    flag: "S" as const,
    title: "Handle discovery",
  },
  {
    label: "NodeInfo",
    href: "/nodeinfo/2.1",
    icon: "node",
    flag: "S" as const,
    title: "What this instance runs",
  },
];

/** Routes the shell itself serves. A link outside this list is a broken link. */
export const shellRoutes = [
  "/",
  "/home",
  "/explore",
  "/notifications",
  "/bookmarks",
  "/docs",
  "/login",
  "/join",
  "/people/[handle]",
  "/feed.xml",
  "/.well-known/webfinger",
  "/.well-known/nodeinfo",
  "/.well-known/security.txt",
  "/nodeinfo/2.1",
  "/media/[file]",
];
