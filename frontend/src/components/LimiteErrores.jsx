import {Component} from "react";
export default class LimiteErrores extends Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(error){console.error("Error de interfaz",error)}
 render(){
  if(this.state.failed)return <main className="error-recuperable"><h1>No se pudo mostrar esta sección</h1><p>Intenta volver a abrir el sistema.</p><button onClick={()=>this.setState({failed:false})}>Reintentar</button></main>;
  return this.props.children;
 }
}
