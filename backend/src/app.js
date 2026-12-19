import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { config } from "./config/config.js";
import cuentas from "./modules/accounts/routes.js";
import catalogo from "./modules/catalogo/routes.js";
import favoritos from "./modules/favoritos/routes.js";
import carrito from "./modules/carrito/routes.js";
import pedidos from "./modules/pedidos/routes.js";
import cuadernos from "./modules/cuadernos/routes.js";
import pago from "./modules/pago/routes.js";

const allowedOrigins = new Set([config.webUrl]);
const isDevelopment = process.env.NODE_ENV !== "production";
const localDevelopmentOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.has(origin) ||
        (isDevelopment && localDevelopmentOrigin.test(origin))
      ) {
        return callback(null, true);
      }

      return callback(new Error("Origen no permitido por CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "3mb" }));
app.use(cookieParser());
app.set("json replacer", (_key, value) =>
  typeof value === "bigint" ? value.toString() : value,
);

app.get("/api/health", (_request, response) => response.json({ ok: true }));
app.use("/api/accounts", cuentas);
app.use("/api/catalogo", catalogo);
app.use("/api/favoritos", favoritos);
app.use("/api/carrito", carrito);
app.use("/api/pedidos", pedidos);
app.use("/api/cuadernos", cuadernos);
app.use("/api/pago", pago);
app.use((error, _request, response, _next) =>
  response.status(error.status || 500).json({
    error: error.message || "Error interno",
  }),
);
