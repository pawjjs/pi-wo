import { WebSocket } from "ws";

export function createRooms() {

    // Mapa pokoi - dana tablica, ma Set połączeń - tylko unikalne połączenia
    const rooms = new Map();

    function join(boardId, ws) {
        leave(ws); // wychodzimy z poprzedniego połączenia z tablicą

        if (!rooms.has(boardId)) {
            rooms.set(boardId, new Set());
        }

        rooms.get(boardId).add(ws);
        ws.boardId = boardId;
    }

    function leave(ws) {
        const room = rooms.get(ws.boardId);
        if (!room) return;

        room.delete(ws);
        if (room.size === 0) {
            rooms.delete(ws.boardId); // pusty pokój usuwamy
        }
        ws.boardId = null;
    }

    function broadcast(boardId, message) {
        const room = rooms.get(boardId);
        if (!room) return;

        room.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(message));
            }
        });
    }

    return { join, leave, broadcast };
}