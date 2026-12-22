/* Temporary socket, potem logika będzie przeniesiona do boardSocket */
import { WebSocketServer, WebSocket } from "ws";

export function attachChatSocket(server) {
    const wss = new WebSocketServer({ server, path: "/chatws" });

    wss.on("connection", (ws) => {
        console.log("Nowy klient podłączony");

        ws.on("message", (message) => {
            console.log(`Otrzymano: ${message}`);

            wss.clients.forEach((client) => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(message);
                }
            });
        });

        ws.on("close", () => {
            console.log("Klient odłączony");
        });
    });

    return wss;
}
