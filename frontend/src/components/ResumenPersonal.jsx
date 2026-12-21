const money=n=>"Bs "+Number(n||0).toFixed(2);
const status={PENDING:"Pendiente",PAYMENT_REVIEW:"Revisar pago",CONFIRMED:"Confirmado",PREPARING:"Preparando",READY:"Listo",OUT_FOR_DELIVERY:"En reparto",DELIVERED:"Entregado",CANCELLED:"Cancelado"};
export default function ResumenPersonal({data,onNavigate}){
 const max=Math.max(1,...(data.days||[]).map(d=>d.total));
 return <div className="dashboard-personal">
  <div className="staff-stats">{[["Pedidos abiertos",data.pending],["Stock bajo",data.low],["Cuadernos recibidos",data.requests],["Clientes activos",data.customers]].map(([k,v])=><article key={k}><small>{k}</small><strong>{v??0}</strong></article>)}</div>
  <div className="dashboard-grid"><section className="staff-card"><h2>Ventas de la semana</h2><p>{money(data.todayTotal)} hoy · {data.todayCount} pedidos pagados o entregados</p>
   <div className="dashboard-bars">{(data.days||[]).map(d=><div key={d.date} title={money(d.total)}><span>{money(d.total)}</span><i style={{height:Math.max(3,d.total/max*110)+"px"}}/><small>{new Date(d.date).toLocaleDateString("es-BO",{weekday:"short"})}</small></div>)}</div>
  </section><section className="staff-card"><h2>Operaciones</h2><p>{data.delivered} pedidos entregados en total</p><p>{data.notebooks} cuadernos completados hoy</p>
   <div className="dashboard-links">{[["pedidos","Ver pedidos"],["inventario","Revisar inventario"],["cuadernos","Ver cuadernos"]].map(([k,l])=><button key={k} onClick={()=>onNavigate(k)}>{l}</button>)}</div>
  </section></div>
  <div className="dashboard-grid"><section className="staff-card"><h2>Pedidos recientes</h2>{(data.recent||[]).map(o=><p key={o.number}>{o.number} · {status[o.status]||o.status} · {money(o.total)}</p>)}</section>
   <section className="staff-card"><h2>Productos destacados de la semana</h2>{data.products?.length?data.products.map(([p,n])=><p key={p}>{p} · {n} unidades</p>):<p>Sin ventas esta semana.</p>}</section></div>
 </div>;
}
