import * as service from "./service.js";
const handle = fn => async (req, res, next) => {
  try { res.json(await fn(req)); } catch (error) { next(error); }
};
export const resumen = handle(req => service.resumen(req.user));
export const listar = handle(req => service.listar(req.user, req.params.section, req.query));
export const crear = handle(req => service.crear(req.user, req.params.section, req.body));
export const actualizar = handle(req => service.actualizar(req.user, req.params.section, req.params.id, req.body));
