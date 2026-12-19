import { matchedData } from "express-validator";

// Funkcja fabrykująca (fabryka) createAuthController
export function createAuthController(authService){

    // funkcja rejestracji przyjmująca żądania HTTP (req) post /api/v1/auth/register
    async function register(req, res) {

        // matchedData(req) pobiera z req wyłącznie pola sprawdzone wcześniej przez reguły w authValidator. Przydatne, gdy JSON przesłany w req.body zawiera też pola, których nie potrzebujemy.
        const { username, email, password } = matchedData(req);

        // wywołujemy metodę register z obiektu fabryki authService, jeżeli dane przejdą poprawnie przez zdefiniowaną funkcję register w authService to zostanie zwrócony obiekt z danymi użytkownika i przypisany do zmiennej user (jeżeli dane nie przejdą przez metodę to authService wyrzuca (throw) błąd co automatycznie powoduje przerwanie wykonywania metody, sam błąd jest łapany przez error handler w app.js)
        const user = await authService.register({username, email, password});

        // zwracamy odpowiedź serwera ze statusem 201 wraz z obiektem posiadającym pole message i obiekt user  w JSON-ie
        return res.status(201).json({
            message: "Rejestracja zakończona pomyślnie",
            user
        });

    }
    // funkcja logowania przyjmująca żądania HTTP (req) post /api/v1/auth/login
    async function login(req, res) {
        // matchedData pobiera z req wyłącznie pola sprawdzone wcześniej przez reguły w authValidator 
        const {email, password} = matchedData(req);

        // wywołujemy metodę login z obiektu fabryki authService. Jeżeli dane są poprawne, wraca obiekt użytkownika, a jeśli nie, leci throw (dopiero po sprawdzeniu bcrypt z hashem z bazy lub dummyHash), tak samo jak w register, Express  sam łapie błąd z async i przekazuje go do error handlera w app.js 
        const user = await authService.login({email, password});
        
        // zwracamy odpowiedź serwera ze statusem 200 wraz z obiektem posiadającym pole message i obiekt user  w JSON-ie

        return res.status(200).json({
            message: "Logowanie powiodło się",
            user
        });
    }
    
    // zwracam obiekt z funkcjami na zewnątrz
    return {
        register,
        login
    };


}