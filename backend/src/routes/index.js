import { Router } from "express";
import ApiRoute from "./openApiRoutes.js";

const router = Router();

router.use("/swagger", ApiRoute);

export default router;