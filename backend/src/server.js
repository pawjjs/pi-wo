import http from "node:http";
import { createApp } from "./app.js";
import { attachBoardSocket } from "./sockets/boardSocket.js";
import { openDatabase } from "./db.js";

const PORT = process.env.PORT ?? 3000;

// instancja bazy danych 
const db = openDatabase();
const app = createApp({ db });
const server = http.createServer(app);

attachBoardSocket(server);

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

process.on("SIGINT", () => {
    db.close();
    process.exit(0);
});
