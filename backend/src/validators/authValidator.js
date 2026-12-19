import { body } from "express-validator";

// Każde żądanie HTTP POST tworzy w Expressie obiekt żądania (req), w którym  JSON z formularza siedzi w req.body. Reguły body("klucz") z "express-validator" sprawdzają i oczyszczają te pola. Jeżeli reguła nie jest spełniona, dopisują błąd z .withMessage() do req.

// do metody body dopisywane są kolejne metody dzielące się na dwa rodzaje:
// - oczyszczające/formatujące zawartość klucza: .trim() .normalizeEmail()
// - sprawdzające zawartość klucza: .isString(), .isLength(), .isEmail(), .notEmpty() dodatkowo dopisujemy do nich wiadomość zwrotną .withMessage
// .bail() zatrzymuje dalsze sprawdzanie tylko dla tego jednego pola i przechodzi do kolejnego klucza jeżeli wystąpiła niezgodność.

// Każda taka metoda body jest swego rodzaju samodzielnym middlewarem, który wykonuje next() np dla /register
// body("username") -next()-> body("email") -next()-> body("password") -next()-> handleValidationErrors -next()-> authController.register

// Zestaw reguł walidacyjnych dla danych z formularza rejestracyjnego (req.body z żądania HTTP)
export const registerValidation = [
    body("username")
        .isString().withMessage("Nazwa użytkownika musi być tekstem").bail()
        .trim()
        .isLength({ min: 3, max: 30 }).withMessage("Nazwa użytkownika musi mieć od 3 do 30 znaków"),

    body("email")
        .isString().withMessage("Email musi być tekstem").bail()
        .trim()
        .isEmail().withMessage("Niepoprawny format adresu e-mail")
        .normalizeEmail(),

    body("password")
        .isString().withMessage("Hasło musi być tekstem").bail()
        .isLength({ min: 8, max: 72 }).withMessage("Hasło musi mieć od 8 do 72 znaków"),
];
// Zestaw reguł walidacyjnych dla danych z formularza logowania (req.body z żądania HTTP)
export const loginValidation = [
    body("email")
        .isString().withMessage("E-mail musi być tekstem").bail()
        .trim()
        .isEmail().withMessage("Niepoprawny format adresu e-mail")
        .normalizeEmail(),

    body("password")
        .isString().withMessage("Hasło musi być tekstem").bail()
        .notEmpty().withMessage("Hasło jest wymagane"),
];