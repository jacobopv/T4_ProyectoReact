import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { changePasswordSchema, updateProfileSchema } from "./users.schemas.js";
import * as usersService from "./users.service.js";

const router = Router();

// Todas las rutas de /api/users requieren sesión
router.use(requireAuth);

// GET /api/users/me -> perfil del usuario autenticado
router.get("/me", async (req, res) => {
  res.json(await usersService.getProfile(req.user.id));
});

// PATCH /api/users/me -> actualiza nombre, moneda y/o presupuesto base
router.patch("/me", validate({ body: updateProfileSchema }), async (req, res) => {
  res.json(await usersService.updateProfile(req.user.id, req.validated.body));
});

// PATCH /api/users/me/password -> cambia la contraseña
router.patch("/me/password", validate({ body: changePasswordSchema }), async (req, res) => {
  await usersService.changePassword(req.user.id, req.validated.body);
  res.status(204).end();
});

// DELETE /api/users/me -> elimina la cuenta y todos sus datos
router.delete("/me", async (req, res) => {
  await usersService.deleteAccount(req.user.id);
  res.status(204).end();
});

export default router;
