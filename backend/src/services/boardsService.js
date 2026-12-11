export function createBoardsService(boardsRepository) {
    function get(id) {
        const board = boardsRepository.findById(id);

        if (!board) {
            const err = new Error("Tablica nie istnieje");
            err.status = 404;
            throw err;
        }

        return board;
    }

    return { get };
}