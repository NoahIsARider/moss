import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export function validateStore(store) {
  if (
    !store || !Array.isArray(store.users) || !Array.isArray(store.threads) ||
    !Array.isArray(store.chat) || (store.posts !== undefined && !Array.isArray(store.posts))
  ) throw new Error("Invalid moss store shape");
  return store;
}

export function openStoreDatabase(file) {
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS store (
        id INTEGER PRIMARY KEY CHECK(id = 1),
        document TEXT NOT NULL CHECK(json_valid(document))
      );
    `);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

export async function updateSQLite(file, freshStore, mutator) {
  const db = openStoreDatabase(file);
  try {
    db.exec("BEGIN IMMEDIATE");
    const row = db.prepare("SELECT document FROM store WHERE id = 1").get();
    const store = row ? validateStore(JSON.parse(row.document)) : freshStore();
    const result = await mutator(store);
    db.prepare("INSERT OR REPLACE INTO store (id, document) VALUES (1, ?)")
      .run(JSON.stringify(validateStore(store)));
    db.exec("COMMIT");
    return result;
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  } finally {
    db.close();
  }
}

export function readSQLite(file) {
  const db = openStoreDatabase(file);
  try {
    const row = db.prepare("SELECT document FROM store WHERE id = 1").get();
    return row ? validateStore(JSON.parse(row.document)) : null;
  } finally {
    db.close();
  }
}
