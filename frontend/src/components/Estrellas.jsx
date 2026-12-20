import {useEffect,useState} from "react";
import {Star,X} from "lucide-react";
export default function Estrellas(){
 const [open,setOpen]=useState(false),[data,setData]=useState(null),[error,setError]=useState("");
 useEffect(()=>{
  let active=true;
  const refresh=()=>fetch("/api/ajustes/estrellas",{credentials:"include"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(active){setData(d);setError("")}}).catch(()=>{if(active)setError("No se pudieron consultar las estrellas.")});
  refresh(); window.addEventListener("focus",refresh); const timer=setInterval(refresh,30000);
  return ()=>{active=false;clearInterval(timer);window.removeEventListener("focus",refresh)};
 },[]);
 const balance=Math.max(0,(data?.earned||0)-(data?.spent||0));
 const next=data?.rewards?.find(r=>r.id>balance);
 return <><button className="star-badge" onClick={()=>setOpen(true)} aria-label="Mis estrellas"><Star size={17} fill="currentColor"/>{balance}</button>
 {open&&<div className="modal-backdrop" style={{zIndex:600}} onMouseDown={()=>setOpen(false)}><section className="staff-dialog account-settings" onMouseDown={e=>e.stopPropagation()}><button className="settings-close" onClick={()=>setOpen(false)}><X size={18}/></button><h2>Estrellas Velvet</h2><p>Acumulaste {data?.earned||0} estrellas y tienes {balance} disponibles.</p>
 <p>Cada compra pagada o entregada de Bs 20 o más suma una estrella. Los pedidos cancelados no cuentan. Los cuadernos personalizados completados por más de Bs 25 también suman una.</p>
 {next?<p>Te faltan {next.id-balance} estrellas para {next.name}.</p>:<p>Alcanzaste el último premio disponible.</p>}
 {next&&<progress max={next.id} value={balance}/>}
 {data?.rewards?.map(r=><p key={r.id}>✦ {r.id} estrellas · {r.name}</p>)}{error&&<p>{error}</p>}</section></div>}</>;
}
