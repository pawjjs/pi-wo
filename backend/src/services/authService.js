import bcrypt from "bcrypt"

// bcrypt.genSalt generuje losowy napis zawierajacy 3 informacje (drugi argument w metodzie bcrypt.hash) takie jak: 
// "$2b$" - wersja algorytmu bcrypt który ma zostać użyty do hashowania (nagłówek)
// "12$" - ile rund mieszania ma sie wykonać w hashu 2^12 = 4096 razy (nagłówek)
//  22 losowe znaki unikalne dla każdego użytkownika, tworzone są z 16 losowych bajtów (ciag zer i jedynek) branych z generatora systemu operacyjnego ()
// przykład: $2b$12$N9qo8uLOickgx2ZMRZoMye

// To jest koszt hashowania dla bcrypta czyli do jakiej potęgi ma podnieść liczbe 2, by z tego wyszła liczba rund mieszania. Podajemy liczbę jako drugi argument metody bcrypt.hash zamiast gotowej soli z genSalt po to by podczas wywołania za każdym razem generowała sie unikalna sól dla zarejestrowanego użytkownika
const bcryptSalt = 12;

// bcrypt.hash tworzy hash łącząc hasło z 22 losowymi znakami z soli i wykonuje 2^n rundy gdzie n to druga wartość z nagłówka w tym przypadku 12, a nastepnie wynik dokleja za solą.

// dummyHash jest po to by podczas próby zalogowania na istniejący oraz nieistniejący email czas odpowiedzi serwera pozostał taki sam, bo nawet jeżeli konto o takim mailu nie istnieje, service bierze do porównania dummyHash (marnuje czas na porównanie). Służy to jako dodatkowy sposób zabezpieczenie kont użytkowników przed atakami sprawdzającymi które emaile są w bazie danych.
const dummyHash = await bcrypt.hash("dummy-password-for-timing", bcryptSalt);

// Funkcja pomocnicza zwracająca obiekt error wraz z kodem błedu (statusem) i wiadomością, głownie po to by nie pisać tego samego identycznego kodu w wielu miejscach.
function createHttpError(status, message) {

    const error = new Error(message);
    error.status = status;

    return error;

}

// Funkcja pomocnicza zwracająca obiekt użytkownika bez hasła do kontrolera po prawidłowym wykonaniu metod register i login , głownie po to by nie pisać tego samego identycznego kodu w wielu miejscach, nie wysyłac na zewnątrz zhashowanego hasła użytkownika oraz zamienia nazwy kolumn na camelCase.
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

// Funkcja fabrykująca (fabryka) createAuthService()
export function createAuthService({ usersRepository }) {

    async function register({username, email, password}) {
        // trim usuwa spacje, i białe znaki z stringu np "   Hello world   " bedzie po prostu "Hello world", toLowerCase zmienia wszystkie litery na małe.
        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();

        // Sprawdzamy czy użytkownik zarejestrowany na taki email istnieje
        if(usersRepository.findByEmail(normalizedEmail)) {
            // jeżeli istnieje tworzymy nowy błąd o danym statusie oraz wiadomości i go wyrzucamy (throw). Throw przerywa wykonywanie metody zarówno w serwisie, jak i w kontrolerze, a express przekazuje bład prosto do error handlera w app.js. (gdyby był return wtedy pomimo bledu logika kontrolera szła by dalej więc trzeba by było zrobić dodatkowego if-a ze sprawdzeniem)
            throw createHttpError(409, "Konto z tym adresem email już istnieje");
        }
        // Sprawdzamy czy użytkownik o takim username istnieje
        if (usersRepository.findByUsername(normalizedUsername)) {
            // jeżeli istnieje tworzym nowy bład o danym statusie oraz wiadomości i go wyrzucamy (throw). Throw przerywa wykonywanie metody zarówno w serwisie, jak i w kontrolerze, a express przekazuje bład prosto do error handlera w app.js. (gdyby był return wtedy pomimo bledu logika kontrolera szła by dalej więc trzeba by było zrobić dodatkowego if-a z sprawdzeniem)
            throw createHttpError(409, "Ta nazwa użytkownika jest już zajęta");
        }

        // bcrypt.hash tworzy hash łącząc hasło z 22 losowymi znakami z soli i wykonuje 2^n rundy gdzie n to 2 wartość z nagłowka w tym przypadku 12, a nastepnie wynik dokleja za solą.
        const passwordHash = await bcrypt.hash(password, bcryptSalt);
        
        // Tworzymy nowego użytkownika w bazie danych o znormalizowanych danych i zhaszowanym haśle (wysyłamy obiekt do metody create w usersRepository która przyjmuje destrukturyzowany obiekt o konkretnych nazwach kluczy dlatego musimy uwzględnić je i tutaj ponieważ zmienne trzymające nazwę i email nazywają sie inaczej niż tam, w passwordhash jest to opcjonalne ze wzgledu na te samą nazwe ale zostawione dla ujednolicenia kodu), 
        const user = usersRepository.create({username: normalizedUsername, email: normalizedEmail, passwordHash: passwordHash});

        // Zwracamy do kontrolera obiekt nowego użytkownika 
        return toPublicUser(user);
    }

    async function login({email, password}) {
        // trim usuwa spacje, i białe znaki z stringu np "   Hello world   " bedzie po prostu "Hello world", toLowerCase zmienia wszystkie litery na małe.
        const normalizedEmail = email.trim().toLowerCase();
        
        // Szukamy użytkownika zarejestrowanego na podany w formularzu logowania Email i przypisujemy go do zmiennej user, jeżeli takiego nie ma user = null
        const user = usersRepository.findByEmail(normalizedEmail);

        // Porównujemy wpisane hasło z hashem istniejącym w obiekcie użytkownika z bazy, jeżeli są takie same zmienna isValid = true jeżeli nie isValid = false
        // Ponieważ odwołujemy sie do obiektu user zanim go sprawdzimy używamy "?" czyli że może mieć wartość null. Jeżeli user == null (konto nie istnieje) user?.password_hash zwraca undefined zamiast błędu, a wtedy wykonuje sie "?? dummyHash" który podstawia zamiast undefined zdefiniowany na początku hasha i porównuje go z hasłem podanym w formularzu. Robimy to po to by podczas próby zalogowania na istniejący oraz nieistniejący email czas odpowiedzi serwera pozostał taki sam, bo nawet jeżeli konto nie istnieje, service bierze do porównania dummyHash (marnuje czas na porównanie). Służy to jako dodatkowy sposób zabezpieczenie kont uzytkowników przed atakami sprawdzającymi które emaile są w bazie danych.
        const isValid = await bcrypt.compare(password, user?.password_hash ?? dummyHash);

        // ! to negacja czyli false = true, true = false
        // Pamietać trzeba że if sie wykonuje wtedy gdy warunki są prawdą jeżeli więc  user = null (null jest uznawany jako false) oraz isValid = false trzeba zastosować negacje by if widział je jako true.
        // Sprawdzamy czy użytkownik nie istnieje lub czy hasła nie są takie same
        if (!user || !isValid) {
            // jeżeli konto nie istnieje lub hasło nie pasuje tworzym nowy błąd o danym statusie oraz wiadomości i go wyrzucamy (throw). Throw przerywa wykonywanie metody zarówno w serwisie, jak i w kontrolerze, a express przekazuje błąd prosto do error handlera w app.js. (gdyby był return wtedy pomimo bledu logika kontrolera szła by dalej więc trzeba by było zrobić dodatkowego if-a z sprawdzeniem)
            throw createHttpError(401, "Nieprawidłowy email lub hasło");
        }

        // Zwracamy do kontrolera obiekt zalogowanego użytkownika 
        return toPublicUser(user);
    }
    // zwracamy obiekt z funkcjami na zewnątrz by potem móc je wywoływać jako metody zmiennej podpiętej pod createAuthService np. authService.register
    return {
        register,
        login
    };
}