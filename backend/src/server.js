import http from "node:http";
import app from "./app.js";
import { attachBoardSocket } from "./sockets/boardSocket.js";
import { attachChatSocket } from "./sockets/chatSocket.js";
import { openDatabase } from "./db.js";

const PORT = process.env.PORT ?? 3000;
const CHAT_PORT = process.env.CHAT_PORT ?? 4000;

const db = openDatabase();
console.log("Połączono z bazą SQLite");

const server = http.createServer(app);
attachBoardSocket(server);

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

const chatServer = http.createServer();
const chatWss = attachChatSocket(chatServer);

chatServer.listen(CHAT_PORT, () => {
    console.log(`Chat server running at ws://localhost:${CHAT_PORT}/chatws`);
});

process.on("SIGINT", () => {
    chatWss.close();
    chatServer.close();
    db.close();
    process.exit(0);
});