import {prisma} from "../../config/prisma.js";export const repository={mine:id=>prisma.order.findMany({where:{userId:BigInt(id)},include:{items:true,payment:true},orderBy:{createdAt:"desc"}}),detail:(id,u)=>prisma.order.findFirst({where:{id:BigInt(id),userId:BigInt(u)},include:{items:true,payment:true}})};

