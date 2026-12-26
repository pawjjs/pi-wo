import { WebSocketServer, WebSocket } from 'ws';

// tymczasowo przechowuję zmienne w liście do sprawdzenia czy mogę odczytać wszystkie itd.
const elements = [];
function getAllElements() {
  return {
    elements
  };
}

export function attachBoardSocket(server){
    const wss = new WebSocketServer({ server, path: "/ws" }); // ws://localhost:3000/ws
    wss.on('connection', (ws) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(
                {
                    type: 'board:snapshot',
                    data: getAllElements()
                    /*przy połączeniu nowy użytkownik, będzie musiał wczytać wszystkie obiekty na tablicy,
                    więc wsyłamy mu pełny snapshot w naszym przypadku na razie listę elemntów.*/
                }
            ));    
        };
        ws.on('message', (message) => {
            let action;
            try {
                action=JSON.parse(message.toString());
            } catch(err) {
                ws.send(JSON.stringify(
                {
                    type: 'error',
                    data: { message: 'Invalid JSON' }
                }));
                return;
            }
            /* sprawdzamy czy typ akcji to element:add jest w ogóle podany w wiadomości oraz czy istnieje action.data.element,
            w przeciwnym razie zwracamy odpowiedni komunikat o błędzie*/
            if (action?.type !== 'element:add' || !action.data?.element) {
                ws.send(JSON.stringify(
                    {
                        type: 'error',
                        data: { message: 'Invalid action' }
                    }
                ));
                return;
            }
            const element = action.data.element;
            elements.push(element);
            /* w przyszłości, będziemy,walidować jego poprawność i przesyłać dalej do bazy,
            na razie rozsyłamy kumunikat do innych użytkowników że dsotaliśmy wiadomość,
            na takiej samej zasdzie jakiej użyjemy by przesyłać elemnty, więc to się chyba nie zmienni*/
            const broadcastContent= {
                type: 'element:added',
                data: {element} 
            };
            wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(broadcastContent));
            }
            });
        });
    });
}