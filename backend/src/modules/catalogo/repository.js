import { prisma } from "../../config/prisma.js";
export const repository={list:({q,category,page,size})=>prisma.product.findMany({where:{active:true,category:{active:true},...(q?{name:{contains:q,mode:"insensitive"}}:{}),...(category?{categoryId:BigInt(category)}:{})},include:{category:true,variants:{where:{active:true},select:{id:true,name:true,price:true,stock:true,attributes:true}}},orderBy:[{featured:"desc"},{name:"asc"}],skip:(page-1)*size,take:size}),byId:id=>prisma.product.findFirst({where:{id:BigInt(id),active:true},include:{category:true,variants:{where:{active:true}}}})};

