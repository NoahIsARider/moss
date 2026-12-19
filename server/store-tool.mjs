import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { openStoreDatabase, readSQLite, validateStore } from "./sqlite-store.mjs";

async function main() {
  const [command, source, destination, extra] = process.argv.slice(2);
  if (!["import", "export", "check"].includes(command) || !source || extra ||
      (command === "check" ? destination : !destination)) {
    throw new Error("Usage: node server/store-tool.mjs import <json> <sqlite> | export <sqlite> <json> | check <sqlite>");
  }
  if (destination && resolve(source) === resolve(destination)) throw new Error("Paths must differ");
  if (command === "import") {
    const store = validateStore(JSON.parse(await readFile(source, "utf8")));
    const db = openStoreDatabase(destination);
    try {
      db.prepare("INSERT INTO store (id, document) VALUES (1, ?)").run(JSON.stringify(store));
    } finally {
      db.close();
    }
    return;
  }

  // Verify existence before opening, since SQLite can otherwise create a fresh database.
  const { access } = await import("node:fs/promises");
  await access(source);
  const db = openStoreDatabase(source);
  try {
    if (db.prepare("PRAGMA integrity_check").get().integrity_check !== "ok") {
      throw new Error("SQLite integrity check failed");
    }
  } finally {
    db.close();
  }
  const store = readSQLite(source);
  if (!store) throw new Error("No moss store in SQLite file");
  if (command === "export") {
    await writeFile(destination, JSON.stringify(store, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  } else {
    console.log("SQLite integrity and moss store shape OK");
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
