function toElement(row) {
    if (!row) return null;

    return {
        id: row.id,
        boardId: row.board_id,
        authorId: row.author_id,
        type: row.type,
        data: JSON.parse(row.data),
        version: row.version,
        createdAt: row.created_at,
    };
}

export function createElementsRepository(db){
    function findById(id) { 
        const row=db.prepare(`SELECT * FROM elements WHERE id = ?`).get(id) ?? null
        return toElement(row);
    }

    function findByBoardId(boardId) {
        const rows=db.prepare(`
            SELECT * FROM elements
            WHERE board_id = ?
            ORDER BY created_at ASC, rowid ASC
        `).all(boardId)

        return rows.map(toElement);
    }

    function create({ id, boardId, authorId, type, data }){
        db.prepare(`
                INSERT INTO elements (id, board_id, author_id, type, data)
                VALUES (?, ?, ?, ?, ?)
            `).run(id, boardId, authorId, type, JSON.stringify(data))
        
        return findById(id)
    }

    function deleteById({ id, boardId }){
        const result=db.prepare(`
            DELETE FROM elements
            WHERE id= ? AND board_id = ?    
        `).run(id, boardId)

        return result.changes > 0;
    }

    return {
        findById,
        findByBoardId,
        create,
        deleteById
    }
}