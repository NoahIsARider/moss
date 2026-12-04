import type { MossPlugin } from "../contract";

export const postcardPressPlugin: MossPlugin = {
  id: "postcard-press",
  name: "Postcard Press",
  summary: "Turn a small observation into a postcard you can take anywhere.",
  flag: "J",
  routes: ["/postcard-press"],
  links: [
    {
      label: "Postcard Press",
      href: "/postcard-press",
      icon: "docs",
      title: "A writing prompt and a postcard to keep",
      flag: "J",
      surfaces: ["side"],
    },
  ],
};
