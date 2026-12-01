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
];

/**
 * A skin preview has to change the paper itself, and a wrapper div cannot
 * darken <body>. One scoped style element per skin route does it on first
 * paint, so there is no client-side attribute to toggle and no flash of the
 * light page before the script runs.
 */
const skinPage = {
  "new-york": `html,body{background:#1d211c;color:#f6ebd8}
body .demo-banner{background:#293126;border-bottom-color:#596047;color:#e2cda9}
body .demo-banner a{color:#f6b766}`,
  pride: `html,body{background:#140a22;color:#f8edff}
body .demo-banner{background:rgba(255,90,216,.14);border-bottom-color:rgba(255,90,216,.36);color:#ffd9f3}
body .demo-banner a{color:#57f2ff}`,
};

export function generateStaticParams() {
  return ["", "pride", "new-york"].flatMap((skin) =>
    routes.map((route) => ({
      slug: [skin, ...route.split("/")].filter(Boolean),
    })),
  );
}
export const dynamicParams = false;
export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const parts = slug || [];

  if (parts[0] === "pride" || parts[0] === "new-york") {
    const skin = parts[0];
    const route = parts.slice(1).join("/");
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: skinPage[skin] }} />
        <DemoPage route={route} skin={skin} />
      </>
    );
  }

  return <DemoPage route={parts.join("/")} />;
}
