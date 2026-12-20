import {repository} from "./repository.js";
import {prisma} from "../../config/prisma.js";
async function media(product){
  const rows=await prisma.$queryRaw`SELECT jsonb_array_length(images) AS count FROM product_media WHERE product_id=${product.id}`;
  const count=Number(rows[0]?.count||0);
  return {...product,images:count?Array.from({length:count},(_,i)=>`/api/catalogo/media/${product.id}/${i}`):[product.imageUrl].filter(Boolean)};
}
export const service={
  list:async q=>Promise.all((await repository.list({q,page:1,size:100})).map(media)),
  detail:async id=>{const p=await repository.byId(id);if(!p)throw Object.assign(new Error("Producto no encontrado"),{status:404});return media(p)},
  image:async(id,index)=>{
    if(!/^\d+$/.test(id)||!/^\d+$/.test(index))return null;
    const rows=await prisma.$queryRaw`SELECT images ->> ${Number(index)} AS image FROM product_media WHERE product_id=${BigInt(id)}`;
    return rows[0]?.image||null;
  }
};
