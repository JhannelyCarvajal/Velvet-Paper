async function request(path, method="GET", body) {
  const response=await fetch(path,{method,credentials:"include",headers:{"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error||"No se pudo completar la operación.");
  return data;
}
export const consultarPersonal=section=>request("/api/personal/"+section);
export const crearPersonal=(section,data)=>request("/api/personal/"+section,"POST",data);
export const editarPersonal=(section,id,data)=>request("/api/personal/"+section+"/"+id,"PATCH",data);
export const guardarQr=qrImage=>request("/api/pago/qr","PUT",{qrImage});
