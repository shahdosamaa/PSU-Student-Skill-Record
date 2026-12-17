import { Router } from "express";
import { getAcademicYears } from "./academic-years.controller.js";

const router = Router();

router.get("/", getAcademicYears);

export default router;