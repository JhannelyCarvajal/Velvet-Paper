import bcrypt from "bcryptjs";
import {prisma} from "../src/config/prisma.js";
const password="VelvetDemo2026!";
const address="La Paz - demostracion historica";
const names=[
 ["Alma","Ortiz",55],["Javier","Luna",51],["Eva","Campos",50],["Tomas","Ruiz",35],
 ["Lucia","Rojas",25],["Diego","Mendez",15],["Camila","Soto",10],["Bruno","Flores",9],
 ["Valeria","Paz",8],["Mateo","Vargas",7],["Daniela","Vega",6],["Nicolas","Acosta",5],
 ["Sofia","Reyes",4],["Emilia","Molina",3],["Andres","Rios",2],["Paula","Salas",1],
 ["Renata","León",0],["Martin","Cruz",5],["Isabel","Paredes",12],["Lucas","Suarez",20]
];
const ago=days=>new Date(Date.now()-days*86400000);
try{
 const hash=await bcrypt.hash(password,12);
 const variants=await prisma.productVariant.findMany({where:{active:true,price:{gte:20},product:{active:true}},include:{product:true},take:12,orderBy:{id:"asc"}});
 if(!variants.length)throw Error("Se necesita un producto activo con precio de al menos Bs 20.");
 const staff=[];
 for(const [i,[firstName,lastName]] of [["Ines","Valle"],["Marco","Lagos"],["Elena","Prado"]].entries()){
  const email="demo."+firstName.toLowerCase()+"@velvet.com";
  let u=await prisma.user.findUnique({where:{email}});
  if(u&&u.address!==address)throw Error("Correo de demostración ocupado: "+email);
  if(!u)u=await prisma.user.create({data:{email,firstName,lastName,passwordHash:hash,phone:"+5917000000"+(i+1),address,identificationNumber:"DEMO-PER-"+(i+1),role:"EMPLOYEE",termsAccepted:true,emailVerifiedAt:ago(400),createdAt:ago(400)}});
  staff.push(u);
 }
 let created=0;
 for(const [i,[firstName,lastName,count]] of names.entries()){
  const code=String(i+1).padStart(2,"0"),email="historial."+code+"@example.test";
  let u=await prisma.user.findUnique({where:{email}});
  if(u&&u.address!==address)throw Error("Correo de demostración ocupado: "+email);
  if(!u)u=await prisma.user.create({data:{email,firstName,lastName,passwordHash:hash,phone:"+5917"+String(1000000+i).padStart(7,"0"),address,role:"CUSTOMER",termsAccepted:true,emailVerifiedAt:ago(400),createdAt:ago(400)}});
  for(let j=0;j<count;j++){
   const number="VP-HIST-"+code+"-"+String(j+1).padStart(3,"0");
   if(await prisma.order.findUnique({where:{number}}))continue;
   const v=variants[(i+j)%variants.length],date=ago(2+(j*7+i*11)%355);
   const price=Number(v.price),delivery=j%2===0,fee=delivery?5:0;
   await prisma.order.create({data:{number,userId:u.id,deliveryType:delivery?"DELIVERY":"PICKUP",status:"DELIVERED",addressSnapshot:address,phoneSnapshot:u.phone,subtotal:price,deliveryFee:fee,total:price+fee,createdAt:date,updatedAt:date,
    items:{create:{variantId:v.id,productSnapshot:v.product.name,variantSnapshot:v.name,skuSnapshot:v.sku,quantity:1,unitPrice:price,subtotal:price}},
    payment:{create:{method:delivery?"PAY_ON_DELIVERY":"QR_TRANSFER",status:delivery?"PAID":"APPROVED",amount:price+fee,paidAt:date,createdAt:date}}}});
   created++;
  }
 }
 for(let i=0;i<72;i++){
  const target="DEMO-HIST-ACT-"+String(i+1).padStart(3,"0");
  if(await prisma.staffAudit.findFirst({where:{target}}))continue;
  const days=[3,6,20,42,75,120,155,220,270,335,350,390][i%12];
  await prisma.staffAudit.create({data:{staffId:staff[i%staff.length].id,action:["Actualizar pedido","Movimiento de stock","Actualizar cuaderno","Canjear premio"][i%4],target,createdAt:ago(days)}});
 }
 console.log("Demostración lista. 20 compradores, 3 empleados. Pedidos nuevos:",created,"Contraseña:",password);
}finally{await prisma.$disconnect()}
