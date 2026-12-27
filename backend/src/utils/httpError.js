// Funkcja pomocnicza zwracająca obiekt error wraz z kodem błedu (statusem) i wiadomością, głownie po to by nie pisać tego samego identycznego kodu w wielu miejscach i w wielu plikakach Service.
export function createHttpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}