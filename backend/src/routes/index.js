import { Router } from "express";
import ApiRoute from "./openApiRoutes.js";

// tworzymy fabrykę po to by móc przekazywać obiekty Routerów (np. authRouter)
export function createApiRouter({ boardsRouter, authRouter }) {
    const router = Router();

    router.use("/swagger", ApiRoute);

    router.use("/boards", boardsRouter);

    // przekazujemy obiekt authRouter jako drugi argument metody use w którym zdefiniowane są trasy POST (router.post), prowadzące żądanie do odpowiedniego endpointu (po drodze żądanie musi przejść przez podane wcześniej middleware)
    router.use("/auth", authRouter);

    return router;
}