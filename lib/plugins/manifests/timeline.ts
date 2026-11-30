import type { MossPlugin } from "../contract";

/**
 * Timeline — local posts and the RSS/Atom river.
 *
 * A plugin manifest is data. Nothing here imports the shell, and the shell
 * imports nothing here except through the registry.
 */
export const timelinePlugin: MossPlugin = {
  id: "timeline",
  name: "Local posts and RSS/Atom timeline",
  summary: "Everything the instance and its feeds publish, in one column.",
  flag: "E",
  routes: ["/timeline", "/feed.xml", "/post/[id]"],
  links: [
    {
      label: "Timeline",
      href: "/timeline",
      icon: "timeline",
      flag: "E",
      title: "RSS and Atom in one column",
      surfaces: ["side", "top"],
    },
  ],
};
