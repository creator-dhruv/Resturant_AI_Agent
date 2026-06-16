import { Router } from "express";
import { searchAgentController } from "../controllers/search.controller.js";

const router = Router();

// POST /api/search  { "query": "..." }
router.post("/", searchAgentController);

export default router;

