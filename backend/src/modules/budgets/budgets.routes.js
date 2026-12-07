import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { idParamSchema, validate } from "../../middlewares/validate.js";
import { budgetPeriodQuerySchema, createBudgetSchema, updateBudgetSchema } from "./budgets.schemas.js";
import * as budgetsService from "./budgets.service.js";

const router = Router();
router.use(requireAuth);

// GET /api/budgets?year=2026&month=12 -> presupuestos del mes con lo gastado y su estado
router.get("/", validate({ query: budgetPeriodQuerySchema }), async (req, res) => {
  res.json(await budgetsService.list(req.user.id, req.validated.query));
});

// POST /api/budgets
router.post("/", validate({ body: createBudgetSchema }), async (req, res) => {
  res.status(201).json(await budgetsService.create(req.user.id, req.validated.body));
});

// GET /api/budgets/:id
router.get("/:id", validate({ params: idParamSchema }), async (req, res) => {
  res.json(await budgetsService.getById(req.user.id, req.validated.params.id));
});

// PUT /api/budgets/:id -> cambia el monto
router.put("/:id", validate({ params: idParamSchema, body: updateBudgetSchema }), async (req, res) => {
  res.json(await budgetsService.update(req.user.id, req.validated.params.id, req.validated.body));
});

// DELETE /api/budgets/:id
router.delete("/:id", validate({ params: idParamSchema }), async (req, res) => {
  await budgetsService.remove(req.user.id, req.validated.params.id);
  res.status(204).end();
});

export default router;