import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { test } from "node:test";
import { readSQLite, updateSQLite } from "../server/sqlite-store.mjs";

const run = promisify(execFile);
const fresh = () => ({users: [], threads: [], chat: [], posts: []});

test("SQLite commits independent writers and rolls back an abrupt process exit", async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "moss-sqlite-"));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, "moss.sqlite");
  await updateSQLite(file, fresh, (store) => store.threads.push({id: "legacy"}));

  const moduleUrl = new URL("../server/sqlite-store.mjs", import.meta.url).href;
  const write = (id) => run(process.execPath, ["--input-type=module", "--eval", `
    import {updateSQLite} from ${JSON.stringify(moduleUrl)};
    await updateSQLite(process.argv[1], () => ({}), (store) => {
      store.posts.push({id: process.argv[2]});
    });
  `, file, id]);
  await Promise.all(Array.from({length: 5}, (_, i) => write(String(i))));
  await assert.rejects(run(process.execPath, ["--input-type=module", "--eval", `
    import {openStoreDatabase} from ${JSON.stringify(moduleUrl)};
    const db = openStoreDatabase(process.argv[1]);
    db.exec("BEGIN IMMEDIATE; DELETE FROM store");
    process.exit(3);
  `, file]), {code: 3});

  const recovered = readSQLite(file);
  assert.equal(recovered.threads[0].id, "legacy");
  assert.deepEqual(recovered.posts.map(post => post.id).sort(), ["0", "1", "2", "3", "4"]);
  await assert.rejects(updateSQLite(file, fresh, (store) => {
    store.threads = [];
    throw new Error("failed update");
  }), /failed update/);
  assert.equal(readSQLite(file).threads.length, 1);
});

test("SQLite import, integrity check and rollback export preserve legacy JSON", async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "moss-migrate-"));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const original = path.join(dir, "moss.json");
  const sqlite = path.join(dir, "moss.sqlite");
  const backup = path.join(dir, "moss-export.json");
  const legacy = { users: [], threads: [{id: "original"}], chat: [], extra: { retained: true } };
  await fs.writeFile(original, JSON.stringify(legacy));
  const tool = (...args) => run(process.execPath, ["server/store-tool.mjs", ...args]);
  await tool("import", original, sqlite);
  await tool("check", sqlite);
  await tool("export", sqlite, backup);
  await assert.rejects(tool("import", original, sqlite));
  await assert.rejects(tool("export", sqlite, backup));
  assert.deepEqual(JSON.parse(await fs.readFile(original, "utf8")), legacy);
  assert.deepEqual(JSON.parse(await fs.readFile(backup, "utf8")), legacy);
});
