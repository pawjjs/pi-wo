import http from "node:http";
import app from "./app.js";
import { attachBoardSocket } from "./sockets/boardSocket.js";
import { openDatabase } from "./db.js";

const PORT = process.env.PORT ?? 3000;

const db = openDatabase();
console.log("Połączono z bazą SQLite");

const server = http.createServer(app);
attachBoardSocket(server);

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

process.on("SIGINT", () => {
    db.close();
    process.exit(0);
});