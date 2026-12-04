import { prisma } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { verifyToken } from "../utils/jwt.js";

// Protege una ruta: exige "Authorization: Bearer <token>" y deja el usuario en req.user.
export const requireAuth = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new AppError("No autenticado: falta el token Bearer", 401));
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "El token expiró, inicie sesión de nuevo"
        : "Token inválido";
    return next(new AppError(message, 401));
  }

  const userId = Number(payload.sub);
  // Si el usuario fue eliminado, el token deja de servir
  const user = Number.isInteger(userId)
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true },
      })
    : null;
  if (!user) {
    return next(new AppError("El usuario del token ya no existe", 401));
  }

  req.user = user;
  next();
};
