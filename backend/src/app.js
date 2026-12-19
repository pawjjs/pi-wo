import express from "express";
import { createApiRouter } from "./routes/index.js";
import YAML from "yaml";
import swaggerUI from "swagger-ui-express";
import { readFileSync } from "node:fs";

// Import funkcji fabrykujących (fabryk) związanych z autentykacją
import { createUsersRepository } from "./repositories/usersRepository.js";
import { createAuthService } from "./services/authService.js";
import { createAuthController } from "./controllers/authController.js";
import { createAuthRouter } from "./routes/authRoutes.js";


// swagger

const swaggerSpec = YAML.parse(
    readFileSync(new URL("./openapi.yaml", import.meta.url), "utf8")
);
// Tworzymy fabrykę createApp, po to by móc ją wywołać w server.js i przekazać bazę danych w argumencie 
export function createApp({ db }){
    const app = express();

    app.use(express.json());

    // logger
    app.use((req, res, next) => {
        console.log(`${req.method} ${req.originalUrl}`);
        next();
    });

    // Złożenie warstw auth (w niektórych miejscach podajemy parametry funkcji jako obiekt, po to by nie przejmować sie kolejnością przekazywania. Przydatne przy funkcjach mających wiele zdefiniowanych parametrów)
    const usersRepository = createUsersRepository(db);
    const authService = createAuthService({ usersRepository });
    const authController = createAuthController(authService);
    const authRouter = createAuthRouter(authController);

    // Przekazujemy Routery do funkcji zdefiniowanej w routes/index.js po to by w jednym spójnym miejscu odsyłać żądania HTTP do odpowiednich endpointów
    const apiRouter = createApiRouter({ authRouter });
    app.use("/api/v1", apiRouter);

    app.use("/swagger", swaggerUI.serve, swaggerUI.setup(swaggerSpec));

    app.use((req, res) => {
        res.status(404).json({ error: "Not Found" });
    });

    // error handler - wyłapuje rzucane (throw) error przez metody, zwraca status i wiadomość błędu albo 500 z wiadomością "Internal Server Error" przy nieoczekiwanej awarii.
    app.use((err, req, res, next) => {
        console.error(err.message);

        res.status(err.status ?? 500).json({ 
            error: err.status ? err.message : "Internal Server Error" 
        });
    });
    return app;
}
