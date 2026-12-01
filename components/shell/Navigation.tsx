"use client";
import Link, { SkinPath } from "@/components/ui/SkinLink";
import { useContext } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { asset } from "@/lib/assets";
import { composeOffers, knownPluginIds, navEntries } from "@/lib/plugins";

export function Brand({
  title = "moss",
  code = false,
}: {
  title?: string;
  code?: boolean;
}) {
  return (
    <Link href="/" className="brand">
      <img src={asset("/assets/img/mark.webp")} alt="" width="44" height="44" />
      <span>
        {title}
        {code && <small> / code</small>}
      </span>
    </Link>
  );
}

export function Navigation({
  title = "moss",
  mode = "side",
  viewer,
  enabled = knownPluginIds(),
}: {
  title?: string;
  mode?: "side" | "top";
  viewer?: { handle: string; avatar?: number; avatarUrl?: string };
  enabled?: string[];
}) {
  const raw = usePathname();
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const skinPath = useContext(SkinPath);
  const local = raw.startsWith(base) ? raw.slice(base.length) || "/" : raw;
  const path =
    skinPath && local.startsWith(skinPath)
      ? local.slice(skinPath.length) || "/"
      : local;
  // One list: the shell's own links and every registered plugin's links in
  // shelf order. Which plugins are on comes from the server render, so the
  // browser never has to read MOSS_PLUGINS (it cannot see it).
  const entries = navEntries(mode).filter(
    (entry) => !entry.plugin || enabled.includes(entry.plugin),
  );
  const compose = composeOffers().find((offer) =>
    enabled.includes(offer.plugin),
  );
  return (
    <nav
      aria-label={mode === "side" ? "Community navigation" : "Main navigation"}
      className={mode === "side" ? "side-nav" : "top-nav"}
    >
      {mode === "side" && <Brand title={title} />}
      {entries.map(({ label, href, icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            (href === "/" ? path === "/" : path.startsWith(href))
              ? "page"
              : undefined
          }
        >
          {mode === "side" && <Icon name={icon} />}
          <span>{label}</span>
        </Link>
      ))}
      {mode === "side" && (
        <>
          {compose && (
            <Link href={compose.action.href} className="button compose-link">
              <Icon name={compose.action.icon} />
              {compose.action.label}
            </Link>
          )}
          <Link className="side-account" href="/home">
            <Avatar
              handle={viewer?.handle || "visitor"}
              index={viewer?.avatar}
              url={viewer?.avatarUrl}
              size={36}
            />
            <span>
              {viewer ? "@" + viewer.handle : "Your corner"}
              <small>Account & preferences</small>
            </span>
          </Link>
        </>
      )}
    </nav>
  );
}
