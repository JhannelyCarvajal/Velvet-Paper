import {Router} from "express";
import bcrypt from "bcryptjs";
import {z} from "zod";
import {auth} from "../../middleware/auth.js";
import {prisma} from "../../config/prisma.js";
const router=Router();
router.use(auth);
router.get("/estrellas",async(req,res,next)=>{
  try{
    if(req.user.role!=="CUSTOMER")return res.sendStatus(403);
    const uid=BigInt(req.user.sub);
    const [row]=await prisma.$queryRaw`SELECT
      (SELECT count(*) FROM orders o WHERE o.user_id=${uid} AND o.total>=20 AND o.status<>'CANCELLED' AND (o.status='DELIVERED' OR EXISTS(SELECT 1 FROM payments p WHERE p.order_id=o.id AND p.status IN ('APPROVED','PAID')))) AS orders,
      (SELECT count(*) FROM custom_notebook_requests WHERE user_id=${uid} AND status='COMPLETED' AND quoted_price>25) AS notebooks,
      (SELECT coalesce(sum(reward_id),0) FROM reward_redemptions WHERE user_id=${uid}) AS spent`;
    const rewards=await prisma.$queryRaw`SELECT id,name,description,active FROM rewards WHERE active ORDER BY id`;
    res.json({earned:Number(row.orders)+Number(row.notebooks),spent:Number(row.spent),rewards});
  }catch(error){next(error)}
});
router.patch("/password",async(req,res,next)=>{
  try{
    const d=z.object({current:z.string().min(1),password:z.string().min(9,"Usa al menos 9 caracteres.").max(100).regex(/[A-Z]/,"Añade una mayúscula.").regex(/[0-9]|[^\p{L}\p{N}]/u,"Añade un número o símbolo.")}).parse(req.body);
    const user=await prisma.user.findUnique({where:{id:BigInt(req.user.sub)}});
    if(!await bcrypt.compare(d.current,user.passwordHash))return res.status(400).json({error:"La contraseña actual es incorrecta."});
    await prisma.user.update({where:{id:user.id},data:{passwordHash:await bcrypt.hash(d.password,12)}});
    res.json({ok:true});
  }catch(error){next(error)}
});
export default router;
