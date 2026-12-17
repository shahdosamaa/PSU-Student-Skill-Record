
import { Router } from "express";
import { getStats } from "./dashboard.controller.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";

const router = Router();

router.get(
  "/stats",
  authenticate,
  authorize("ADMIN"),
  getStats
);

export default router;
