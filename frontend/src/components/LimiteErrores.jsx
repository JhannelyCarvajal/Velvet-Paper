import {Component} from "react";
export default class LimiteErrores extends Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){
  if(this.state.failed)return <main className="staff-shell"><section className="staff-main"><h1>No se pudo mostrar esta sección</h1><p>Recarga la página para recuperar la sesión.</p><button onClick={()=>window.location.reload()}>Recargar página</button></section></main>;
  return this.props.children;
 }
}
