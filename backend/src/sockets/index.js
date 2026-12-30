import { WebSocketServer } from "ws";
import { createRooms } from "./rooms.js";
import { createBoardHandlers } from "./handlers/boardHandlers.js";
import { createElementHandlers } from "./handlers/elementHandlers.js";

export function attachSockets(server, services) {
    const wss = new WebSocketServer({ server, path: "/ws" });

    //tymczasowo, do zrobienia repo dla elementów
    const elements = [];

    const rooms = createRooms();

    // handler - np: { "board:join": join }
    // dla kogoś kto by nie ogarniał spread, to po prostu to działa tak
    // że wprost bierzemy zawartość tego obiektu
    // czyli jakby przepisuje zawartość tutaj obiektów zwróconych przez funkcje
    const handlers = {
        ...createBoardHandlers({ ...services, elements, rooms }),
        ...createElementHandlers({ elements, rooms }),
    };

    wss.on("connection", (ws) => {

        ws.on("close", () => rooms.leave(ws));

        ws.on("message", (message) => {
            let action;
            try {
                action = JSON.parse(message.toString());
            } catch (err) {
                ws.send(JSON.stringify(
                {
                    type: 'error',
                    data: { message: 'Invalid JSON' }
                }));
                return;
                /* gdy dostaniemy wiadomość, próbujemy ją zapisać do stringa,
                w przeciwnym razie zwracamy wiadomość o błędzie*/
            }

            // wybieramy funkcję po typie wiadomości
            const handler = handlers[action?.type];
            if (!handler) {
                ws.send(JSON.stringify(
                {
                    type: 'error',
                    data: { message: 'Nieznany typ wiadomości' }
                }));
                return;
            }

            // błędy z serwisów (np. "Tablica nie istnieje") odsyłamy do nadawcy
            try {
                handler(ws, action.data ?? {});
            } catch (err) {
                ws.send(JSON.stringify(
                {
                    type: 'error',
                    data: { message: err.status ? err.message : 'Błąd serwera' }
                }));
            }
        });
    });
}