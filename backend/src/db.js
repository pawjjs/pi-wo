import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const DB_PATH = path.join(import.meta.dirname, "..", "data", "pi-wo.db");
const SCHEMA_PATH = path.join(import.meta.dirname, "..", "db", "schema.sql");

export function openDatabase(dbPath = process.env.DB_PATH ?? DB_PATH) {
  const db = new Database(dbPath);

  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  const schemaSql = fs.readFileSync(SCHEMA_PATH, "utf8");
  db.exec(schemaSql);

  return db;
}