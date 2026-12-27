export function createBoardHandlers({ boardsService }) {
    function join(ws, data) {
        const board = boardsService.get(data.boardId);
        ws.boardId = board.id;
        ws.send(JSON.stringify({ type: "board:joined", data: { board } }));
    }

    return { "board:join": join };
}