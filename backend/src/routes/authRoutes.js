import { Router } from "express";
import { registerValidation, loginValidation } from "../validators/authValidator.js";
import { handleValidationErrors } from "../middleware/validationMiddleware.js";

// tworzymy fabrykę po to by móc jako parametr otrzymać obiekt authController z metodami register i login
export function createAuthRouter(authController){
    const router = Router();

    // Przekierowania do  konkretnego endpointu api/v1/auth/register albo api/v1/auth/login w zależności od miejsca do którego zostało przesłane żądanie HTTP
    // żądanie HTTP(req) musi przejść po kolei przez middleware registerValidation i handleValidationErrors zanim przejdzie do metody kontrolera która ma je obsłużyć.
    // registerValidation -next()-> handleValidationErrors -next()-> authController.register
    router.post("/register", registerValidation, handleValidationErrors, authController.register);
    router.post("/login", loginValidation, handleValidationErrors, authController.login);

    return router
}

