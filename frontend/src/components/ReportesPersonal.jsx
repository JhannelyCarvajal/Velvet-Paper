import {useEffect,useMemo,useState} from "react";
import {zipSync,strToU8} from "fflate";
import {consultarPersonal} from "../api/personal.js";
const esc=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function excel(rows){
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const sheet=`<worksheet xmlns="${ns}"><cols><col min="1" max="8" width="26" customWidth="1"/></cols><sheetData>${rows.map((row,i)=>`<row r="${i+1}">${row.map((v,j)=>{const ref=String.fromCharCode(65+j)+(i+1);return typeof v==="number"?`<c r="${ref}"><v>${v}</v></c>`:`<c r="${ref}" t="inlineStr" s="${i===0?1:0}"><is><t>${esc(v)}</t></is></c>`}).join("")}</row>`).join("")}</sheetData></worksheet>`;
 const files={
  "[Content_Types].xml":'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
  "_rels/.rels":'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  "xl/workbook.xml":`<workbook xmlns="${ns}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Velvet Paper" sheetId="1" r:id="rId1"/></sheets></workbook>`,
  "xl/_rels/workbook.xml.rels":'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
  "xl/styles.xml":`<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF652439"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFill="1" applyFont="1"/></cellXfs></styleSheet>`,
  "xl/worksheets/sheet1.xml":sheet
 };
 return zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,strToU8(v)])));
}
export default function ReportesPersonal({data}){
 const [type,setType]=useState("ventas"),[period,setPeriod]=useState("todos"),[inventory,setInventory]=useState([]),[error,setError]=useState("");
 useEffect(()=>{consultarPersonal("inventario").then(setInventory).catch(e=>setError(e.message))},[]);
 const rows=useMemo(()=>{
  const now=new Date(),start=period==="mes"?new Date(now.getFullYear(),now.getMonth(),1):period==="semana"?new Date(Date.now()-7*86400000):new Date(0);
  const orders=(data.orders||[]).filter(o=>new Date(o.createdAt)>=start);
  if(type==="inventario")return [["Producto","Código","Stock","Precio Bs"],...inventory.map(i=>[i.product?.name,i.sku,i.stock,Number(i.price)])];
  if(type==="productos"){const map=new Map();orders.forEach(o=>o.items.forEach(i=>map.set(i.productSnapshot,(map.get(i.productSnapshot)||0)+i.quantity)));return [["Producto","Unidades vendidas"],...[...map.entries()].sort((a,b)=>b[1]-a[1])]}
  return [["Pedido","Fecha","Entrega","Total Bs"],...orders.map(o=>[o.number,new Date(o.createdAt).toLocaleDateString("es-BO"),o.deliveryType,Number(o.total)])];
 },[data,type,period,inventory]);
 function download(){const blob=new Blob([excel(rows)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Velvet-Paper-"+type+".xlsx";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 return <section className="staff-card report-panel"><div className="staff-tools"><label>Tipo <select value={type} onChange={e=>setType(e.target.value)}><option value="ventas">Ventas</option><option value="pedidos">Pedidos entregados</option><option value="productos">Productos vendidos</option><option value="inventario">Inventario actual</option></select></label>
 <label>Periodo <select disabled={type==="inventario"} value={period} onChange={e=>setPeriod(e.target.value)}><option value="todos">Todo</option><option value="mes">Este mes</option><option value="semana">Últimos 7 días</option></select></label><button onClick={download}>Descargar Excel</button></div>
 {error&&<p>{error}</p>}<h2>Vista previa</h2><div className="report-table"><table><thead><tr>{rows[0].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.slice(1).map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>{rows.length===1&&<p>No hay datos para este periodo.</p>}</section>;
}
