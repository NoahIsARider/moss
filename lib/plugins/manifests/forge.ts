import type { MossPlugin } from "../contract";

/** Forge — a Forgejo/Gitea hub for the repositories behind the instance. */
export const forgePlugin: MossPlugin = {
  id: "forge",
  name: "Forgejo/Gitea hub",
  summary: "Repositories, activity and a code browser over your own forge.",
  flag: "E",
  routes: ["/code"],
  links: [
    {
      label: "Code",
      href: "/code",
      icon: "code",
      flag: "E",
      title: "Forgejo and Gitea hub",
      surfaces: ["side", "top"],
    },
  ],
};
