import http from "node:http";
import { createApp } from "./app.js";
import { attachSockets } from "./sockets/index.js";
import { openDatabase } from "./db.js";
import { createServices } from "./composition.js";

const PORT = process.env.PORT ?? 3000;

// instancja bazy danych 
const db = openDatabase();

// aby móc korzystać z serwisów w połączeniach Http oraz webSocket rodzielamy je 
// z app.js i tworzymy composition.js
const services = createServices({ db });

const app = createApp(services);
const server = http.createServer(app);

attachSockets(server, services);

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

// Przejęcie sygnału SIGINT odpowiadającego za zamknięcie serwera pod Ctrl + C, po to by móc dopisać do tej operacji zamknięcie bazy danych.
// Trzeba na końcu dopisać process.exit(0), bo inaczej Node nie zamknie procesu serwera i będzie nadal wisiał.
process.on("SIGINT", () => {
    db.close();
    process.exit(0);
}); 
