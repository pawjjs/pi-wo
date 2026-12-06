import http from "node:http";
import app from "./app.js";
import { attachBoardSocket } from "./sockets/board.socket.js";

const PORT = process.env.PORT ?? 3000;
const server = http.createServer(app);

attachBoardSocket(server);

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
