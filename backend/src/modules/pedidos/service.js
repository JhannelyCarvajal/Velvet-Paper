import crypto from "node:crypto";
import { prisma } from "../../config/prisma.js";
import { repository } from "./repository.js";
const fail=(message,status=400)=>Object.assign(new Error(message),{status});
export const service={
  mine:repository.mine,
  detail:async(i,u)=>{const o=await repository.detail(i,u);if(!o)throw fail("Pedido no encontrado.",404);return o},
  create:async(u,{deliveryType,paymentMethod,items})=>{
    if(deliveryType==="PICKUP"&&paymentMethod!=="QR_TRANSFER") throw fail("Método de pago incompatible.");
    return prisma.$transaction(async tx=>{
      const user=await tx.user.findUnique({where:{id:BigInt(u)}});
      let cart;
      if(items){
        const quantities=new Map();
        for(const i of items){const key=String(i.variantId);quantities.set(key,(quantities.get(key)||0)+i.quantity)}
        const variants=await tx.productVariant.findMany({where:{id:{in:[...quantities.keys()].map(BigInt)}},include:{product:true}});
        if(variants.length!==quantities.size)throw fail("Producto inexistente.",404);
        cart=variants.map(v=>({variantId:v.id,variant:v,quantity:quantities.get(String(v.id))}));
      }else cart=await tx.cartItem.findMany({where:{userId:BigInt(u)},include:{variant:{include:{product:true}}}});
      if(!cart.length)throw fail("Carrito vacío.");
      let subtotal=0;
      for(const i of cart){
        if(!i.variant.active||!i.variant.product.active)throw fail("Producto no disponible.",409);
        const changed=await tx.productVariant.updateMany({where:{id:i.variantId,stock:{gte:i.quantity}},data:{stock:{decrement:i.quantity}}});
        if(!changed.count)throw fail("Stock insuficiente.",409);
        subtotal+=Number(i.variant.price)*i.quantity;
      }
      const fee=deliveryType==="DELIVERY"?5:0;
      const order=await tx.order.create({data:{userId:BigInt(u),number:"VP-"+crypto.randomBytes(5).toString("hex").toUpperCase(),deliveryType,status:paymentMethod==="QR_TRANSFER"?"PAYMENT_REVIEW":"PENDING",addressSnapshot:user.address,phoneSnapshot:user.phone,subtotal:subtotal.toFixed(2),deliveryFee:fee,total:(subtotal+fee).toFixed(2),items:{create:cart.map(i=>({variantId:i.variantId,productSnapshot:i.variant.product.name,variantSnapshot:i.variant.name,skuSnapshot:i.variant.sku,quantity:i.quantity,unitPrice:i.variant.price,subtotal:(Number(i.variant.price)*i.quantity).toFixed(2)}))},payment:{create:{method:paymentMethod,status:paymentMethod==="QR_TRANSFER"?"REVIEW":"PENDING",amount:(subtotal+fee).toFixed(2)}}},include:{items:true,payment:true}});
      await tx.cartItem.deleteMany({where:{userId:BigInt(u)}});
      return order;
    });
  }
};
