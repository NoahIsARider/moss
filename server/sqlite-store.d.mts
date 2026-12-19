import type { DatabaseSync } from "node:sqlite";
import type { StoreShape } from "../lib/types";

export function validateStore(store: unknown): StoreShape;
export function openStoreDatabase(file: string): DatabaseSync;
export function readSQLite(file: string): StoreShape | null;
export function updateSQLite<T>(
  file: string,
  freshStore: () => StoreShape,
  mutator: (store: StoreShape) => T | Promise<T>,
): Promise<T>;
