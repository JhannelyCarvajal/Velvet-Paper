import { Router } from "express";
import { z } from "zod";
import { auth, soloComprador } from "../../middleware/auth.js";
import { prisma } from "../../config/prisma.js";
const router=Router();
router.get("/catalogo",async(_req,res,next)=>{
  try{res.json({planes:await prisma.notebookDesign.findMany({where:{active:true},select:{id:true,name:true,description:true}})})}catch(error){next(error)}
});
router.post("/",auth,soloComprador,async(req,res,next)=>{
  try {
    const d=z.object({plan:z.string().trim().min(1).max(120),size:z.enum(["A4","Carta","Oficio"]),sheets:z.number().int().min(50).max(150)}).parse(req.body);
    const design=await prisma.notebookDesign.findFirst({where:{name:d.plan,active:true}});
    if(!design)return res.status(404).json({error:"El plan seleccionado ya no está disponible."});
    const row=await prisma.notebookRequest.create({data:{userId:BigInt(req.user.sub),type:"STORE_DESIGN",designId:design.id,size:d.size,sheets:d.sheets,description:"Plan: "+design.name}});
    res.status(201).json({id:row.id});
  } catch(error){next(error)}
});
export default router;
