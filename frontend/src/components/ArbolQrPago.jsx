import { useEffect, useState } from "react";
import { QrCode, TreePine } from "lucide-react";
import { obtenerQrPago } from "../api/pago.js";

export default function ArbolQrPago() {
  const [qrImage, setQrImage] = useState(null);
  const [showQr, setShowQr] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    obtenerQrPago()
      .then((data) => { if (alive) setQrImage(data.qrImage); })
      .catch(() => { if (alive) setError(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  return (
    <section className={`payment-tree ${showQr ? "is-open" : ""}`} aria-label="QR de pago de Velvet Paper">
      <div className="payment-tree-art" aria-hidden="true">
        <span className="tree-star star-one">✦</span>
        <span className="tree-star star-two">✧</span>
        <svg className="velvet-tree" viewBox="0 0 260 290" role="presentation">
          <defs>
            <linearGradient id="vpTrunk" x1="0" x2="1">
              <stop offset="0" stopColor="#3a0e19" />
              <stop offset=".55" stopColor="#9e3445" />
              <stop offset="1" stopColor="#4a1420" />
            </linearGradient>
            <radialGradient id="vpCanopy"><stop stopColor="#963246" /><stop offset="1" stopColor="#270d16" /></radialGradient>
          </defs>
          <path className="tree-trunk" d="M130 274 C119 224 134 195 127 165 C121 139 95 121 75 97 C108 105 124 122 135 145 C142 111 165 84 199 67 C179 103 169 128 157 158 C174 141 195 132 222 130 C198 148 174 167 154 191 C147 214 154 244 151 274Z" fill="url(#vpTrunk)" />
          <path d="M127 229 C105 208 85 201 58 200 C85 190 109 195 129 210 M150 224 C175 201 197 193 224 193 C197 185 173 191 150 207 M133 177 C110 156 92 146 67 145 C94 137 116 150 134 164 M156 169 C174 147 193 135 218 133" fill="none" stroke="#b44a59" strokeWidth="4" strokeLinecap="round" opacity=".72" />
          <g fill="url(#vpCanopy)" stroke="#c16a72" strokeOpacity=".48" strokeWidth="1.5">
            <circle cx="74" cy="97" r="24"/><circle cx="101" cy="75" r="27"/><circle cx="137" cy="57" r="31"/><circle cx="174" cy="62" r="27"/><circle cx="204" cy="83" r="23"/><circle cx="53" cy="128" r="18"/><circle cx="216" cy="119" r="19"/><circle cx="88" cy="133" r="22"/><circle cx="184" cy="131" r="23"/>
          </g>
          <g fill="#d8a0a3" opacity=".9"><circle cx="91" cy="66" r="2"/><circle cx="139" cy="43" r="2"/><circle cx="181" cy="56" r="2"/><circle cx="211" cy="103" r="2"/><circle cx="67" cy="119" r="2"/><circle cx="113" cy="91" r="1.7"/><circle cx="164" cy="99" r="1.7"/></g>
          <path d="M25 274 H235" stroke="#9f6870" strokeOpacity=".4" />
        </svg>
        <span className="tree-ground-glow" />
      </div>

      <div className="payment-tree-content">
        <p className="eyebrow">PAGO PARA RECOJO</p>
        <h3>{showQr ? "Escanea para pagar." : "Un pago, bajo nuestro árbol."}</h3>
        {showQr ? (
          <div className="payment-qr-panel" aria-live="polite">
            {loading ? <p>Consultando el QR de Velvet Paper…</p> : qrImage ? <img src={qrImage} alt="Código QR oficial para pagar a Velvet Paper" /> : <p className="qr-unavailable">{error ? "No se pudo cargar el QR. Inténtalo más tarde." : "El administrador aún no ha configurado el QR de pago. No realices transferencias hasta que esté disponible."}</p>}
            {qrImage && <small>El pago será revisado manualmente por el personal.</small>}
          </div>
        ) : (
          <p>Para confirmar que recogerás tu pedido, realiza el pago con el QR oficial. El personal verificará la transferencia antes de confirmar.</p>
        )}
        <button className="tree-toggle" type="button" onClick={() => setShowQr((value) => !value)}>
          {showQr ? <TreePine size={16} /> : <QrCode size={16} />}
          {showQr ? "Volver al árbol" : "Ver QR de pago"}
        </button>
      </div>
    </section>
  );
}
