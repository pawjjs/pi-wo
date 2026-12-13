export function createUsersRepository(db){
    // metody .get() .all() czy .run() wykonują zapytanie SQL, każda z nich jest używana do innych rodzajów zapytań i zwracają inne rzeczy
    // get dla SELECT zwraca 1 obiekt (wiersz z tabeli)
    // all dla SELECT zwraca tablice obiektów np wszystkich userów
    // run dla INSERT, UPDATE, DELETE zwraca obiekt przypominający raport wykonanego zapytania z dwiema wartościami: changes - ile wierszy zostało dodanych/zmienionych oraz lastInsertRowid - id dodanego/zmienionego wiersza

    // funkcja do szukania istniejącego użytkownika po id
    function findById(id) { 
        // Przygotowanie zapytania SQL wraz z metodą get przyjmującą argument id, która wstawia wartość argumentu w miejsce "?" i wykonuje przygotowane zapytanie oraz zwraca obiekt jednego użytkownika (cały wiersz z bazy danych) 
        return db.prepare("SELECT * FROM users WHERE id = ?").get(id) ?? null
    }

    // funkcja do szukania istniejącego użytkownika po emailu 
    function findByEmail(email) {
        // Przygotowanie zapytania SQL wraz z metodą get przyjmującą argument email, która wstawia wartość argumentu w miejsce "?" i wykonuje przygotowane zapytanie oraz zwraca obiekt jednego użytkownika (cały wiersz z bazy danych) 
        return db.prepare("SELECT * FROM users WHERE email = ?").get(email) ?? null;
    }

    // funkcja do szukania istniejącego użytkownika po jego nazwie 
    function findByUsername(username) {
        // Przygotowanie zapytania SQL wraz z metodą get przyjmującą argument username, która wstawia wartość argumentu w miejsce "?" i wykonuje przygotowane zapytanie oraz zwraca obiekt jednego użytkownika (cały wiersz z bazy danych) 
        return db.prepare("SELECT * FROM users WHERE username = ?").get(username) ?? null;
    }

    // funkcja do utworzenia nowego użytkownika w bazie, przyjmuje trzy parametry przesłanego obiektu (dekonstrukcja obiektu)
    function create({ username, email, passwordHash }) {
        // Przygotowanie zapytania SQL wraz z metodą get przyjmującą argument username, która wstawia wartość argumentu w miejsce "?" i wykonuje przygotowane zapytanie oraz zwraca o obiekt z ilością zmienionyc/dodanych wierwszy (changes) oraz id zmienionych/dodanych wierszy
        const result = db
            .prepare("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)")
            .run(username, email, passwordHash);
        
        // przekazujemy id dodanego wiersza do funkcji "findById" i zwracamy jej wynik (obiekt dodanego użytkownika)
        return findById(result.lastInsertRowid);
    }
    // zwracamy funckje na zewnątrz by potem móc je wywoływać jako metode zmiennej podpietej pod createUsersRepository np usersRepository.findByEmail
    return {
        findById,
        findByEmail,
        findByUsername,
        create,
    };
}