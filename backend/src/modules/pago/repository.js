import { prisma } from "../../config/prisma.js";

const CONFIG_ID = 1;

export const repository = {
  getQr: () => prisma.paymentConfiguration.findUnique({ where: { id: CONFIG_ID } }),
  saveQr: (qrImage) => prisma.paymentConfiguration.upsert({
    where: { id: CONFIG_ID },
    create: { id: CONFIG_ID, qrImage },
    update: { qrImage },
  }),
};
