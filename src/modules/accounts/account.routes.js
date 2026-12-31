import { Router } from "express";
import { createAccount } from "./account.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/role.middleware.js";

const router = Router();

router.post("/", authenticate, authorize("CUSTOMER"), createAccount);

export default router;