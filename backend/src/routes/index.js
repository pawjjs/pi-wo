import express from "express";
import ApiRoute from "./openApiRoutes.js";

const router = express.Router();

router.use("/swagger", ApiRoute);

export default router;