import { Router } from "express";
import { auth } from "../../middleware/auth.js";
import * as controller from "./controller.js";

const router = Router();
router.use(auth, (req, res, next) =>
  ["ADMIN", "EMPLOYEE"].includes(req.user.role)
    ? next()
    : res.status(403).json({ error: "Acceso exclusivo del personal." }));
router.get("/resumen", controller.resumen);
router.get("/imagenes/:id",async(req,res,next)=>{
  try{
    if(!/^\d+$/.test(req.params.id))return res.sendStatus(400);
    const {prisma}=await import("../../config/prisma.js");
    const rows=await prisma.$queryRaw`SELECT images FROM product_media WHERE product_id=${BigInt(req.params.id)}`;
    res.json({images:rows[0]?.images||[]});
  }catch(error){next(error)}
});
router.get("/:section", controller.listar);
router.post("/:section", controller.crear);
router.patch("/:section/:id", controller.actualizar);
export default router;
