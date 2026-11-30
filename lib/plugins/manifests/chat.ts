import type { MossPlugin } from "../contract";

/** Chat — live rooms over WebSocket, with an optional Matrix bridge. */
export const chatPlugin: MossPlugin = {
  id: "chat",
  name: "Matrix/WebSocket chat",
  summary: "Live rooms on the instance, optionally bridged to a Matrix room.",
  flag: "J",
  routes: ["/chat", "/api/chat/messages", "/api/chat/stream"],
  links: [
    {
      label: "Chat",
      href: "/chat",
      icon: "chat",
      flag: "J",
      title: "Live rooms over WebSocket",
      surfaces: ["side", "top"],
    },
  ],
};
