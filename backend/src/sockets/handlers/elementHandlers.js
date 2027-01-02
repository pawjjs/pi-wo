export function createElementHandlers({ elementsService, rooms }) {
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
        const savedElement = elementsService.create({ boardId: ws.boardId, authorId: 1, rawElement: data.element })
        rooms.broadcast(ws.boardId, { type: "element:added", data: { element: savedElement } });
    }

    function remove(ws, data){
        if (!ws.boardId) {
            ws.send(JSON.stringify({ type: "error", data: { message: "Najpierw dołącz do tablicy" } }));
            return;
        }

        const deletedId = elementsService.remove({ boardId: ws.boardId, elementId: data.elementId });

        rooms.broadcast(ws.boardId, { type: "element:deleted", data: { elementId: deletedId } });
    }

    return { "element:add": add, "element:delete": remove };
}
