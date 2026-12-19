const API_URL = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "No se pudo consultar la configuración de pago.");
  return data;
}

export const obtenerQrPago = () => request("/api/pago/qr");

// El servidor valida el rol ADMIN antes de aceptar este cambio.
export const actualizarQrPago = (qrImage) => request("/api/pago/qr", {
  method: "PUT",
  body: JSON.stringify({ qrImage }),
});
