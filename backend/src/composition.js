// boards
import { createBoardsRepository } from "./repositories/boardsRepository.js";
import { createBoardsService } from "./services/boardsService.js";
// auth
import { createUsersRepository } from "./repositories/usersRepository.js";
import { createAuthService } from "./services/authService.js";

export function createServices({ db }) {
    // boards
    const boardsRepository = createBoardsRepository(db);
    const boardsService = createBoardsService(boardsRepository);
    // auth
    const usersRepository = createUsersRepository(db);
    const authService = createAuthService({ usersRepository });

    return { authService, boardsService };
}
