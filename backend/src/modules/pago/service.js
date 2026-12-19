import { repository } from "./repository.js";

const fail = (message, status) => Object.assign(new Error(message), { status });
const IMAGE_DATA_URL = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export const service = {
  async getQr() {
    const config = await repository.getQr();
    return { qrImage: config?.qrImage || null };
  },

  async updateQr(qrImage) {
    if (typeof qrImage !== "string" || !IMAGE_DATA_URL.test(qrImage)) {
      throw fail("Carga una imagen QR válida en formato PNG, JPG o WebP.", 400);
    }
    if (qrImage.length > 2_800_000) {
      throw fail("La imagen QR supera el límite de 2 MB.", 413);
    }
    const saved = await repository.saveQr(qrImage);
    return { qrImage: saved.qrImage, updatedAt: saved.updatedAt };
  },
};
