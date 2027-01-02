export function createBoardHandlers({ boardsService, elementsService, rooms }) {
    function join(ws, data) {
        const board = boardsService.get(data.boardId);

        rooms.join(board.id, ws);

        ws.send(JSON.stringify({ type: "board:joined", data: { board } }));

        // wysyłamy tylko elementy z tej tablicy
        const boardElements = elementsService.getByBoardId(board.id);

        ws.send(JSON.stringify({ type: "board:snapshot", data: { elements: boardElements } }));
    }

    return { "board:join": join };
}