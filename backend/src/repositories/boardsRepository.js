export function createBoardsRepository(db) {
    function findById(id) {
        return db.prepare("SELECT * FROM boards WHERE id = ?").get(id) ?? null;
    }

    function findByUserId(userId) {
        return db.prepare(`
            SELECT * FROM boards
            WHERE owner_id = ?
               OR id IN (SELECT board_id FROM board_members WHERE user_id = ?)
            ORDER BY updated_at DESC
        `).all(userId, userId);
    }

    return { findById, findByUserId  };
}