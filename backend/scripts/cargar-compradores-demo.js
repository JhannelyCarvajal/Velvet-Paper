import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";

const names = [
 ["Lucia","Flores"],["Mateo","Vargas"],["Camila","Rojas"],["Diego","Molina"],
 ["Valeria","Quispe"],["Andres","Soto"],["Isabel","Rivera"],["Pablo","Mendoza"],
 ["Elena","Castro"],["Nicolas","Suarez"],["Daniela","Vega"],["Martin","Herrera"],
 ["Sofia","Aguilar"],["Bruno","Paz"],["Clara","Navarro"],["Samuel","Leiva"],
 ["Alma","Ortiz"],["Javier","Luna"],["Eva","Campos"],["Tomas","Ruiz"]
];
const counts=[1,2,3,4,5,6,2,3,4,1,5,6,3,2,4,1,0,0,2,3];
const passwordHash=await bcrypt.hash("VelvetPrueba9!",12);
try {
 const variants=await prisma.productVariant.findMany({where:{active:true,product:{active:true}},include:{product:true},orderBy:{id:"asc"}});
 if(!variants.length)throw Error("No hay productos activos para crear pedidos de prueba.");
 let users=0,orders=0;
 for(let i=0;i<names.length;i++){
  const n=String(i+1).padStart(2,"0"),email="comprador.demo"+n+"@example.test";
  let user=await prisma.user.findUnique({where:{email}});
  if(user && (user.role!=="CUSTOMER" || user.address!=="La Paz - cuenta de demostracion")) throw Error("Correo de prueba ocupado: "+email);
  if(!user){
   const createdAt=new Date(Date.now()-(20+i*8)*86400000);
   user=await prisma.user.create({data:{email,passwordHash,firstName:names[i][0],lastName:names[i][1],phone:"+59170000"+String(i+1).padStart(3,"0"),address:"La Paz - cuenta de demostracion",role:"CUSTOMER",termsAccepted:true,emailVerifiedAt:createdAt,createdAt}});
   users++;
  }
  for(let j=0;j<counts[i];j++){
   const number="VP-DEMO-"+n+"-"+String(j+1).padStart(2,"0");
   if(await prisma.order.findUnique({where:{number}}))continue;
   const v=variants[(i+j*3)%variants.length],quantity=1+(i+j)%3;
   const subtotal=Number(v.price)*quantity,deliveryType=(i+j)%2?"DELIVERY":"PICKUP",fee=deliveryType==="DELIVERY"?5:0;
   const cancelled=j===counts[i]-1&&counts[i]>2&&i%4===0;
   const pending=j===counts[i]-1&&i%5===1&&!cancelled;
   const status=cancelled?"CANCELLED":pending?"PENDING":"DELIVERED";
   const createdAt=new Date(Date.now()-(2+i*4+(counts[i]-j-1)*6)*86400000);
   await prisma.order.create({data:{number,userId:user.id,deliveryType,status,addressSnapshot:user.address,phoneSnapshot:user.phone,subtotal,deliveryFee:fee,total:subtotal+fee,createdAt,updatedAt:createdAt,
    items:{create:{variantId:v.id,productSnapshot:v.product.name,variantSnapshot:v.name,skuSnapshot:v.sku,quantity,unitPrice:v.price,subtotal}},
    payment:{create:{method:deliveryType==="PICKUP"?"QR_TRANSFER":"PAY_ON_DELIVERY",status:cancelled?"REJECTED":pending?"PENDING":"PAID",amount:subtotal+fee,paidAt:status==="DELIVERED"?createdAt:null,createdAt}}
   }});orders++;
  }
 }
 console.log("Compradores nuevos:",users,"Pedidos demo nuevos:",orders);
} finally {await prisma.$disconnect()}
