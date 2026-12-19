import {prisma} from "../../config/prisma.js";export const repository={designs:()=>prisma.notebookDesign.findMany({where:{active:true},orderBy:{name:"asc"}}),create:data=>prisma.notebookRequest.create({data}),mine:userId=>prisma.notebookRequest.findMany({where:{userId:BigInt(userId)},include:{design:true},orderBy:{createdAt:"desc"}})};

