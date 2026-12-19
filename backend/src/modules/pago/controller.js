import { service } from "./service.js";

export async function getQr(_req, res, next) {
  try { res.json(await service.getQr()); } catch (error) { next(error); }
}

export async function updateQr(req, res, next) {
  try { res.json(await service.updateQr(req.body?.qrImage)); } catch (error) { next(error); }
}
