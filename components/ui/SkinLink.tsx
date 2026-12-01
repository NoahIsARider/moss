"use client";
import NextLink from "next/link";
import { createContext, useContext, type ComponentProps } from "react";

// Empty in production. Showcase routes can carry a skin through ordinary links.
export const SkinPath = createContext("");
export default function SkinLink({
  href,
  ...props
}: ComponentProps<typeof NextLink>) {
  const prefix = useContext(SkinPath);
  const path =
    typeof href === "string" && href.startsWith("/") && !href.startsWith("//")
      ? prefix + (href === "/" ? "" : href) || "/"
      : href;
  return <NextLink href={path} {...props} />;
}
