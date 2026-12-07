import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { loginSchema, registerSchema } from "./auth.schemas.js";
import * as authService from "./auth.service.js";

const router = Router();

// POST /api/auth/register -> crea la cuenta y devuelve { user, token }
router.post("/register", validate({ body: registerSchema }), async (req, res) => {
  const result = await authService.register(req.validated.body);
  res.status(201).json(result);
});

// POST /api/auth/login -> devuelve { user, token }
router.post("/login", validate({ body: loginSchema }), async (req, res) => {
  const result = await authService.login(req.validated.body);
  res.json(result);
});

export default router;
