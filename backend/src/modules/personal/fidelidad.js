import {prisma} from "../../config/prisma.js";
const fail=(message,status=409)=>Object.assign(new Error(message),{status});
export async function saldo(tx,uid){
 const [r]=await tx.$queryRaw`SELECT
 (SELECT count(*) FROM orders o WHERE o.user_id=${uid} AND o.total>=20 AND o.status<>'CANCELLED' AND
 (o.status='DELIVERED' OR EXISTS(SELECT 1 FROM payments p WHERE p.order_id=o.id AND p.status IN ('APPROVED','PAID'))))
 + (SELECT count(*) FROM custom_notebook_requests n WHERE n.user_id=${uid} AND n.status='COMPLETED' AND n.quoted_price>25)
 - (SELECT coalesce(sum(reward_id),0) FROM reward_redemptions WHERE user_id=${uid}) AS balance`;
 return Number(r.balance);
}
export async function canjearCuaderno(actor,requestId){
 if(!/^\d+$/.test(String(requestId)))throw fail("Solicitud inválida.",400);
 return prisma.$transaction(async tx=>{
  const rid=BigInt(requestId);
  const [request]=await tx.$queryRaw`SELECT id,user_id,status FROM custom_notebook_requests WHERE id=${rid}`;
  if(!request)throw fail("Solicitud inexistente.",404);
  await tx.$queryRaw`SELECT id FROM users WHERE id=${request.user_id} AND role='CUSTOMER' FOR UPDATE`;
  const [locked]=await tx.$queryRaw`SELECT status FROM custom_notebook_requests WHERE id=${rid} FOR UPDATE`;
  if(["COMPLETED","REJECTED"].includes(locked.status))throw fail("La solicitud está cerrada.");
  const [check]=await tx.$queryRaw`SELECT EXISTS(SELECT 1 FROM reward_redemptions WHERE notebook_request_id=${rid}) AS used,
   EXISTS(SELECT 1 FROM rewards WHERE id=50 AND active) AS active`;
  if(check.used||!check.active||await saldo(tx,request.user_id)<50)throw fail("El premio no está disponible o faltan estrellas.");
  await tx.$executeRaw`INSERT INTO reward_redemptions(user_id,reward_id,staff_id,notebook_request_id) VALUES (${request.user_id},50,${BigInt(actor.sub)},${rid})`;
  await tx.$executeRaw`UPDATE custom_notebook_requests SET quoted_price=0 WHERE id=${rid}`;
  await tx.$executeRaw`INSERT INTO staff_audit(staff_id,action,target) VALUES (${BigInt(actor.sub)},'Canjear cuaderno',${String(rid)})`;
  return {ok:true};
 });
}
