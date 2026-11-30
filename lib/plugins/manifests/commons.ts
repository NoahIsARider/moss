import type { MossPlugin } from "../contract";

/** Commons — slow threads, no ranking. The plugin that owns "start a thread". */
export const commonsPlugin: MossPlugin = {
  id: "commons",
  name: "Lemmy/Discourse style community",
  summary: "Long-form threads with replies, in channels you can read a week later.",
  flag: "E",
  routes: ["/community", "/community/[slug]", "/community/new"],
  links: [
    {
      label: "Commons",
      href: "/community",
      icon: "commons",
      flag: "E",
      title: "Slow threads, no ranking",
      surfaces: ["side", "top"],
    },
  ],
  compose: {
    label: "Start a conversation",
    href: "/community/new",
    icon: "plus",
  },
};
