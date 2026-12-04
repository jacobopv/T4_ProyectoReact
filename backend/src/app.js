import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.use(cors({ origin: env.frontendUrl }));
app.use(express.json());
app.use(morgan("dev"));

app.use("/api", routes);

// Siempre al final: primero 404, luego el manejador de errores
app.use(notFound);
app.use(errorHandler);

export default app;
