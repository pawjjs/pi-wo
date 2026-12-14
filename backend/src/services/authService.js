import bcrypt from "bcrypt"

// genSalt generuje losowy napisz zawierajacy 3 informacje (drugi argument w metodzie bcrypt.hash) takie jak: 
// "$2b$" - wersja algorytmu bcrypt którym ma zostać użyty do hashowania (nagłówek)
// "12$" - ile rund mieszania ma sie wykonać w hashu 2^12 = 1024 razy (nagłówek)
//  22 losowe znaki uniklne dla każdego użytkownika, tworzone są z 16 losowych bajtów (ciag zer i jedynek) branych z generatora systemu operacyjnego ()
// przykład: $2b$10$N9qo8uLOickgx2ZMRZoMye
const bcryptSalt = 12;

// bcrypt.hash tworzy hash łącząc hasło z 22 losowymi znakami z soli i wykonuje 2^n rundy gdzie n to 2 wartośc z nagłowka w tym przypadku 10, a nastepnie wynik dokleja za solą.
// dummyHash jest po to by podczas próby zalogowania na istniejący oraz nieistniejący email czas odpowiedzi serwera pozostał taki sam, bo nawet jeżeli email a co zatym idzie haslo to service bierze do porównania dummyHush (marunej czas na porównanie). Służy to jako dodatkowy sposób zabezpieczenie kont uzytkowników przed atakami sprawdzjącymi które emaile są w bazie danyhc.
const dummyHash = await bcrypt.hash("dummy-password-for-timing", bcryptSalt);

// Funckaj pomocnicza zwracająca error wraz z kodem błedu (statusem) i wiadomością, głownie po to by nie pisać tego samego identycznego kodu w wielu miejscach.
function createHttpError(status, message) {

    const error = new Error(message);
    error.status = status;

    return error;

}

// Funkcja pomocnicza zwracająca obiekt użytkownika bez hasła do kontrolera po prawidołowym wykonaniu metod register i login , głownie po to by nie pisać tego samego identycznego kodu w wielu miejscach, nie wysyłac na zewnątrz zhashowanego hasła użytkownika oraz zamienia nazwy kolumn na camelCase.
function toPublicUser(user) {
     return {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
        avatarUrl: user.avatar_url,
    }
}

// Fabryka funkcji creatAuthService
export function createAuthService({ usersRepository }) {

    async function register({username, email, password}) {
        // trim usuwa spacje, i białe znaki z stringu np "   Hello world   " bedzie po prostu "Hello world", toLowerCase zmienia wszystkie litery na małe.
        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();

        // Sprawdzamy czy użytkownik zarejestrowany na taki email istenieje
        if(usersRepository.findByEmail(normalizedEmail)) {
            // jeżeli istnieje tworzym nowy bład o danym statusie oraz wiadomości i robimy throw po to by w miejscu wywołania metody register w controllerze nastąpiło przerwanie wykonywania metody, gdyby był return wtedy pomimo bledu logika kontrolera szła by dalej (throw to negatywny return)
            throw createHttpError(409, "Konto z tym adresem email już istnieje");
        }
        // Sprawdzamy czy użytkownik o takim username istneieje
        if (usersRepository.findByUsername(normalizedUsername)) {
            // jeżeli istnieje tworzym nowy bład o danym statusie oraz wiadomości i robimy throw po to by w miejscu wywołania metody register w controllerze nastąpiło przerwanie wykonywania metody, gdyby był return wtedy pomimo bledu logika kontrolera szła by dalej (throw to negatywny return)
            throw createHttpError(409, "Ta nazwa użytkownika jest już zajęta");
        }

        // bcrypt.hash tworzy hash łącząc hasło z 22 losowymi znakami z soli i wykonuje 2^n rundy gdzie n to 2 wartośc z nagłowka w tym przypadku 10, a nastepnie wynik dokleja za solą.
        const passwordHash = await bcrypt.hash(password, bcryptSalt);
        
        // Tworzymy nowego użytwkonika w bazie dancyh  o znormalizowanych danych i zhasowanych haśle (wysyłamy obiekt do metody create w usersRepository która przyjmuje zdekonstruowany obiek o konkretnych nazwach kluczy dlatego musimy uwzglednić je i tutaj ponieważ zmienne trzymaja nazwe i email nazywaja sie innaczej niż tam, w passwordhash jest to opocjonalne ze wzgledu na te samą nazwe ale zostawione dla ujednolicenia kodu), 
        const user = usersRepository.create({username: normalizedUsername, email: normalizedEmail, passwordHash: passwordHash});

        // Zwracamy do kontrolera obiekt nowego użytkownika 
        return toPublicUser(user);
    }

    async function login({email, password}) {
        // trim usuwa spacje, i białe znaki z stringu np "   Hello world   " bedzie po prostu "Hello world", toLowerCase zmienia wszystkie litery na małe.
        const normalizedEmail = email.trim().toLowerCase();
        
        // Szukamy użytkownika zarejestrowanego na podany w formularzu logowania Email i przypisujemy go do zmeinnej user, jeżeli takiego nie ma user = null
        const user = usersRepository.findByEmail(normalizedEmail);

        // Porównujemy wpisane hasło z hashem istenijaćym w obiekcie użytkowniaka z bazy, jeżeli są takie same zmiena isValid = true jeżeli nie isValid = false
        // Poniewaz odwołujemy sie do obiektu user zainm go sprawdzimy używamy "?" czyli że może miec wartość null. Jeżeli user == null (konto nie istnieje) user?.password_hash zwraca undefined zamiast błedu, a w tedy wykonuje sie "?? dummyHash" który podstawia zamiast undefined zdefiniowany na początku hasha i porównuje go z hasłem podanym w formularzu. Robimy to po to by podczas próby zalogowania na istniejący oraz nieistniejący email czas odpowiedzi serwera pozostał taki sam, bo nawet jeżeli email a co zatym idzie haslo to service bierze do porównania dummyHush (marunej czas na porównanie). Służy to jako dodatkowy sposób zabezpieczenie kont uzytkowników przed atakami sprawdzjącymi które emaile są w bazie danych.
        const isValid = await bcrypt.compare(password, user?.password_hash ?? dummyHash);

        // ! to negacja czyli false = true, true = false
        // Pamietać trzeba że if sie wykonuje wtedy gdy warunki są prawdą jezeli wiec jezeli user = null (null jest uznawany jako false) oraz isValid = false trzeba zastosować negacje by if widział je jako true.
        // Sprawdzamy czy użytkownik nie istnieje lub czy hasła nie są takie same
        if (!user || !isValid) {
            // jeżeli któryś z warunków jest prwadziwy tworzym nowy bład o danym statusie oraz wiadomości i robimy throw po to by w miejscu wywołania metody login w controllerze nastąpiło przerwanie wykonywania metody, gdyby był return wtedy pomimo bledu logika kontrolera szła by dalej (throw to negatywny return)
            throw createHttpError(401, "Nieprawidłowy email lub hasło");
        }

        // Zwracamy do kontrolera obiekt zalogowanego użytkownika 
        return toPublicUser(user);
    }
    // zwracamy funckje na zewnątrz by potem móc je wywoływać jako metode zmiennej podpietej pod createAuthService np authService.register
    return {
        register,
        login
    };
}