import { AVATAR_COUNT } from "@/lib/avatars";
import type { CSSProperties } from "react";
import { avatarIndex } from "@/lib/assets";
export function Avatar({
  handle,
  index,
  size = 54,
  url,
}: {
  handle: string;
  index?: number;
  size?: number;
  url?: string;
}) {
  if (url)
    return (
      <img
        className="avatar"
        src={url}
        alt={handle + " avatar"}
        width={size}
        height={size}
        style={{ width: size, height: size, objectFit: "cover" }}
      />
    );
  const n =
    Number.isInteger(index) && index! >= 0 && index! < AVATAR_COUNT
      ? index!
      : avatarIndex(handle);
  return (
    <span
      role="img"
      aria-label={handle + " avatar"}
      className="avatar"
      style={
        {
          width: size,
          height: size,
          // The sheet comes from CSS so a skin can swap the whole portrait
          // set without touching a single component. See app/globals.css.
          backgroundImage: `var(--avatar-sheet-${Math.floor(n / 8)})`,
          backgroundPosition: `${((n % 4) * 100) / 3}% ${Math.floor((n % 8) / 4) * 100}%`,
        } as CSSProperties
      }
    />
  );
}
