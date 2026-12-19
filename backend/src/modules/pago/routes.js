import { Router } from "express";
import * as controller from "./controller.js";
import { auth, soloAdmin } from "../../middleware/auth.js";

const router = Router();
router.get("/qr", controller.getQr);
router.put("/qr", auth, soloAdmin, controller.updateQr);

export default router;
