import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import {canjearCuaderno} from "./fidelidad.js";

const fail = (message, status = 400) => Object.assign(new Error(message), { status });
const admin = user => { if (user.role !== "ADMIN") throw fail("Solo el administrador puede realizar esta acción.", 403); };
const id = value => { if (!/^\d+$/.test(String(value))) throw fail("Identificador inválido."); return BigInt(value); };
const audit = (tx, user, action, target) => tx.$executeRaw`INSERT INTO staff_audit(staff_id,action,target) VALUES (${id(user.sub)},${action},${String(target)})`;
const publicUser = { id:true, email:true, firstName:true, lastName:true, phone:true, address:true, identificationNumber:true, role:true, isActive:true, createdAt:true };
const orders = { user:{select:publicUser}, items:true, payment:true };
const customerOnly = { role:"CUSTOMER" };

export async function resumen() {
  const start=new Date();start.setHours(0,0,0,0);
  const week=new Date(start.getTime()-6*86400000);
  const [pending,low,requests,delivered,customers,weekOrders,recent,notebooks]=await Promise.all([
    prisma.order.count({where:{status:{in:["PENDING","PAYMENT_REVIEW","CONFIRMED","PREPARING","READY","OUT_FOR_DELIVERY"]}}}),
    prisma.productVariant.count({where:{active:true,stock:{lt:20}}}),
    prisma.notebookRequest.count({where:{status:"RECEIVED"}}),
    prisma.order.count({where:{status:"DELIVERED"}}),
    prisma.user.count({where:{role:"CUSTOMER",isActive:true}}),
    prisma.order.findMany({where:{createdAt:{gte:week}},include:{payment:true,items:true}}),
    prisma.order.findMany({orderBy:{createdAt:"desc"},take:5,select:{number:true,status:true,total:true,createdAt:true}}),
    prisma.notebookRequest.count({where:{status:"COMPLETED",updatedAt:{gte:start}}})
  ]);
  const paid=weekOrders.filter(o=>o.status!=="CANCELLED"&&(["APPROVED","PAID"].includes(o.payment?.status)||o.status==="DELIVERED"));
  const today=paid.filter(o=>new Date(o.createdAt)>=start);
  const days=Array.from({length:7},(_,i)=>{
    const from=new Date(week.getTime()+i*86400000),to=new Date(from.getTime()+86400000);
    const rows=paid.filter(o=>new Date(o.createdAt)>=from&&new Date(o.createdAt)<to);
    return {date:from.toISOString(),count:rows.length,total:rows.reduce((n,o)=>n+Number(o.total),0)};
  });
  const products=new Map();
  for(const o of paid)for(const i of o.items)products.set(i.productSnapshot,(products.get(i.productSnapshot)||0)+i.quantity);
  return {pending,low,requests,delivered,customers,notebooks,todayCount:today.length,todayTotal:today.reduce((n,o)=>n+Number(o.total),0),days,recent,products:[...products].sort((a,b)=>b[1]-a[1]).slice(0,5)};
}

export async function listar(user, section, query={}) {
  switch (section) {
    case "pedidos": return prisma.order.findMany({include:orders,orderBy:{createdAt:"desc"},take:200});
    case "inventario": return prisma.productVariant.findMany({include:{product:{include:{category:true}}},orderBy:{sku:"asc"}});
    case "productos": admin(user); return prisma.product.findMany({include:{category:true,variants:true},orderBy:{name:"asc"}});
    case "categorias": admin(user); return prisma.category.findMany({orderBy:{name:"asc"}});
    case "clientes": return prisma.user.findMany({where:customerOnly,select:publicUser,orderBy:{createdAt:"desc"},take:300});
    case "personal": admin(user); return prisma.user.findMany({where:{role:{in:["EMPLOYEE","ADMIN"]}},select:publicUser});
    case "cuadernos": {
      const [requests,balances,used]=await Promise.all([
        prisma.notebookRequest.findMany({include:{user:{select:publicUser},design:true},orderBy:{createdAt:"desc"},take:200}),
        listar(user,"estrellas"),
        prisma.$queryRaw`SELECT notebook_request_id FROM reward_redemptions WHERE notebook_request_id IS NOT NULL`
      ]);
      const balance=new Map(balances.map(r=>[String(r.id),Math.max(0,Number(r.earned)-Number(r.spent))]));
      const redeemed=new Set(used.map(r=>String(r.notebook_request_id)));
      return requests.map(r=>({...r,starBalance:balance.get(String(r.userId))||0,freeReward:redeemed.has(String(r.id))}));
    }
    case "planes": admin(user); return prisma.notebookDesign.findMany({orderBy:{id:"asc"}});
    case "canjes": return prisma.$queryRaw`SELECT r.id,r.reward_id AS "rewardId",r.created_at AS "createdAt",w.name AS "rewardName",u.first_name AS "firstName",u.last_name AS "lastName",s.email AS "staffEmail" FROM reward_redemptions r JOIN rewards w ON w.id=r.reward_id JOIN users u ON u.id=r.user_id JOIN users s ON s.id=r.staff_id ORDER BY r.id DESC`;
    case "premios": return prisma.$queryRaw`SELECT id,name,active,description,reference_price AS "referencePrice" FROM rewards ORDER BY id`;
    case "estrellas": return prisma.$queryRaw`SELECT u.id,u.email,u.first_name AS "firstName",u.last_name AS "lastName", (SELECT count(*) FROM orders o WHERE o.user_id=u.id AND o.total>=20 AND o.status<>'CANCELLED' AND (o.status='DELIVERED' OR EXISTS(SELECT 1 FROM payments p WHERE p.order_id=o.id AND p.status IN ('APPROVED','PAID')))) + (SELECT count(*) FROM custom_notebook_requests n WHERE n.user_id=u.id AND n.status='COMPLETED' AND n.quoted_price>25) AS earned, (SELECT coalesce(sum(r.reward_id),0) FROM reward_redemptions r WHERE r.user_id=u.id) AS spent FROM users u WHERE u.role='CUSTOMER' ORDER BY u.id`;
    case "reportes": {
      admin(user);
      const rows=await prisma.order.findMany({where:{status:"DELIVERED"},include:{items:true,payment:true},orderBy:{createdAt:"desc"}});
      const products=new Map();
      for(const o of rows) for(const i of o.items) products.set(i.productSnapshot,(products.get(i.productSnapshot)||0)+i.quantity);
      return {total:rows.reduce((n,o)=>n+Number(o.total),0),count:rows.length,orders:rows,products:[...products].sort((a,b)=>b[1]-a[1])};
    }
    case "auditoria": {
      admin(user);
      const days={semana:7,mes:30,tres:90,seis:180,anio:365}[query.periodo];
      const since=new Date(Date.now()-(days||0)*86400000);
      if(days)return prisma.$queryRaw`SELECT a.*,u.email FROM staff_audit a JOIN users u ON u.id=a.staff_id WHERE a.created_at>=${since} ORDER BY a.id DESC`;
      return prisma.$queryRaw`SELECT a.*,u.email FROM staff_audit a JOIN users u ON u.id=a.staff_id ORDER BY a.id DESC`;
    }
    case "movimientos": return prisma.$queryRaw`SELECT * FROM staff_stock_movements ORDER BY id DESC LIMIT 200`;
    default: throw fail("Sección no encontrada.",404);
  }
}

const staffSchema=z.object({email:z.string().email().toLowerCase().refine(v=>v.endsWith("@velvet.com")),firstName:z.string().trim().min(1).max(100),lastName:z.string().trim().min(1).max(100),phone:z.string().regex(/^\+591[0-9]{8}$/),address:z.string().trim().min(1).max(150),identificationNumber:z.string().trim().min(1).max(20),password:z.string().min(9)});
export async function crear(user, section, body) {
  if(section==="canje-cuaderno") return canjearCuaderno(user,body.requestId);
  if(section==="personal") {
    admin(user); const {password,...data}=staffSchema.parse(body);
    return prisma.$transaction(async tx=>{
      const row=await tx.user.create({data:{...data,passwordHash:await bcrypt.hash(password,12),role:"EMPLOYEE",termsAccepted:true,emailVerifiedAt:new Date()},select:publicUser});
      await audit(tx,user,"Crear empleado",row.id); return row;
    });
  }
  if(section==="categorias") {
    admin(user); const data=z.object({name:z.string().trim().min(1).max(100),description:z.string().max(1000).default("")}).parse(body);
    return prisma.$transaction(async tx=>{const row=await tx.category.create({data});await audit(tx,user,"Crear categoría",row.id);return row});
  }
  if(section==="productos") {
    admin(user); const d=z.object({name:z.string().trim().min(1).max(180),description:z.string().max(3000).default(""),categoryId:z.string(),sku:z.string().min(1).max(50),price:z.number().positive().max(999999),stock:z.number().int().min(20).max(300),imageUrl:z.string().max(500).optional()}).parse(body);
    return prisma.$transaction(async tx=>{const row=await tx.product.create({data:{name:d.name,description:d.description,categoryId:id(d.categoryId),imageUrl:d.imageUrl,variants:{create:{sku:d.sku,name:"Estándar",price:d.price,stock:d.stock}}},include:{variants:true}});await audit(tx,user,"Crear producto",row.id);return row});
  }
  if(section==="inventario") {
    const d=z.object({variantId:z.string(),quantity:z.number().int().refine(n=>n!==0),reason:z.string().trim().min(1).max(200)}).parse(body);
    return prisma.$transaction(async tx=>{
      const variant=await tx.productVariant.findUnique({where:{id:id(d.variantId)}});
      if(!variant||variant.stock+d.quantity<20||variant.stock+d.quantity>300)throw fail("El stock resultante debe estar entre 20 y 300 unidades.");
      const changed=await tx.productVariant.updateMany({where:{id:variant.id,stock:variant.stock},data:{stock:{increment:d.quantity}}});
      if(!changed.count) throw fail("Variante inexistente o stock insuficiente.",409);
      await tx.$executeRaw`INSERT INTO staff_stock_movements(variant_id,staff_id,quantity,reason) VALUES (${id(d.variantId)},${id(user.sub)},${d.quantity},${d.reason})`;
      await audit(tx,user,"Movimiento de stock",d.variantId);return {ok:true};
    });
  }
  if(section==="canjes") {
    const d=z.object({userId:z.string(),rewardId:z.number().int()}).parse(body);
    if(d.rewardId===50)throw fail("Canjea el cuaderno desde su solicitud.");
    return prisma.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM users WHERE id=${id(d.userId)} AND role='CUSTOMER' FOR UPDATE`;
      const rows=await tx.$queryRaw`SELECT (SELECT count(*) FROM orders o WHERE o.user_id=${id(d.userId)} AND o.total>=20 AND o.status<>'CANCELLED' AND (o.status='DELIVERED' OR EXISTS(SELECT 1 FROM payments p WHERE p.order_id=o.id AND p.status IN ('APPROVED','PAID')))) + (SELECT count(*) FROM custom_notebook_requests WHERE user_id=${id(d.userId)} AND status='COMPLETED' AND quoted_price>25) - (SELECT coalesce(sum(reward_id),0) FROM reward_redemptions WHERE user_id=${id(d.userId)}) AS balance, EXISTS(SELECT 1 FROM rewards WHERE id=${d.rewardId} AND active) AS available, EXISTS(SELECT 1 FROM users WHERE id=${id(d.userId)} AND role='CUSTOMER') AS customer`;
      if(!rows[0].available||!rows[0].customer||Number(rows[0].balance)<d.rewardId) throw fail("Cliente o premio inválido, o estrellas insuficientes.",409);
      await tx.$executeRaw`INSERT INTO reward_redemptions(user_id,reward_id,staff_id) VALUES (${id(d.userId)},${d.rewardId},${id(user.sub)})`;
      await audit(tx,user,"Canjear premio",d.userId);return {ok:true};
    });
  }
  throw fail("Operación no disponible.",404);
}

export async function actualizar(user, section, target, body) {
  if(section==="imagenes"){
    const images=z.array(z.string().max(700000).regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/)).min(1).max(4).parse(body.images);
    const product=await prisma.product.findUnique({where:{id:id(target)}});
    if(!product)throw fail("Producto inexistente.",404);
    return prisma.$transaction(async tx=>{
      await tx.$executeRaw`INSERT INTO product_media(product_id,images) VALUES (${product.id},${JSON.stringify(images)}::jsonb) ON CONFLICT(product_id) DO UPDATE SET images=EXCLUDED.images`;
      await audit(tx,user,"Actualizar fotografías",target);return {ok:true};
    });
  }
  if(section==="planes"){
    admin(user);
    const d=z.object({name:z.string().trim().min(1).max(120),materialLabel:z.string().min(1).max(120),materials:z.string().min(1).max(1500),stickerLabel:z.string().min(1).max(300),summary:z.string().max(1000),active:z.boolean()}).parse(body);
    const old=await prisma.notebookDesign.findUnique({where:{id:id(target)}});
    if(!old)throw fail("Plan inexistente.",404);
    const meta=JSON.parse(old.description);
    return prisma.$transaction(async tx=>{const row=await tx.notebookDesign.update({where:{id:old.id},data:{name:d.name,active:d.active,description:JSON.stringify({...meta,materialLabel:d.materialLabel,materials:d.materials,stickerLabel:d.stickerLabel,summary:d.summary})}});await audit(tx,user,"Editar plan",target);return row});
  }
  if(section==="pedidos") {
    const d=z.object({status:z.enum(["CONFIRMED","PREPARING","READY","OUT_FOR_DELIVERY","DELIVERED","CANCELLED"]).optional(),paymentStatus:z.enum(["APPROVED","PAID","REJECTED"]).optional()}).refine(v=>v.status||v.paymentStatus,"Selecciona una acción.").parse(body);
    return prisma.$transaction(async tx=>{
      const old=await tx.order.findUnique({where:{id:id(target)},include:{payment:true,items:true}});
      if(!old||["DELIVERED","CANCELLED"].includes(old.status)) throw fail("Pedido cerrado o inexistente.",409);
      const transitions={PENDING:["CONFIRMED","CANCELLED"],PAYMENT_REVIEW:["CONFIRMED","CANCELLED"],CONFIRMED:["PREPARING","CANCELLED"],PREPARING:["READY","OUT_FOR_DELIVERY","CANCELLED"],READY:["DELIVERED","CANCELLED"],OUT_FOR_DELIVERY:["DELIVERED","CANCELLED"]};
      if(d.status && !transitions[old.status]?.includes(d.status) && !(d.status==="DELIVERED" && ["CONFIRMED","PREPARING"].includes(old.status))) throw fail("Cambio de estado no permitido.",409);
      if(d.paymentStatus && !old.payment) throw fail("El pedido no tiene un registro de pago.");
      if(d.paymentStatus==="APPROVED" && old.payment.method!=="QR_TRANSFER") throw fail("La aprobación QR requiere un pago por QR.");
      if(d.paymentStatus==="PAID" && old.payment.method!=="PAY_ON_DELIVERY") throw fail("Para QR utiliza la aprobación de pago.");
      if(d.status==="CANCELLED" && d.paymentStatus) throw fail("Gestiona cualquier devolucion por separado.");
      if(d.status==="CONFIRMED" && d.paymentStatus==="REJECTED") throw fail("No se puede confirmar un pago rechazado.");
      if(d.status==="DELIVERED" && old.payment?.method==="QR_TRANSFER" && d.paymentStatus!=="APPROVED" && old.payment.status!=="APPROVED") throw fail("Confirma primero el pago QR.");
      if(old.payment?.method==="QR_TRANSFER"&&d.status==="CONFIRMED"&&d.paymentStatus!=="APPROVED"&&old.payment.status!=="APPROVED") throw fail("Confirma primero el pago QR.");
      if(d.status==="READY"&&old.deliveryType!=="PICKUP" || d.status==="OUT_FOR_DELIVERY"&&old.deliveryType!=="DELIVERY") throw fail("Estado incompatible con la entrega.");
      const cashDelivered=d.status==="DELIVERED" && old.payment?.method==="PAY_ON_DELIVERY";
      const changed=await tx.order.updateMany({where:{id:old.id,status:old.status},data:d.status?{status:d.status}:{updatedAt:new Date()}});
      if(!changed.count) throw fail("El pedido cambió. Actualiza la página.",409);
      if(cashDelivered && old.payment.status!=="PAID") await tx.payment.update({where:{id:old.payment.id},data:{status:"PAID",paidAt:new Date()}});
      if(d.paymentStatus&&old.payment) await tx.payment.update({where:{id:old.payment.id},data:{status:d.paymentStatus,...(d.paymentStatus==="PAID"||d.paymentStatus==="APPROVED"?{paidAt:new Date()}:{})}});
      if(d.status==="CANCELLED") for(const item of old.items) await tx.productVariant.update({where:{id:item.variantId},data:{stock:{increment:item.quantity}}});
      await audit(tx,user,"Actualizar pedido",target);return {ok:true};
    });
  }
  if(section==="cuadernos") {
    const d=z.object({status:z.enum(["REVIEWING","QUOTED","ACCEPTED","REJECTED","COMPLETED"]),quotedPrice:z.number().nonnegative().optional(),staffNotes:z.string().max(3000).optional()}).parse(body);
    return prisma.$transaction(async tx=>{
      const old=await tx.notebookRequest.findUnique({where:{id:id(target)}});
      if(!old || ["COMPLETED","REJECTED"].includes(old.status)) throw fail("La solicitud está cerrada o no existe.",409);
      const [reward]=await tx.$queryRaw`SELECT EXISTS(SELECT 1 FROM reward_redemptions WHERE notebook_request_id=${old.id}) AS free`;
      const price=d.quotedPrice??Number(old.quotedPrice||0);
      if(reward.free && price!==0)throw fail("Este cuaderno ya fue canjeado gratis.");
      if(d.status==="COMPLETED" && !reward.free && !(price>0))throw fail("Indica el importe final del cuaderno.");
      const changed=await tx.notebookRequest.updateMany({where:{id:old.id,status:old.status},data:{...d,contactedAt:d.status==="QUOTED"?new Date():undefined}});
      if(!changed.count)throw fail("La solicitud cambió. Actualiza la página.",409);
      const row=await tx.notebookRequest.findUnique({where:{id:old.id}});await audit(tx,user,"Actualizar cuaderno",target);return row});
  }
  if(section==="personal"||section==="clientes") {
    admin(user); const d=z.object({isActive:z.boolean().optional(),password:z.string().min(9).optional()}).parse(body);
    const row=await prisma.user.findUnique({where:{id:id(target)}});
    if(!row||row.role!==(section==="personal"?"EMPLOYEE":"CUSTOMER")) throw fail("Cuenta no editable.",404);
    return prisma.$transaction(async tx=>{const result=await tx.user.update({where:{id:row.id},data:{isActive:d.isActive,...(d.password?{passwordHash:await bcrypt.hash(d.password,12)}:{})},select:publicUser});await audit(tx,user,"Actualizar cuenta",target);return result});
  }
  if(section==="productos") {
    admin(user); const d=z.object({name:z.string().min(1).max(180).optional(),description:z.string().max(3000).optional(),active:z.boolean().optional(),categoryId:z.string().optional(),price:z.number().nonnegative().optional(),variantId:z.string().optional()}).parse(body);
    return prisma.$transaction(async tx=>{const {price,variantId,categoryId,...data}=d;await tx.product.update({where:{id:id(target)},data:{...data,...(categoryId?{categoryId:id(categoryId)}:{})}});if(price!==undefined&&variantId) await tx.productVariant.updateMany({where:{id:id(variantId),productId:id(target)},data:{price}});await audit(tx,user,"Actualizar producto",target);return {ok:true}});
  }
  if(section==="categorias") {
    admin(user);const d=z.object({name:z.string().min(1).max(100).optional(),active:z.boolean().optional()}).parse(body);
    return prisma.$transaction(async tx=>{const row=await tx.category.update({where:{id:id(target)},data:d});await audit(tx,user,"Actualizar categoría",target);return row});
  }
  if(section==="premios") {
    admin(user);const d=z.object({name:z.string().min(1).max(120),active:z.boolean(),description:z.string().max(1000),referencePrice:z.number().nonnegative()}).parse(body);
    return prisma.$transaction(async tx=>{await tx.$executeRaw`UPDATE rewards SET name=${d.name},active=${d.active},description=${d.description},reference_price=${d.referencePrice} WHERE id=${Number(id(target))}`;await audit(tx,user,"Actualizar premio",target);return {ok:true}});
  }
  throw fail("Operación no disponible.",404);
}
