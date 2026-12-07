import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import usersRoutes from "../modules/users/users.routes.js";
import categoriesRoutes from "../modules/categories/categories.routes.js";
import transactionsRoutes from "../modules/transactions/transactions.routes.js";
import budgetsRoutes from "../modules/budgets/budgets.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/categories", categoriesRoutes);
router.use("/transactions", transactionsRoutes);
router.use("/budgets", budgetsRoutes);

export default router;
