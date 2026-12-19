const API_URL = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error("No se pudo conectar con la API Velvet Paper. Revisa que el backend esté ejecutándose en el puerto 4000.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "No se pudo completar la solicitud.");
  return data;
}

export const obtenerCuenta = () => request("/api/accounts/me");
export const iniciarSesion = (email, password) => request("/api/accounts/login", {
  method: "POST", body: JSON.stringify({ email, password }),
});
export const registrarCuenta = (values) => request("/api/accounts/register", {
  method: "POST", body: JSON.stringify({ ...values, acceptTerms: true }),
});
export const verificarCorreo = (token) => request("/api/accounts/verify", {
  method: "POST", body: JSON.stringify({ token }),
});
export const cerrarSesion = () => request("/api/accounts/logout", { method: "POST" });
