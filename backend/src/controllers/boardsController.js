export function createBoardsController(boardsService) {
    function getById(req, res) {
        const board = boardsService.get(req.params.id);
        res.json(board);
    }

    return { getById };
}