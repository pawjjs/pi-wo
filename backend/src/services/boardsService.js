import { createHttpError } from "../utils/httpError.js";

export function createBoardsService(boardsRepository) {
    function get(id) {
        const board = boardsRepository.findById(id);

        if (!board) {
            throw createHttpError(404, "Tablica nie istnieje");
        }

        return board;
    }

    function getForUser(userId) {
        return boardsRepository.findByUserId(userId);
    }

    return { get, getForUser };
}
