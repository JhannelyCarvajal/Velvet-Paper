import {prisma} from "../src/config/prisma.js";
import {planes} from "../../frontend/src/datos/planes.js";
try {
  for(const [index,p] of planes.entries()){
    const existing=await prisma.notebookDesign.findFirst({where:{name:p[0]}});
    if(existing)continue;
    const description=JSON.stringify({index,materialLabel:p[1],stickerLabel:p[2],summary:p[7],materials:p[8]});
    await prisma.notebookDesign.create({data:{name:p[0],description,basePrice:0}});
  }
  console.log("Planes iniciales cargados.");
} finally {await prisma.$disconnect()}
