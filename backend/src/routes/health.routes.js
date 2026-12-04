import { Router } from "express";

const router = Router();

// GET /api/health -> comprueba que el servidor está vivo
router.get("/", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
