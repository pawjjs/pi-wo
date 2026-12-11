export function createBoardsRepository(db) {
    function findById(id) {
        return db.prepare("SELECT * FROM boards WHERE id = ?").get(id) ?? null;
    }

    return { findById };
}