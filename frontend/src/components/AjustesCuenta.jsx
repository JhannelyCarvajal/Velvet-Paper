import {useState} from "react";
import {X} from "lucide-react";
export default function AjustesCuenta({user,onClose,onUpdate}){
 const [form,setForm]=useState({firstName:user.nombre||"",lastName:user.apellido||"",phone:user.telefono||"",address:user.direccion||""});
 const [current,setCurrent]=useState(""),[password,setPassword]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const change=(key,value)=>setForm(f=>({...f,[key]:value}));
 async function save(e,security){
  e.preventDefault();setMessage("");
  if(security && (password.length<9 || password.length>100 || !/[A-Z]/.test(password) || !/[0-9]|[^\p{L}\p{N}]/u.test(password))){setMessage("La contraseña debe tener entre 9 y 100 caracteres, una mayúscula y un número o símbolo.");return}
  setBusy(true);
  try{
   const r=await fetch(security?"/api/ajustes/password":"/api/accounts/me",{method:"PATCH",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify(security?{current,password}:form)});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"No se pudo guardar.");
   if(!security)onUpdate?.(d.user);else{setCurrent("");setPassword("")}
   setMessage("Cambios guardados.");
  }catch(e){setMessage(e.message)}finally{setBusy(false)}
 }
 return <div className="modal-backdrop" style={{zIndex:600}} onMouseDown={onClose}><section className="staff-dialog account-settings" onMouseDown={e=>e.stopPropagation()}>
  <button className="settings-close" onClick={onClose} aria-label="Cerrar"><X size={18}/></button>
  <h2>Configuración de cuenta</h2><p>{user.email}</p>
  <form onSubmit={e=>save(e,false)}>
   {[["firstName","Nombre"],["lastName","Apellido"],["phone","Teléfono"],["address","Dirección"]].map(([key,label])=><label key={key}>{label}<input required value={form[key]} maxLength={key==="address"?150:key==="phone"?12:100} pattern={key==="phone"?"\\+591[0-9]{8}":undefined} onChange={e=>change(key,e.target.value)}/></label>)}
   <button disabled={busy}>Guardar perfil</button>
  </form>
  <form onSubmit={e=>save(e,true)}><h3>Cambiar contraseña</h3><label>Contraseña actual<input type="password" required value={current} onChange={e=>setCurrent(e.target.value)}/></label><label>Nueva contraseña<input type="password" autoComplete="new-password" required minLength={9} maxLength={100} value={password} onChange={e=>setPassword(e.target.value)}/></label><small>Entre 9 y 100 caracteres, una mayúscula y un número o símbolo.</small><button disabled={busy}>Actualizar contraseña</button></form>
  {message&&<p role="status">{message}</p>}
 </section></div>;
}
