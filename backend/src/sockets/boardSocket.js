import { WebSocketServer, WebSocket } from 'ws';
/*
Opis przepływu:
1. Przy starcie serwera (server.js), wywołujemy attachBoardSocket(server), który podpina WebSocketServer pod ścieżkę /ws.
2. Nowy klient łączy się z /ws (zdarzenie connection) -> serwer od razu odsyła mu board:snapshot z aktualną listą elements.
3. 3. Klient wysyła wiadomość (zdarzenie message) -> serwer parsuje tekst JSON na obiekt JS i sprawdza typ element:add oraz data.element,
(jeśli coś jest nie tak, odsyła { type: 'error' } tylko do tego klienta i przerywa).
4. Poprawny element trafia do listy elements, a serwer rozsyła element:added do wszystkich otwartych klientów (wss.clients).
Kroki 3 i 4 rozisane dokłądniej rozpisane przy ws.on('message')
*/

// tymczasowo zanim podepniemy pod bazę danych, przechowujemy zmienne w liście do sprawdzenia czy mogę odczytać wszystkie itd.
const elements = [];
function getAllElements() {
  return {
    elements
  };
}
export function attachBoardSocket(server){
    /*podpinamy WebSocketServer pod istniejący serwer HTTP (z server.js) na ścieżce /ws,
     dzięki czemu REST (Express) i WebSocket działają na tym samym porcie (3000).*/
    const wss = new WebSocketServer({ server, path: "/ws" }); // ws://localhost:3000/ws

    /*przy połączeniu nowy użytkownik, będzie musiał wczytać wszystkie obiekty na tablicy,
    więc wsyłamy mu pełny snapshot w naszym przypadku na razie listę elemntów.*/
    wss.on('connection', (ws) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(
                {
                    type: 'board:snapshot',
                    data: getAllElements()
                }
            ));    
        };

        /* 
        przy otrzymaniu wiadomości przez websocket serwer wykounuję następujace akcje dla typu element:add:
        1. sprowadza wiadomość do postaci tekstowej i parsuję z JSON na obiekt action.
        2. waliduję pola obiektu, sprawdza jego typ i czy zawiera elemnent wewnątrz action.data
        3. wyciąga pojedyńczy element (w przyszłości dodać obsługę dla wielu elemntów przejście po liście)
        4. W przyszłości dodać walidację dla każdego obiektu, sprawdzenie jego typu i poprawności jego danych,
         będzie trzeba sprawdzić samego użytkownika oraz czy zgadza się pokój ,a na sam koniec zapisujać do bazy, obecnie jest tylko zapis do tablicy bez walidacji.
        5. Opakowuję pojedyńczy obiekt (w przyszłości również listę obiektów) i rozsyła dla każdego połączongo użytkownika (w przyszłości tylko dla tych połączonych z tym pokojem). 
        */
        ws.on('message', (message) => {
            let action;
            // najpierw konwertujemy bufor na string, a potem parsujemy z JSON na obiekt JS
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
            na razie rozsyłamy kumunikat do innych użytkowników że dsotaliśmy wiadomość (łącznie z autorem),
            na takiej samej zasdzie jakiej użyjemy by przesyłać elemnty, więc to się chyba nie zmienni*/
            const broadcastContent= {
                type: 'element:added',
                data: {element} 
            };
            wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) { 
                client.send(JSON.stringify(broadcastContent));
            } // wysyłamy tylko do klientów z otwartym połączeniem (WebSocket.OPEN)
            });
        });
    });
}