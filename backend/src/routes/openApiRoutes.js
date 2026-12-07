import { Router } from "express";
import { testget, testpost } from "../controllers/openApiController.js";

const router = Router();

router.post("/testpost", testpost);
router.get("/testget", testget);

export default router;