import {prisma} from "../src/config/prisma.js";
import {products} from "../../frontend/src/datos/productos.js";
try {
  for(const p of products){
    const category=await prisma.category.upsert({where:{name:p.category},create:{name:p.category},update:{}});
    const options=p.options?.[0]?.values||["Estándar"];
    const prefix="VP-"+String(p.id).padStart(3,"0")+"-";
    const existing=await prisma.productVariant.findUnique({where:{sku:prefix+"01"}});
    if(existing) continue;
    await prisma.product.create({data:{name:p.name,description:p.description,imageUrl:p.image,categoryId:category.id,featured:Boolean(p.tag),
      variants:{create:options.map((name,i)=>({name,sku:prefix+String(i+1).padStart(2,"0"),price:p.price,stock:30}))}}});
  }
  console.log("Catálogo inicial cargado.");
} finally {await prisma.$disconnect()}
