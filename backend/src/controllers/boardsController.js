export function createBoardsController(boardsService) {
    function getById(req, res) {
        const board = boardsService.get(req.params.id);
        res.json(board);
    }

    function getAll(req, res) {
        const userId = 1; // na razie 1, pozniej z tokena bedzie brany w middleware
        res.json(boardsService.getForUser(userId));
    }

    return { getById, getAll };
}
