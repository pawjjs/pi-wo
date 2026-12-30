import { Router } from "express";

export function createBoardsRouter(boardsController) {
    const router = Router();

    router.get("/", boardsController.getAll);
    router.get("/:id", boardsController.getById);

    return router;
}