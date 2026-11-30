import { DemoPage } from "../../DemoPage";

const routes = [
  "",
  "timeline",
  "people/ira",
  "people/juniper",
  "people/mari",
  "people/you",
  "explore",
  "notifications",
  "bookmarks",
  "code",
  "chat",
  "community",
  "docs",
  "home",
  "login",
  "join",
  "community/new",
  "community/photo-walk",
  "community/reading-circle",
  "community/small-projects",
  "avatars",
  "appearance",
  "repo/shell",
  "repo/birdbook",
  "repo/commons",
  "repo/chat-bridge",
  "repo/garden-log",
  "repo/field-notes",
  "pride",
];

/**
 * A skin preview has to change the paper itself, and a wrapper div cannot
 * darken <body>. One scoped style element per skin route does it on first
 * paint, so there is no client-side attribute to toggle and no flash of the
 * light page before the script runs.
 */
const skinPage = {
  pride: `html,body{background:#140a22;color:#f8edff}
body .demo-banner{background:rgba(255,90,216,.14);border-bottom-color:rgba(255,90,216,.36);color:#ffd9f3}
body .demo-banner a{color:#57f2ff}`,
};

export function generateStaticParams() {
  return routes.map((route) => ({ slug: route ? route.split("/") : [] }));
}
export const dynamicParams = false;
export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const parts = slug || [];

  if (parts[0] === "pride") {
    const route = parts.slice(1).join("/");
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: skinPage.pride }} />
        <DemoPage route={route} skin="pride" />
      </>
    );
  }

  return <DemoPage route={parts.join("/")} />;
}
