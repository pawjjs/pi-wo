import { validationResult } from "express-validator";

// Middleware, do którego trafia obiekt żądania HTTP (req) po przejściu req.body przez reguły walidacji (np. w authValidator.js) wraz z ewentualnymi błędami.
export function handleValidationErrors(req, res, next){
    // Wyciągamy z obiektu żądania (req) za pomocą metody validationResult z biblioteki "express-validator" raport błędów, które dopisały tam wcześniej reguły walidacji (np. body("email")).
    // Jeśli wszystkie pola przeszły reguły poprawnie (bez niezgodności/błędu), raport jest pusty, w przeciwnym razie zawiera wiadomości z .withMessage().
    const errors = validationResult(req);

    // jeżeli raport jest pusty zwracamy next() czyli przechodzimy do kolejnego middleware/kontrolera (np. authController)
    if (errors.isEmpty()) {
        return next();
    }
    // jeżeli raport nie jest pusty i posiada informacje o błędach, przerywamy żądanie i zwracamy  status 400 wraz z odpowiedzią JSON w środku której znajduje się klucz "error" z wartością jako obiekt opisujący problem (kod błędu, wiadomość ogólna błędów i szczegóły takie jak miejsce wystąpienia niezgodności/błędu i wiadomość do niego dołączona). 
    return res.status(400).json({
        error: {
            code: "VALIDATION_ERROR",
            message: "Invalid request data",
            // szczegóły błędów - po jednym błędzie dla każdego błędnego pola/niepoprawnej wartości klucza (onlyFirstError)
            // errors.array zmienia raport na tablicę obiektów a .map() tworzy z niej nową tablicę  obiektów tylko z potrzebnymi polami (path, msg) i wstawia ją jako wartość klucza details
            details: errors.array({onlyFirstError: true}).map(({path, msg}) => ({
                field: path,
                message: msg
            }))
            
        }

    });
}