import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { idParamSchema, validate } from "../../middlewares/validate.js";
import { categorySchema, listCategoriesQuerySchema } from "./categories.schemas.js";
import * as categoriesService from "./categories.service.js";

const router = Router();
router.use(requireAuth);

// GET /api/categories?type=EXPENSE
router.get("/", validate({ query: listCategoriesQuerySchema }), async (req, res) => {
  res.json(await categoriesService.list(req.user.id, req.validated.query));
});

// POST /api/categories
router.post("/", validate({ body: categorySchema }), async (req, res) => {
  res.status(201).json(await categoriesService.create(req.user.id, req.validated.body));
});

// GET /api/categories/:id
router.get("/:id", validate({ params: idParamSchema }), async (req, res) => {
  res.json(await categoriesService.getById(req.user.id, req.validated.params.id));
});

// PUT /api/categories/:id
router.put("/:id", validate({ params: idParamSchema, body: categorySchema }), async (req, res) => {
  res.json(await categoriesService.update(req.user.id, req.validated.params.id, req.validated.body));
});

// DELETE /api/categories/:id
router.delete("/:id", validate({ params: idParamSchema }), async (req, res) => {
  await categoriesService.remove(req.user.id, req.validated.params.id);
  res.status(204).end();
});

export default router;