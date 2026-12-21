import {useEffect,useMemo,useState} from "react";

import {consultarPersonal} from "../api/personal.js";
import {descargarExcel} from "./excel.js";
export default function ReportesPersonal({data}){
 const [canjes,setCanjes]=useState([]),[type,setType]=useState("ventas"),[period,setPeriod]=useState("todos"),[inventory,setInventory]=useState([]),[error,setError]=useState("");
 useEffect(()=>{Promise.all([consultarPersonal("inventario"),consultarPersonal("canjes")]).then(([i,c])=>{setInventory(i);setCanjes(c)}).catch(e=>setError(e.message))},[]);
 const rows=useMemo(()=>{
  const now=new Date(),start=period==="mes"?new Date(now.getFullYear(),now.getMonth(),1):period==="semana"?new Date(Date.now()-7*86400000):new Date(0);
  const orders=(data.orders||[]).filter(o=>new Date(o.createdAt)>=start);
  if(type==="canjes")return [["Cliente","Premio","Estrellas","Personal","Fecha"],...canjes.filter(c=>new Date(c.createdAt)>=start).map(c=>[c.firstName+" "+c.lastName,c.rewardName,Number(c.rewardId),c.staffEmail,new Date(c.createdAt).toLocaleString("es-BO")])];
  if(type==="inventario")return [["Producto","Código","Stock","Precio Bs"],...inventory.map(i=>[i.product?.name,i.sku,i.stock,Number(i.price)])];
  if(type==="productos"){const map=new Map();orders.forEach(o=>o.items.forEach(i=>map.set(i.productSnapshot,(map.get(i.productSnapshot)||0)+i.quantity)));return [["Producto","Unidades vendidas"],...[...map.entries()].sort((a,b)=>b[1]-a[1])]}
  return [["Pedido","Fecha","Entrega","Total Bs"],...orders.map(o=>[o.number,new Date(o.createdAt).toLocaleDateString("es-BO"),o.deliveryType,Number(o.total)])];
 },[data,type,period,inventory,canjes]);
 function download(){descargarExcel(rows,type)}
 return <section className="staff-card report-panel"><div className="staff-tools"><label>Tipo <select value={type} onChange={e=>setType(e.target.value)}><option value="ventas">Ventas</option><option value="pedidos">Pedidos entregados</option><option value="productos">Productos vendidos</option><option value="inventario">Inventario actual</option><option value="canjes">Canjes de premios</option></select></label>
 <label>Periodo <select disabled={type==="inventario"} value={period} onChange={e=>setPeriod(e.target.value)}><option value="todos">Todo</option><option value="mes">Este mes</option><option value="semana">Últimos 7 días</option></select></label><button onClick={download}>Descargar Excel</button></div>
 {error&&<p>{error}</p>}<h2>Vista previa</h2><div className="report-table"><table><thead><tr>{rows[0].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.slice(1).map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>{rows.length===1&&<p>No hay datos para este periodo.</p>}</section>;
}
