import {useEffect,useState} from "react";
import {editarPersonal} from "../api/personal.js";
export function leerFotos(files){
 return Promise.all(Array.from(files).map(file=>new Promise((resolve,reject)=>{
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>500000)return reject(Error("Usa JPG, PNG o WebP de hasta 500 KB por foto."));
  const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error("No se pudo leer la foto."));reader.readAsDataURL(file);
 })));
}
export default function FotosProducto({productId,onClose,onSaved}){
 const [images,setImages]=useState([]),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{fetch("/api/personal/imagenes/"+productId,{credentials:"include"}).then(r=>{if(!r.ok)throw Error("No se pudieron cargar las fotos.");return r.json()}).then(d=>setImages(d.images)).catch(e=>setError(e.message))},[productId]);
 async function add(e){try{const next=await leerFotos(e.target.files);if(images.length+next.length>4)throw Error("Máximo 4 fotos.");setImages(v=>[...v,...next]);setError("")}catch(e){setError(e.message)}}
 async function save(){setBusy(true);try{await editarPersonal("imagenes",productId,{images});onSaved()}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <div className="staff-overlay"><section className="staff-dialog"><h2>Fotos del producto</h2><p>Hasta 4 fotos. La primera será la portada.</p>
 <input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={add}/>
 <div className="photo-previews">{images.map((src,i)=><div key={i}><img src={src} alt={"Foto "+(i+1)}/><button onClick={()=>setImages(v=>v.filter((_,j)=>i!==j))}>Quitar</button></div>)}</div>
 {error&&<p className="staff-error">{error}</p>}<div><button onClick={onClose}>Cancelar</button><button disabled={busy||!images.length} onClick={save}>Guardar fotos</button></div></section></div>;
}
