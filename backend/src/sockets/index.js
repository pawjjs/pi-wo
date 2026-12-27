import { WebSocketServer, WebSocket } from "ws";
import { createBoardHandlers } from "./handlers/boardHandlers.js";
import { createElementHandlers } from "./handlers/elementHandlers.js";

export function attachSockets(server, services) {
    const wss = new WebSocketServer({ server, path: "/ws" });

    //tymczasowo, do zrobienia repo dla elementów
    const elements = [];

    /* w przyszłości, będziemy,walidować jego poprawność i przesyłać dalej do bazy,
    na razie rozsyłamy kumunikat do innych użytkowników że dsotaliśmy wiadomość,
    na takiej samej zasdzie jakiej użyjemy by przesyłać elemnty, więc to się chyba nie zmienni*/
    function broadcast(message) {
        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(message));
            }
        });
    }

    const handlers = {
        ...createBoardHandlers(services),
        ...createElementHandlers({ elements, broadcast }),
    };

    wss.on("connection", (ws) => {

        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(
                {
                    type: 'board:snapshot',
                    data: { elements }
                    /*przy połączeniu nowy użytkownik, będzie musiał wczytać wszystkie obiekty na tablicy,
                    więc wsyłamy mu pełny snapshot w naszym przypadku na razie listę elemntów.*/
                }
            ));    
        };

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