import express from "express";
import { createApiRouter } from "./routes/index.js";
import YAML from "yaml";
import swaggerUI from "swagger-ui-express";
import { readFileSync } from "node:fs";

// boards
import { createBoardsController } from "./controllers/boardsController.js";
import { createBoardsRouter } from "./routes/boardsRoutes.js";

// auth
import { createAuthController } from "./controllers/authController.js";
import { createAuthRouter } from "./routes/authRoutes.js";

// swagger
const swaggerSpec = YAML.parse(
    readFileSync(new URL("./openapi.yaml", import.meta.url), "utf8")
);


// z wykładu to jest korzeń kompozycji, czyli punkt w ktorym zbiera sie produkty z fabryki
// moze to przypominać program.cs z .neta, gdzie wstrzykujemy zależności, 
// tutaj nie ma kontenera DI
// więc tworzymy funkcję createApp, która trzyma wszystkie zależności i zwraca gotową aplikację
// czyli w app tworzymy wszystkie warstwy, które są potrzebne
// aby połączyć to z websocketem przeżucamy serwisy i repozytoria do composition
// tak aby http i sockety mogły z nich korzystać jednoczesnie
export function createApp({ boardsService, authService }) {
    const app = express();
    app.use(express.json());

    // logger
    app.use((req, res, next) => {
        console.log(`${req.method} ${req.originalUrl}`);
        next();
    });

    // Rejestracja i tworzenie zależności dla warstw
    // tutaj kolejne warstwy otrzymują kolejne zalezności mozna to prównać
    // do konstruktora w klasie, który przyjmuje zależności i tworzy obiekt w .net
    const boardsController = createBoardsController(boardsService);
    const boardsRouter = createBoardsRouter(boardsController);

    // Złożenie warstw auth (w niektórych miejscach podajemy parametry funkcji jako obiekt, po to by nie przejmować sie kolejnością przekazywania. Przydatne przy funkcjach mających wiele zdefiniowanych parametrów)
    const authController = createAuthController(authService);
    const authRouter = createAuthRouter(authController);

    // Przekazujemy Routery do funkcji zdefiniowanej w routes/index.js po to by w jednym spójnym miejscu odsyłać żądania HTTP do odpowiednich endpointów
    const apiRouter = createApiRouter({ boardsRouter, authRouter });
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
