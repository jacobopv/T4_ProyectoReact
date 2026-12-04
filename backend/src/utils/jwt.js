import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

// Firma un token con el id del usuario en "sub" (estándar JWT).
export const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

// Devuelve el payload o lanza un error si el token es inválido o expiró.
export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);
