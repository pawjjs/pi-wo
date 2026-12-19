// Funkcja fabrykująca (fabryka) createUsersRepository
export function createUsersRepository(db){
    // metody .get() .all() czy .run() wykonują zapytanie SQL, każda z nich jest używana do innych rodzajów zapytań i zwracają inne rzeczy
    // get dla SELECT zwraca 1 obiekt (wiersz z tabeli)
    // all dla SELECT zwraca tablicę obiektów np wszystkich userów
    // run dla INSERT, UPDATE, DELETE zwraca obiekt (result) przypominający raport/rezultat wykonanego zapytania z dwiema wartościami: changes - ile wierszy zostało dodanych/zmienionych/usuniętych oraz lastInsertRowid - ID ostatniego wiersza dodanego przez INSERT (przy UPDATE/DELETE nie dotyczy)

    // funkcja do szukania istniejącego użytkownika po id
    function findById(id) { 
        // Przygotowanie zapytania SQL wraz z metodą get przyjmującą argument id, która wstawia wartość argumentu w miejsce "?" i wykonuje przygotowane zapytanie oraz zwraca obiekt jednego użytkownika (cały wiersz z bazy danych) lub null, jeśli go nie ma 
        return db.prepare("SELECT * FROM users WHERE id = ?").get(id) ?? null
    }

    // funkcja do szukania istniejącego użytkownika po emailu 
    function findByEmail(email) {
        // Przygotowanie zapytania SQL wraz z metodą get przyjmującą argument email, która wstawia wartość argumentu w miejsce "?" i wykonuje przygotowane zapytanie oraz zwraca obiekt jednego użytkownika (cały wiersz z bazy danych) lub null, jeśli go nie ma 
        return db.prepare("SELECT * FROM users WHERE email = ?").get(email) ?? null;
    }

    // funkcja do szukania istniejącego użytkownika po jego nazwie 
    function findByUsername(username) {
        // Przygotowanie zapytania SQL wraz z metodą get przyjmującą argument username, która wstawia wartość argumentu w miejsce "?" i wykonuje przygotowane zapytanie oraz zwraca obiekt jednego użytkownika (cały wiersz z bazy danych) lub null, jeśli go nie ma 
        return db.prepare("SELECT * FROM users WHERE username = ?").get(username) ?? null;
    }

    // funkcja do utworzenia nowego użytkownika w bazie, przyjmuje jako parametry obiekt z trzema polami klucz: wartość (destrukturyzacja obiektu zamiast pisania np. data.username itd.).
    function create({ username, email, passwordHash }) {
        // Przygotowanie zapytania SQL wraz z metodą run przyjmującą argumenty (username, email, passwordHash), która wstawia wartości argumentów w miejsce "?" i wykonuje przygotowane zapytanie oraz zwraca raport w formie obiektu z ilością zmienionych/dodanych wierszy (changes) oraz id ostatnio dodanego wiersza (lastInsertRowid).
        const result = db
            .prepare("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)")
            .run(username, email, passwordHash);
        
        // przekazujemy id dodanego wiersza do funkcji "findById" i zwracamy jej wynik (obiekt dodanego użytkownika)
        return findById(result.lastInsertRowid);
    }
    // zwracamy obiekt z funkcjami na zewnątrz, by potem móc je wywoływać jako metody zmiennej podpiętej pod createUsersRepository np usersRepository.findByEmail
    return {
        findById,
        findByEmail,
        findByUsername,
        create,
    };
}