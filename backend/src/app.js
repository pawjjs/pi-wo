import express from "express";
import apiRouter from "./routes/index.js";
import YAML from "yaml";
import swaggerUI from "swagger-ui-express";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const app = express();

app.use(express.json());

// swagger

const swaggerSpec = YAML.parse(
    readFileSync(new URL("./openapi.yaml", import.meta.url), "utf8")
);

// logger
app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl}`);    
    next();
});

app.use("/api/v1", apiRouter);
app.use("/swagger", swaggerUI.serve, swaggerUI.setup(swaggerSpec));
app.use("/images", express.static(fileURLToPath(new URL("../images", import.meta.url))));

app.use((req, res) => {
    res.status(404).json({ error: "Not Found" });
});

app.use(express.static(fileURLToPath(new URL("../../frontend", import.meta.url))));

// error handler
app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(err.status ?? 500).json({ error: err.status ? err.message : "Internal Server Error" });
});

export default app;