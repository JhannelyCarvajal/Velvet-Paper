import { useEffect, useRef } from 'react';
import { iniciarEstanteria } from './estanteriaMotor.js';
import './Estanteria.css';

// Número de WhatsApp de la tienda: código de país + número, sin "+" ni espacios (Bolivia = 591).
// Puedes definirlo en frontend/.env como VITE_WHATSAPP_NUMBER=591XXXXXXXX
const WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMBER || '59177734332';

export default function Estanteria({ onBack }) {
  const root = useRef(null);

  useEffect(() => {
    let alive=true, cleanup;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    root.current.focus({ preventScroll: true });
    fetch("/api/planes-cuaderno/catalogo").then(r=>r.json()).catch(()=>({planes:[]})).then(({planes})=>{
      if(alive&&root.current) cleanup=iniciarEstanteria(root.current,{onBack,whatsapp:WHATSAPP,configPlanes:planes||[]});
    });
    return () => { alive=false; cleanup?.(); document.body.style.overflow = prev; };
  }, []);

  return (
    <div className="vp-est" ref={root} tabIndex={-1}>
      <div id="grain"></div>
      <header className="top">
        <button className="lbl bx" id="back">Volver a la tienda</button>
        <div className="logo"><b>Velvet Paper</b><span>CUADERNOS PERSONALIZADOS</span></div>
        <span className="lbl">Papelería · La Paz</span>
      </header>
      <nav className="tabs" aria-label="Materiales" id="tabs"><span id="ind"></span></nav>
      <section id="shelf" aria-label="Estantería de planes"><div id="stage"></div></section>
      <button id="ring" aria-label="Abrir plan"><svg viewBox="0 0 12 12"><path d="M1 0l11 6-11 6z" /></svg></button>
      <div id="cap" aria-live="polite"><div className="m" id="c1"></div><div className="m" id="c2"></div><div className="m" id="c3"></div></div>
      <button className="arr" id="pv" style={{ left: 20 }} aria-label="Anterior"><svg viewBox="0 0 18 10"><path d="M5 1L1 5l4 4M1 5h16" /></svg></button>
      <button className="arr" id="nx" style={{ right: 20 }} aria-label="Siguiente"><svg viewBox="0 0 18 10"><path d="M13 1l4 4-4 4M17 5H1" /></svg></button>
      <div className="foot lbl"><span>© Velvet Paper. Todos los derechos reservados.</span><span>La Paz, Bolivia</span></div>

      <section className="detail" id="det" role="dialog" aria-modal="true" aria-label="Detalle del plan">
        <button className="lbl bx cl" id="cl">Cerrar</button>
        <div className="logo"><b>Velvet Paper</b><span>CUADERNOS PERSONALIZADOS</span></div>
        <div className="txt">
          <div className="m lbl" id="dsub"><span></span></div>
          <div className="m" id="dnm"><h1 id="dn" style={{ margin: 0 }}></h1></div>
          <div className="m lbl" id="dm"><span></span></div>
          <div className="m"><p id="dd" style={{ margin: 0 }}></p></div>
          <div className="m"><div className="stk"><b className="lbl">Stickers de regalo</b><div className="chips" id="dchips"></div><p id="dst"></p></div></div>
          <div className="m pad"><div className="opts">
            <div className="grp"><span className="lbl">Tamaño</span>
              <div className="seg" id="sz" role="group" aria-label="Tamaño">
                <button className="lbl" data-v="A4">A4</button><button className="lbl" data-v="Carta">Carta</button><button className="lbl" data-v="Oficio">Oficio</button>
              </div></div>
            <div className="grp"><span className="lbl">Hojas</span>
              <div className="step"><button id="pm" aria-label="Menos hojas">−</button><input id="pg" type="number" min="50" max="150" inputMode="numeric" aria-label="Cantidad de hojas" /><button id="pp" aria-label="Más hojas">+</button></div>
              <small>De 50 a 150 hojas</small></div>
          </div></div>
          <div className="m pad"><button id="buy" className="lbl"><span>Pedir por WhatsApp</span><span aria-hidden="true">→</span></button></div>
        </div>
        <div className="art"><svg id="artsvg" viewBox="0 0 474 846" aria-hidden="true">
          <defs><filter id="vpink" filterUnits="userSpaceOnUse" x="-200" y="-200" width="874" height="1246"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="120" xChannelSelector="R" yChannelSelector="G" /></filter>
            <mask id="vpim" maskUnits="userSpaceOnUse" x="-200" y="-200" width="874" height="1246"><g filter="url(#vpink)" fill="#fff" id="blobs"></g></mask></defs>
          <g mask="url(#vpim)" id="art"></g></svg></div>
      </section>
      <div id="cur"><div className="rg"></div><div className="dt"></div><div className="lb">ABRIR<br />OPEN</div></div>
    </div>
  );
}
