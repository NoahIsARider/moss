import { NextResponse } from "next/server";
import {
  enabledPlugins,
  pluginManifests,
  serviceGroups,
} from "@/lib/plugins";

export const dynamic = "force-dynamic";

/**
 * The plugin shelf, as the registry sees it.
 *
 * Nothing here names a plugin. Adding a manifest to
 * lib/plugins/manifests and registering it in lib/plugins/index.ts is all it
 * takes for the new service to appear in this response.
 */
export async function GET() {
  return NextResponse.json({
    name: "moss",
    version: "2.1.0",
    shell: {
      frame: "responsive neighborhood shell",
      license: "ISC",
    },
    plugins: pluginManifests(),
    services: serviceGroups(),
    active: [...enabledPlugins],
  });
}
