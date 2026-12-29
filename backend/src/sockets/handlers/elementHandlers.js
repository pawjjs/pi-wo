export function createElementHandlers({ elements, rooms }) {
    function add(ws, data) {
        if (!ws.boardId) {
            ws.send(JSON.stringify({ type: "error", data: { message: "Najpierw dołącz do tablicy" } }));
            return;
        }

        if (!data.element) {
            ws.send(JSON.stringify({ type: "error", data: { message: "Brak elementu" } }));
            return;
        }

        // zapamiętujemy, na której tablicy powstał element
        elements.push({ boardId: ws.boardId, element: data.element });
        rooms.broadcast(ws.boardId, { type: "element:added", data: { element: data.element } });
    }

    return { "element:add": add };
}
