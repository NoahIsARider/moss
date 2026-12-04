import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

/**
 * Load lib/plugins/*.ts in Node the same way tests/data-isolation.test.mjs
 * loads lib/store.ts: transpile with the repo's own typescript, fixing up the
 * relative specifiers so the transpiled files can import each other.
 */
async function loadPlugins() {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "moss-plugins-"));
  const files = [
    "lib/plugins/contract.ts",
    "lib/plugins/registry.ts",
    "lib/plugins/manifests/timeline.ts",
    "lib/plugins/manifests/forge.ts",
    "lib/plugins/manifests/chat.ts",
    "lib/plugins/manifests/commons.ts",
    "lib/plugins/manifests/postcard-press.ts"
  ];
  const loaded = {};
  for (const file of files) {
    const source = await fs.readFile(file, "utf8");
    const compiled = ts
      .transpileModule(source, {
        compilerOptions: {
          module: ts.ModuleKind.ES2022,
          target: ts.ScriptTarget.ES2022
        }
      })
      .outputText.replace(/(from\s+"\.\/[^"]+)"/g, '$1.mjs"');
    const out = path.join(temp, path.basename(file).replace(/\.ts$/, ".mjs"));
    await fs.writeFile(out, compiled);
    loaded[path.basename(file, ".ts")] = out;
  }
  const contract = await import(pathToFileURL(loaded.contract).href);
  const registry = await import(pathToFileURL(loaded.registry).href);
  const manifests = {};
  for (const id of ["timeline", "forge", "chat", "commons"]) {
    const mod = await import(pathToFileURL(loaded[id]).href);
    manifests[id] = Object.values(mod)[0];
  }
  const postcard = await import(pathToFileURL(loaded["postcard-press"]).href);
  return { contract, registry, manifests, postcard: postcard.postcardPressPlugin };
}

async function registryWith(enabledIds) {
  const { contract, registry, manifests } = await loadPlugins();
  const instance = registry.createRegistry(enabledIds ? { enabledIds } : {});
  instance.registerAll([
    manifests.timeline,
    manifests.forge,
    manifests.chat,
    manifests.commons
  ]);
  return { contract, registry: instance, manifests };
}

test("the shipped manifests register in shelf order", async () => {
  const { registry } = await registryWith();

  assert.equal(registry.size(), 4);
  assert.deepEqual(registry.allIds(), ["timeline", "forge", "chat", "commons"]);
  assert.deepEqual(registry.enabledIds(), ["timeline", "forge", "chat", "commons"]);
});

test("every shipped link sits on a route its plugin declares", async () => {
  const { contract, manifests } = await loadPlugins();

  for (const plugin of Object.values(manifests)) {
    assert.ok(plugin.routes.length > 0, `${plugin.id} declares no routes`);
    for (const link of plugin.links) {
      assert.ok(
        contract.routeCoveredBy(link.href, plugin.routes),
        `${plugin.id} links to ${link.href} but owns ${plugin.routes.join(", ")}`
      );
    }
  }
});

test("a duplicate plugin id is refused", async () => {
  const { registry, manifests } = await registryWith();

  assert.throws(
    () => registry.register({ ...manifests.forge }),
    /duplicate plugin id: forge/
  );
});

test("a link outside the plugin's own routes is refused", async () => {
  const { registry } = await registryWith();

  assert.throws(
    () =>
      registry.register({
        id: "shadow",
        name: "Shadow",
        summary: "A plugin that advertises someone else's page",
        flag: "S",
        routes: ["/shadow"],
        links: [
          { label: "Timeline", href: "/timeline", icon: "timeline", title: "no" }
        ]
      }),
    /links to \/timeline, which is not one of its routes/
  );
});

test("a compose action outside the plugin's routes is refused", async () => {
  const { registry } = await registryWith();

  assert.throws(
    () =>
      registry.register({
        id: "shadow",
        name: "Shadow",
        summary: "Composes into another plugin's page",
        flag: "S",
        routes: ["/shadow"],
        links: [],
        compose: { label: "New", href: "/community/new", icon: "plus" }
      }),
    /composes to \/community\/new, which is not one of its routes/
  );
});

test("disabling a plugin removes it from the shelf without touching the manifests", async () => {
  const { registry } = await registryWith(["timeline", "commons"]);

  assert.deepEqual(registry.enabledIds(), ["timeline", "commons"]);
  assert.deepEqual(
    registry.links().map((link) => link.label),
    ["Timeline", "Commons"]
  );
  assert.deepEqual(
    registry.navLinks("side").map((link) => link.label),
    ["Timeline", "Commons"]
  );
  assert.equal(registry.isEnabled("chat"), false);
  assert.equal(registry.get("chat").id, "chat", "the plugin is still known");

  const offers = registry.composeOffers();
  assert.equal(offers.length, 1);
  assert.equal(offers[0].plugin, "commons");
});

test("paths resolve to the plugin that owns them", async () => {
  const { registry } = await registryWith();

  assert.equal(registry.pluginFor("/community/new").id, "commons");
  assert.equal(registry.pluginFor("/community").id, "commons");
  assert.equal(registry.pluginFor("/timeline").id, "timeline");
  assert.equal(registry.pluginFor("/docs"), undefined);
});

test("link entries keep the owning plugin id for the client filter", async () => {
  const { registry } = await registryWith();

  const entries = registry.linkEntries();
  assert.deepEqual(
    entries.map((entry) => [entry.plugin, entry.href]),
    [
      ["timeline", "/timeline"],
      ["forge", "/code"],
      ["chat", "/chat"],
      ["commons", "/community"]
    ]
  );
});

test("top navigation only carries links that ask for it", async () => {
  const { registry } = await registryWith();

  for (const link of registry.navLinks("top")) {
    assert.ok(
      (link.surfaces || []).includes("top"),
      `${link.label} should not be in the top bar`
    );
  }
  assert.ok(registry.navLinks("side").length >= registry.navLinks("top").length);
});


test("Postcard Press is exposed only when independently enabled", async () => {
  const { registry, postcard } = await loadPlugins();
  const disabled = registry.createRegistry({ enabledIds: ["commons"] });
  const enabled = registry.createRegistry({ enabledIds: ["postcard-press"] });
  disabled.register(postcard);
  enabled.register(postcard);
  assert.equal(disabled.pluginFor("/postcard-press"), undefined);
  assert.deepEqual(disabled.navLinks("side"), []);
  assert.equal(enabled.pluginFor("/postcard-press"), postcard);
  assert.equal(enabled.navLinks("side")[0].href, "/postcard-press");
});
