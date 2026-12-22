PRAGMA foreign_keys = ON;

-- Tabela - Użytkownicy
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    avatar_url TEXT DEFAULT '../images/default.jpg'
) STRICT;

-- Tabela - Tablice do rysowania
CREATE TABLE IF NOT EXISTS boards (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    owner_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
) STRICT;

-- Tabela - Członkowie tablic 
CREATE TABLE IF NOT EXISTS board_members (
    board_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('owner', 'editor', 'viewer')),
    joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (board_id, user_id),
    FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) STRICT;

-- Tabela - Elementy rysowane na tablicy 
CREATE TABLE IF NOT EXISTS elements (
    id TEXT PRIMARY KEY,
    board_id TEXT NOT NULL,
    author_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('freedraw', 'line', 'rectangle', 'ellipse')),
    data TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) STRICT;

-- Tabela - Wiadomości na czacie tablicy 
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    board_id TEXT NOT NULL,
    author_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) STRICT;

-- Tabela - Refresh tokeny 
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) STRICT;

-- Indexy na najbardziej ruchliwych kolumnach 
CREATE INDEX IF NOT EXISTS idx_elements_board_id ON elements(board_id);
CREATE INDEX IF NOT EXISTS idx_messages_board_id ON messages(board_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);

INSERT OR IGNORE INTO users (username, email, password_hash, role) VALUES
    ('user1', 'user1@student.pb.edu.pl', 'hash1', 'user'),
    ('user2', 'user2@student.pb.edu.pl', 'hash2', 'user'),
    ('admin', 'admin@protonmail.com', 'hash3', 'admin');

INSERT OR IGNORE INTO boards (id, title, owner_id) VALUES
    ('board_1', 'Tablica 1', 3),
    ('board_2', 'Tablica 2', 3);

-- SELECT patrzy czy już jest w bazie, WHERE NOT EXISTS po to aby nie dodawało sie w nieskończoność

INSERT INTO messages (board_id, author_id, content)
SELECT 'board_1', 1, 'Pierwszy message'
WHERE NOT EXISTS (
    SELECT 1 FROM messages
    WHERE board_id = 'board_1' AND author_id = 1 
    AND content = 'Pierwszy message'
);

INSERT INTO messages (board_id, author_id, content)
SELECT 'board_1', 2, 'Drugi message'
WHERE NOT EXISTS (
    SELECT 1 FROM messages
    WHERE board_id = 'board_1' AND author_id = 2 
    AND content = 'Drugi message'
);

INSERT INTO messages (board_id, author_id, content)
SELECT 'board_1', 3, 'Message od admina'
WHERE NOT EXISTS (
    SELECT 1 FROM messages
    WHERE board_id = 'board_1' AND author_id = 3 
    AND content = 'Message od admina'
);

INSERT INTO messages (board_id, author_id, content)
SELECT 'board_1', 1, 'Message od pierwszego usera'
WHERE NOT EXISTS (
    SELECT 1 FROM messages
    WHERE board_id = 'board_1' AND author_id = 1 
    AND content = 'Message od pierwszego usera'
);

INSERT INTO messages (board_id, author_id, content)
SELECT 'board_2', 2, 'Message który nie powinien się pojawić'
WHERE NOT EXISTS (
    SELECT 1 FROM messages
    WHERE board_id = 'board_2' AND author_id = 2
      AND content = 'Message który nie powinien się pojawić'
);