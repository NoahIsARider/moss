import { notFound } from "next/navigation";
import { LiveShell } from "@/components/shell/LiveShell";
import { pluginEnabled } from "@/lib/plugins";
import { Postcard } from "./postcard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Postcard Press" };

export default function PostcardPress() {
  if (!pluginEnabled("postcard-press")) notFound();
  return (
    <LiveShell>
      <div className="view-heading">
        <h1>Postcard Press</h1>
        <p>Write a note from where you are. Keep it or send it yourself.</p>
      </div>
      <Postcard />
    </LiveShell>
  );
}
