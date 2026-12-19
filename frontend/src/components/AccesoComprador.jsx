import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { iniciarSesion, registrarCuenta } from "../api/cuentas.js";

export default function AccesoComprador({ mode, setMode, onClose, onSuccess }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      if (mode === "register") {
        const { phoneNational, ...registration } = values;
        const result = await registrarCuenta({ ...registration, phone: `+591${phoneNational}` });
        setNotice(result.message || "Cuenta creada. Ya puedes iniciar sesión.");
        setMode("login");
      } else {
        const result = await iniciarSesion(values.email, values.password);
        onSuccess(result.user);
      }
    } catch (exception) {
      setError(exception.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop auth-backdrop" onMouseDown={onClose}>
      <section className="auth-modal auth-panel" onMouseDown={(event) => event.stopPropagation()} aria-labelledby="auth-title">
        <button className="modal-close" onClick={onClose} aria-label="Cerrar"><X /></button>
        <p className="eyebrow dark">VELVET PAPER · CUENTA DE COMPRADOR</p>
        <h2 id="auth-title">{mode === "register" ? <>Crea tu <em>espacio.</em></> : <>Qué bueno <em>verte.</em></>}</h2>
        <p className="auth-intro">{mode === "register" ? "Regístrate para guardar tus favoritos y realizar pedidos." : "Inicia sesión para continuar con tu compra."}</p>
        <div className="auth-tabs" role="tablist" aria-label="Acceso de comprador">
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""} onClick={() => { setError(""); setNotice(""); setMode("login"); }}>Iniciar sesión</button>
          <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => { setError(""); setNotice(""); setMode("register"); }}>Registrarse</button>
        </div>
        <form className="auth-form" onSubmit={submit}>
          {mode === "register" && <>
            <div className="auth-row"><label>Nombre<input name="firstName" autoComplete="given-name" required maxLength="100" pattern="[\p{L} '\u2019-]+" title="Escribe solo letras." /></label><label>Apellido<input name="lastName" autoComplete="family-name" required maxLength="100" pattern="[\p{L} '\u2019-]+" title="Escribe solo letras." /></label></div>
            <label>Teléfono<span className="phone-field"><span className="phone-prefix">+591</span><input name="phoneNational" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="77734332" required maxLength={8} pattern="[0-9]{8}" title="Escribe los 8 números de tu teléfono." onInput={(event) => { event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "").slice(0, 8); }} /></span><small>Ingresa los ocho números después del prefijo.</small></label>
            <label>Dirección<input name="address" autoComplete="street-address" required maxLength="150" placeholder="Máximo 150 caracteres" /></label>
          </>}
          <label>Correo electrónico<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="tu@correo.com" /></label>
          <label>Contraseña<input name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={mode === "register" ? 9 : 1} pattern={mode === "register" ? "(?=.*[A-Z])(?=.*(?:[0-9]|[^\\p{L}\\p{N}])).{9,}" : undefined} title="Mínimo 9 caracteres, una mayúscula y un número o símbolo." />{mode === "register" && <small>Mínimo 9 caracteres, una mayúscula y un número o símbolo.</small>}</label>
          {mode === "register" && <label className="auth-consent"><input name="acceptTerms" type="checkbox" required />Acepto las condiciones de uso de Velvet Paper.</label>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          {notice && <p className="auth-notice" role="status">{notice}</p>}
          <button className="btn-dark full auth-submit" type="submit" disabled={busy}>{busy ? "Un momento…" : mode === "register" ? "Crear cuenta" : "Iniciar sesión"}<ArrowRight size={15}/></button>
        </form>
      </section>
    </div>
  );
}
