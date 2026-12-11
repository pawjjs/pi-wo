import http from "node:http";
import { createApp } from "./app.js";
import { attachBoardSocket } from "./sockets/boardSocket.js";
import { openDatabase } from "./db.js";

const PORT = process.env.PORT ?? 3000;

// instancja bazy danych 
const db = openDatabase();
console.log("Połączono z bazą SQLite");

const app = createApp({ db });
const server = http.createServer(app);

attachBoardSocket(server);

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

// Przejęcie sygnału SIGINT odpowiadającego za zamknięcie serwera pod Ctrl + C, po to by móc dopisać do tej operacji zamknięcie bazy danych.
// Trzeba na końcu dopisać process.exit(0), bo inaczej Node nie zamknie procesu serwera i będzie nadal wisiał.
process.on("SIGINT", () => {
    db.close();
    process.exit(0);
}); 
