import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { idParamSchema, validate } from "../../middlewares/validate.js";
import { listTransactionsQuerySchema, summaryQuerySchema, transactionSchema } from "./transactions.schemas.js";
import * as transactionsService from "./transactions.service.js";

const router = Router();
router.use(requireAuth);

// GET /api/transactions?from=&to=&type=&categoryId=&q=&page=&limit=&sortBy=&order=
router.get("/", validate({ query: listTransactionsQuerySchema }), async (req, res) => {
  res.json(await transactionsService.list(req.user.id, req.validated.query));
});

// GET /api/transactions/summary?year=&month=  (va ANTES de "/:id")
router.get("/summary", validate({ query: summaryQuerySchema }), async (req, res) => {
  res.json(await transactionsService.summary(req.user.id, req.validated.query));
});

// POST /api/transactions
router.post("/", validate({ body: transactionSchema }), async (req, res) => {
  res.status(201).json(await transactionsService.create(req.user.id, req.validated.body));
});

// GET /api/transactions/:id
router.get("/:id", validate({ params: idParamSchema }), async (req, res) => {
  res.json(await transactionsService.getById(req.user.id, req.validated.params.id));
});

// PUT /api/transactions/:id
router.put("/:id", validate({ params: idParamSchema, body: transactionSchema }), async (req, res) => {
  res.json(await transactionsService.update(req.user.id, req.validated.params.id, req.validated.body));
});

// DELETE /api/transactions/:id
router.delete("/:id", validate({ params: idParamSchema }), async (req, res) => {
  await transactionsService.remove(req.user.id, req.validated.params.id);
  res.status(204).end();
});

export default router;