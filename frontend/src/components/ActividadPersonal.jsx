import {useEffect,useMemo,useState} from "react";
import {consultarPersonal} from "../api/personal.js";
import {descargarExcel} from "./excel.js";
export default function ActividadPersonal(){
 const [period,setPeriod]=useState("todos"),[search,setSearch]=useState(""),[rows,setRows]=useState([]),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 useEffect(()=>{let live=true;setLoading(true);setError("");consultarPersonal("auditoria?periodo="+period)
  .then(r=>{if(live)setRows(r)}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[period]);
 const filtered=useMemo(()=>rows.filter(r=>[r.action,r.email,r.target].join(" ").toLowerCase().includes(search.toLowerCase())),[rows,search]);
 const date=v=>new Date(v).toLocaleString("es-BO");
 function download(){descargarExcel([["Fecha","Acción","Personal","Referencia"],...filtered.map(r=>[date(r.created_at),r.action,r.email,r.target])],"actividad-"+period)}
 return <section className="staff-card report-panel"><div className="staff-tools">
  <label>Periodo <select value={period} onChange={e=>setPeriod(e.target.value)}>
   {[["todos","Todo"],["semana","Última semana"],["mes","Último mes"],["tres","Últimos 3 meses"],["seis","Últimos 6 meses"],["anio","Último año"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}
  </select></label><button disabled={loading||!filtered.length} onClick={download}>Descargar Excel</button></div>
  <div className="staff-tools"><input placeholder="Buscar acción, personal o referencia" value={search} onChange={e=>setSearch(e.target.value)}/></div>
  {error&&<p role="alert" className="staff-error">{error}</p>}{loading?<p>Cargando…</p>:<><p>{filtered.length} registros</p>
  <div className="report-table"><table><thead><tr><th>Fecha</th><th>Acción</th><th>Personal</th><th>Referencia</th></tr></thead>
  <tbody>{filtered.map(r=><tr key={String(r.id)}><td>{date(r.created_at)}</td><td>{r.action}</td><td>{r.email}</td><td>{r.target}</td></tr>)}</tbody></table></div>
  {!filtered.length&&<p>No hay actividad para este filtro.</p>}</>}
 </section>;
}
