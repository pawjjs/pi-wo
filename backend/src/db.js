import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

// import.meta.dirname zawsze wskazuje na folder w którym znajduje sie dany plik w przeciwieństwie do zwykłej ścieżki która liczy sie od folderu z którego odpalono terminal
const DB_PATH = path.join(import.meta.dirname, "..", "data", "pi-wo.db");
const SCHEMA_PATH = path.join(import.meta.dirname, "..", "db", "schema.sql");

export function openDatabase(dbPath = process.env.DB_PATH ?? DB_PATH) {
    // tworzymy/otwieramy plik bazy danych SQLite w wybranej ścieżce
    const db = new Database(dbPath);

    // Metoda pragma pozwala na konfigurowanie bazy danych
    // Journal_mode = WAL - zapisuje zmiany w bazie danych najpierw do osobnego pliku wal, dzięki temu wielu użytkowników może czytać bazę jednocześnie nawet w trakcie zapisu (odczyt i zapis nie blokują się nawzajem)
    db.pragma("journal_mode = WAL");
    // Foreign_keys = ON włączenie kluczy obcych (domyślnie w SQLite są wyłączone)
    db.pragma("foreign_keys = ON");

    // Wczytujemy plik schema.sql i wykonujemy go na bazie
    const schemaSql = fs.readFileSync(SCHEMA_PATH, "utf8");
    db.exec(schemaSql);

    return db;
}

