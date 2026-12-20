import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import { prisma } from "../config/prisma.js";

export async function auth(req, res, next) {
  const token=req.cookies?.vp_token||req.get("authorization")?.replace(/^Bearer\s+/i,"");
  if(!token) return res.status(401).json({error:"Inicia sesión para continuar."});
  let claims;
  try { claims=jwt.verify(token,config.jwtSecret); }
  catch { return res.status(401).json({error:"Sesión inválida o vencida."}); }
  try {
    const user=await prisma.user.findUnique({where:{id:BigInt(claims.sub)},select:{role:true,isActive:true}});
    if(!user?.isActive) return res.status(401).json({error:"Cuenta desactivada o inexistente."});
    req.user={...claims,role:user.role};
    next();
  } catch(error) { next(error); }
}
export function soloComprador(req,res,next) {
  if(req.user?.role!=="CUSTOMER") return res.status(403).json({error:"Función exclusiva para compradores."});
  next();
}
export function soloAdmin(req,res,next) {
  if(req.user?.role!=="ADMIN") return res.status(403).json({error:"Acceso exclusivo del administrador."});
  next();
}
