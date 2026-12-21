import {useEffect,useState} from "react";
import {LayoutDashboard,ClipboardList,Boxes,BookOpen,Users,Package,Tags,Star,ChartNoAxesCombined,Settings,LogOut,RefreshCw,ShieldCheck} from "lucide-react";
import {consultarPersonal,crearPersonal,editarPersonal,guardarQr} from "../api/personal.js";
import "./PanelPersonal.css";
import AjustesCuenta from "./AjustesCuenta.jsx";
import FotosProducto,{leerFotos} from "./FotosProducto.jsx";
import ReportesPersonal from "./ReportesPersonal.jsx";
import ActividadPersonal from "./ActividadPersonal.jsx";
import ResumenPersonal from "./ResumenPersonal.jsx";

const menu=[
 ["resumen","Resumen",LayoutDashboard],["pedidos","Pedidos",ClipboardList],["inventario","Inventario",Boxes],
 ["cuadernos","Cuadernos personalizados",BookOpen],["clientes","Clientes",Users],["productos","Productos",Package,true],
 ["planes","Planes de cuadernos",BookOpen,true],["categorias","Categorías",Tags,true],["personal","Personal",ShieldCheck,true],["estrellas","Estrellas",Star],
 ["premios","Premios",Star,true],["reportes","Reportes",ChartNoAxesCombined,true],["auditoria","Actividad",ClipboardList,true],
 ["perfil","Mi perfil",Users],["configuracion","Configuración",Settings]
];
const labels={PENDING:"Pendiente",PAYMENT_REVIEW:"Revisar pago",CONFIRMED:"Confirmado",PREPARING:"Preparando",READY:"Listo para recojo",OUT_FOR_DELIVERY:"En reparto",DELIVERED:"Entregado",CANCELLED:"Cancelado",PICKUP:"Recojo",DELIVERY:"Delivery",RECEIVED:"Recibido",REVIEWING:"En revisión",QUOTED:"Cotizado",ACCEPTED:"Aceptado",REJECTED:"Rechazado",COMPLETED:"Completado"};
const money=n=>"Bs "+Number(n||0).toFixed(2);
const name=u=>[u?.firstName,u?.lastName].filter(Boolean).join(" ");
const nextOrder=o=>({PENDING:["CONFIRMED","CANCELLED"],PAYMENT_REVIEW:["CONFIRMED","CANCELLED"],CONFIRMED:["PREPARING","CANCELLED"],PREPARING:[o.deliveryType==="PICKUP"?"READY":"OUT_FOR_DELIVERY","CANCELLED"],READY:["DELIVERED","CANCELLED"],OUT_FOR_DELIVERY:["DELIVERED","CANCELLED"]}[o.status]||[]);
function rowsFor(section,data){
 if(!Array.isArray(data)) return [];
 return data.map(r=>{
  switch(section){
   case "pedidos":return {id:r.id,title:r.number,sub:name(r.user)+" · "+(labels[r.deliveryType]||r.deliveryType),badge:labels[r.status],extra:money(r.total),raw:r};
   case "inventario":return {id:r.id,title:r.product?.name,sub:r.sku,badge:r.stock+" unidades",extra:money(r.price),raw:r};
   case "productos":return {id:r.id,title:r.name,sub:r.category?.name,badge:r.active?"Activo":"Inactivo",extra:money(r.variants?.[0]?.price),raw:r};
   case "planes":return {id:r.id,title:r.name,sub:"Plan de la estantería",badge:"Activo",raw:r};
   case "categorias":return {id:r.id,title:r.name,sub:r.description,badge:r.active?"Activa":"Inactiva",raw:r};
   case "personal":case "clientes":return {id:r.id,title:name(r),sub:r.email,badge:r.isActive?"Activo":"Inactivo",raw:r};
   case "cuadernos":return {id:r.id,title:name(r.user),sub:(r.description||"")+" · "+(r.size||"")+(r.sheets?" · "+r.sheets+" hojas":""),badge:labels[r.status],raw:r};
   case "estrellas":return {id:r.id,title:name(r),sub:r.email+" · Ganadas: "+r.earned+" · Canjeadas: "+r.spent,badge:Math.max(0,Number(r.earned)-Number(r.spent))+" disponibles",raw:r};
   case "premios":return {id:r.id,title:r.name,sub:r.id+" estrellas · "+(r.description||""),badge:r.active?"Activo":"Inactivo",raw:r};
   case "auditoria":return {id:r.id,title:r.action,sub:r.email+" · "+r.target,badge:new Date(r.created_at).toLocaleDateString(),raw:r};
   default:return {id:r.id,title:String(r.id),raw:r};
  }
 });
}
const field=(key,label,type="text",options)=>({key,label,type,options});
const staffFields=[field("firstName","Nombre"),field("lastName","Apellido"),field("email","Correo @velvet.com","email"),field("phone","Teléfono +591 y 8 números"),field("address","Dirección"),field("identificationNumber","CI"),field("password","Contraseña inicial","password")];
export default function PanelPersonal({user,onLogout,onUserUpdate}){
 const [section,setSection]=useState("resumen"),[rawData,setData]=useState(null),[loadedSection,setLoadedSection]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false),[dialog,setDialog]=useState(null),[values,setValues]=useState({}),[search,setSearch]=useState(""),[revision,refresh]=useState(0),[period,setPeriod]=useState("todos");
 const data=loadedSection===section?rawData:null;
 const isAdmin=user.rol==="ADMIN";
 const [photoId,setPhotoId]=useState(null),[settings,setSettings]=useState(false),[filter,setFilter]=useState("todos");
 const [rewards,setRewards]=useState([]);
 useEffect(()=>{let live=true;setData(null);setError("");setSearch("");setFilter("todos");if(!["configuracion","perfil","auditoria"].includes(section)) consultarPersonal(section).then(d=>{if(live){setData(d);setLoadedSection(section)}}).catch(e=>live&&setError(e.message));return()=>{live=false}},[section,revision]);
 useEffect(()=>{
  let live=true;
  if(section==="estrellas") consultarPersonal("premios")
   .then(p=>{if(live)setRewards(p)}).catch(e=>live&&setError(e.message));
  return()=>{live=false};
 },[section,revision]);
 const open=(title,fields,save,initial={},info="")=>{setValues(initial);setDialog({title,fields,save,info});setError("")};
 const action=(title,fields,save,initial)=>open(title,fields,save,initial);
 const edit=(s,id,body)=>editarPersonal(s,id,body);
 const create=(s,body)=>crearPersonal(s,body);
 async function submit(e){e.preventDefault();setBusy(true);setError("");try{const body={...values};for(const f of dialog.fields){if(f.type==="number")body[f.key]=Number(body[f.key]);if(f.type==="bool")body[f.key]=body[f.key]==="true"}await dialog.save(body);setDialog(null);refresh(v=>v+1)}catch(e){setError(e.message)}finally{setBusy(false)}}
 function handleRow(row){
  const r=row.raw;
  if(section==="pedidos"){
   const options=nextOrder(r).map(v=>[v,labels[v]]);if(!options.length)return;
   open("Gestionar "+r.number,[field("status","Estado","select",options)],b=>edit(section,r.id,{status:b.status}),{status:options[0][0]},r.payment&&["APPROVED","PAID"].includes(r.payment.status)?"Si cancelas un pedido pagado, gestiona la devolucion por separado.":"");return;
  }
  if(section==="inventario"){action("Movimiento de stock",[field("quantity","Cantidad (+ entrada, − salida)","number"),field("reason","Motivo")],b=>create("inventario",{...b,variantId:String(r.id)}));return}
  if(section==="cuadernos"){action("Cotizar cuaderno",[field("status","Estado","select",["REVIEWING","QUOTED","ACCEPTED","REJECTED","COMPLETED"].map(v=>[v,labels[v]])),field("quotedPrice","Cotización Bs","number"),field("staffNotes","Notas")],b=>edit(section,r.id,b),{status:"REVIEWING",quotedPrice:r.quotedPrice||0,staffNotes:r.staffNotes||""});return}
  if(section==="personal"||section==="clientes"){action("Gestionar cuenta",[field("isActive","Estado","bool"),field("password","Nueva contraseña (opcional)","optionalPassword")],b=>edit(section,r.id,{isActive:b.isActive,...(b.password?{password:b.password}:{})}),{isActive:String(r.isActive)});return}
  if(section==="productos"){
   consultarPersonal("categorias").then(cats=>open("Editar producto",
    [field("name","Nombre"),field("description","Descripción"),field("categoryId","Categoría","select",cats.map(c=>[String(c.id),c.name])),field("price","Precio Bs","number"),field("active","Activo","bool")],
    b=>edit(section,r.id,{...b,...(r.variants[0]?{variantId:String(r.variants[0].id)}:{})}),
    {name:r.name,description:r.description,categoryId:String(r.categoryId),price:Number(r.variants[0]?.price||0),active:String(r.active)})).catch(e=>setError(e.message));return;
  }
  if(section==="planes"){const m=JSON.parse(r.description);action("Editar plan",[field("name","Nombre"),field("materialLabel","Material principal"),field("materials","Materiales"),field("stickerLabel","Stickers"),field("summary","Descripción")],b=>edit(section,r.id,{...b,active:true}),{name:r.name,...m});return}
  if(section==="categorias"){action("Editar categoría",[field("name","Nombre"),field("active","Activa","bool")],b=>edit(section,r.id,b),{name:r.name,active:String(r.active)});return}
  if(section==="premios"){action("Editar premio",[field("name","Nombre"),field("description","Descripción"),field("referencePrice","Valor de referencia Bs","number"),field("active","Activo","bool")],b=>edit(section,r.id,b),{name:r.name,description:r.description||"",referencePrice:Number(r.referencePrice||0),active:String(r.active)});return}
  if(section==="estrellas"){
   const balance=Math.max(0,Number(r.earned)-Number(r.spent));
   const available=rewards.filter(p=>p.active&&Number(p.id)<=balance);
   if(!available.length){setError("Este cliente aún no tiene estrellas suficientes para un premio disponible.");return}
   open("Canjear premio · "+row.title,[field("rewardId","Premio disponible","select",available.map(p=>[String(p.id),p.name+" · "+p.id+" estrellas"]))],
    b=>create("canjes",{userId:String(r.id),rewardId:Number(b.rewardId)}),{rewardId:String(available[0].id)},
    "Saldo actual: "+balance+" estrellas. Confirma el canje para descontar el costo del premio.");
  }
 }
 async function addNew(){
  if(section==="personal")action("Crear empleado",staffFields,b=>create(section,b));
  if(section==="categorias")action("Crear categoría",[field("name","Nombre"),field("description","Descripción")],b=>create(section,b));
  if(section==="productos"){
   try{const cats=await consultarPersonal("categorias");action("Crear producto",[field("name","Nombre"),field("description","Descripción"),field("categoryId","Categoría","select",cats.map(c=>[String(c.id),c.name])),field("sku","Código interno del producto (SKU)"),field("price","Precio Bs","number"),field("stock","Stock","number"),field("photos","Fotos del producto","photos")],async b=>{const {photos,...data}=b;const product=await create(section,data);if(photos?.length)await edit("imagenes",product.id,{images:photos})},{categoryId:String(cats[0]?.id||"")})}catch(e){setError(e.message)}
  }
 }
 function registrarPago(row){
  const qr=row.raw.payment?.method==="QR_TRANSFER";
  open(qr?"Confirmar pago QR":"Confirmar cobro en efectivo",[],
   ()=>edit("pedidos",row.id,{paymentStatus:qr?"APPROVED":"PAID"}),{},
   "Confirma que la tienda recibió el pago de "+row.extra+" antes de registrarlo.");
 }
 function completarPedido(row){
  open("Marcar pedido entregado",[],()=>edit("pedidos",row.id,{status:"DELIVERED"}),{},
   "Confirma que el cliente ya recibió el pedido "+row.title+".");
 }
 function canjearCuaderno(row){
  open("Canjear cuaderno personalizado",[],()=>create("canje-cuaderno",{requestId:String(row.id)}),{},
   "Se descontarán 50 estrellas del cliente. Esta solicitud quedará sin costo.");
 }
 function completarCuaderno(row){
  open("Marcar cuaderno como realizado",row.raw.freeReward?[]:[field("quotedPrice","Importe final Bs","number")],
   b=>edit("cuadernos",row.id,{status:"COMPLETED",quotedPrice:row.raw.freeReward?0:b.quotedPrice}),
   {quotedPrice:row.raw.quotedPrice||""},"Confirma que el cuaderno ya fue realizado. El importe se usará para calcular las estrellas.");
 }
 const current=menu.find(m=>m[0]===section)?.[1];
 const categories=[...new Set((Array.isArray(data)?data:[]).map(r=>r.product?.category?.name).filter(Boolean))];
 const rows=rowsFor(section,data).filter(r=>[r.title,r.sub,r.badge].join(" ").toLowerCase().includes(search.toLowerCase())&&(section!=="inventario"||filter==="todos"||filter==="bajo"&&r.raw.stock<20||filter==="agotado"&&r.raw.stock===0||r.raw.product?.category?.name===filter)&&(!["pedidos","cuadernos"].includes(section)||filter==="todos"||r.raw.status===filter));
 return <div className="staff-shell"><aside className="staff-side"><div className="staff-brand">Velvet Paper <small>GESTIÓN DE TIENDA</small></div>
 <nav>{menu.filter(m=>!m[3]||isAdmin).map(([key,label,Icon])=><button key={key} className={section===key?"active":""} onClick={()=>setSection(key)}><Icon size={17}/>{label}</button>)}</nav>
 <div className="staff-account"><span>{name({firstName:user.nombre,lastName:user.apellido})||user.email}<small>{isAdmin?"Administrador":"Empleado"}</small></span><button onClick={onLogout} aria-label="Cerrar sesión"><LogOut size={18}/></button></div></aside>
 <main className="staff-main"><header><div><p>VELVET PAPER · PERSONAL</p><h1>{current}</h1></div><button onClick={()=>refresh(v=>v+1)} aria-label="Actualizar"><RefreshCw size={18}/></button></header>
 {error&&<p className="staff-error" role="alert">{error}</p>}
 {section==="resumen"&&data&&<ResumenPersonal data={data} onNavigate={setSection}/>}
 {section==="auditoria"&&<ActividadPersonal/>}
 {section==="reportes"&&data&&<ReportesPersonal data={data}/>}
 {section==="perfil"&&<div className="staff-card"><h2>{user.nombre} {user.apellido}</h2><p>{user.email}</p><p>{user.telefono}</p><p>{user.direccion}</p><p>{isAdmin?"Administrador":"Empleado"}</p><button onClick={()=>setSettings(true)}>Editar perfil y contraseña</button></div>}
 {section==="configuracion"&&<div className="staff-card"><h2>Cuenta</h2><button onClick={()=>setSettings(true)}>Editar perfil y contraseña</button>{isAdmin&&<><h2>QR de pago</h2><p>Selecciona una imagen PNG, JPG o WebP de hasta 2 MB.</p><input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files[0];if(!file)return;if(file.size>2000000){setError("La imagen supera 2 MB.");return}const reader=new FileReader();reader.onload=()=>guardarQr(reader.result).then(()=>setError("QR actualizado correctamente.")).catch(e=>setError(e.message));reader.readAsDataURL(file)}}/></>}</div>}
 {!["resumen","reportes","configuracion","perfil","auditoria"].includes(section)&&<>{["pedidos","cuadernos"].includes(section)&&<div className="staff-tools"><label>Estado <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="todos">Todos</option>{(section==="pedidos"?["PENDING","PAYMENT_REVIEW","CONFIRMED","PREPARING","READY","OUT_FOR_DELIVERY","DELIVERED","CANCELLED"]:["RECEIVED","REVIEWING","QUOTED","ACCEPTED","REJECTED","COMPLETED"]).map(v=><option key={v} value={v}>{labels[v]}</option>)}</select></label></div>}{section==="inventario"&&<div className="staff-tools"><label>Filtrar <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="todos">Todos</option><option value="bajo">Menos de 20 unidades</option><option value="agotado">Agotados</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>}<div className="staff-tools"><input placeholder="Buscar…" value={search} onChange={e=>setSearch(e.target.value)}/>{["personal","productos","categorias"].includes(section)&&<button onClick={addNew}>Crear</button>}</div>
 {!data&&!error&&<p>Cargando…</p>}<div className="staff-list">{rows.map(row=><article key={row.id}><div><strong>{row.title}</strong><small>{row.sub}</small></div><span>{row.badge}</span><b>{row.extra}</b>{!["auditoria","pedidos","cuadernos","estrellas"].includes(section)&&<button onClick={()=>handleRow(row)}>Gestionar</button>}
 {section==="pedidos"&&!["DELIVERED","CANCELLED"].includes(row.raw.status)&&<>
  <button onClick={()=>handleRow(row)}>Gestionar</button>
  {row.raw.payment?.method==="QR_TRANSFER"&&!["APPROVED","PAID"].includes(row.raw.payment.status)&&<button onClick={()=>registrarPago(row)}>Registrar pago</button>}
  {["CONFIRMED","PREPARING","READY","OUT_FOR_DELIVERY"].includes(row.raw.status)&&<button disabled={row.raw.payment?.method!=="PAY_ON_DELIVERY"&&!["APPROVED","PAID"].includes(row.raw.payment?.status)} title={row.raw.payment?.method!=="PAY_ON_DELIVERY"&&!["APPROVED","PAID"].includes(row.raw.payment?.status)?"Registra el pago primero":""} onClick={()=>completarPedido(row)}>Marcar entregado</button>}
 </>}
 {section==="cuadernos"&&!["COMPLETED","REJECTED"].includes(row.raw.status)&&<>
  {row.raw.freeReward&&<span>Premio canjeado</span>}
  <button onClick={()=>handleRow(row)}>Gestionar</button>
  {!row.raw.freeReward&&row.raw.starBalance>=50&&<button onClick={()=>canjearCuaderno(row)}>Canjear 50 estrellas</button>}
  <button onClick={()=>completarCuaderno(row)}>Cuaderno realizado</button>
 </>}
 {section==="estrellas"&&<button onClick={()=>handleRow(row)} disabled={Math.max(0,Number(row.raw.earned)-Number(row.raw.spent))<5}>Canjear</button>}
 {["productos","inventario"].includes(section)&&<button onClick={()=>setPhotoId(section==="productos"?row.raw.id:row.raw.product.id)}>Fotos</button>}
 {section==="cuadernos"&&<a href={"https://wa.me/"+String(row.raw.user?.phone||"").replace(/\D/g,"")} target="_blank" rel="noreferrer">WhatsApp</a>}
 {section==="pedidos"&&<details><summary>Ver detalle</summary><p>{row.raw.user?.phone} · {row.raw.addressSnapshot}</p><p>Pago {row.raw.payment?.status}</p>{row.raw.items.map(i=><p key={i.id}>{i.quantity} × {i.productSnapshot} · {i.variantSnapshot} · {money(i.subtotal)}</p>)}</details>}</article>)}</div>{data&&rows.length===0&&<p className="staff-hint">No hay registros para mostrar.</p>}</>}

 </main>{settings&&<AjustesCuenta user={user} onClose={()=>setSettings(false)} onUpdate={onUserUpdate}/>} {photoId&&<FotosProducto productId={photoId} onClose={()=>setPhotoId(null)} onSaved={()=>{setPhotoId(null);refresh(v=>v+1)}}/>}{dialog&&<div className="staff-overlay"><form className="staff-dialog" onSubmit={submit}><h2>{dialog.title}</h2>{dialog.info&&<p>{dialog.info}</p>}{dialog.fields.map(f=><label key={f.key}>{f.label}{f.type==="photos"?<input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={async e=>{try{const photos=await leerFotos(e.target.files);if(photos.length>4)throw Error("Máximo 4 fotos.");setValues(v=>({...v,photos}))}catch(e){setError(e.message)}}}/>:f.type==="select"||f.type==="bool"?<select required={f.key!=="paymentStatus"} value={values[f.key]??""} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))}>{f.type==="bool"?<><option value="true">Activo</option><option value="false">Inactivo</option></>:f.options?.map(([v,l])=><option key={v} value={v}>{l||"Sin cambio"}</option>)}</select>:<input type={f.type==="optionalPassword"?"password":f.type} min={f.key==="stock"?20:f.key==="price"?0.01:undefined} max={f.key==="stock"?300:undefined} step={f.key==="price"||f.key==="referencePrice"?"0.01":undefined} required={f.type!=="optionalPassword"&&f.key!=="description"&&f.key!=="staffNotes"&&f.key!=="imageUrl"} minLength={f.type==="password"||f.type==="optionalPassword"?9:undefined} value={values[f.key]??""} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))}/>}</label>)}
 {dialog.title.startsWith("Canjear premio")&&<p>Se descontarán {values.rewardId} estrellas del saldo del cliente.</p>}
 {error&&<p className="staff-error">{error}</p>}<div><button type="button" onClick={()=>{setDialog(null);setError("")}}>Cancelar</button><button disabled={busy}>Guardar</button></div></form></div>}</div>
}
