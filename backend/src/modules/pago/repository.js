import {prisma} from "../../config/prisma.js";
export const repository={
  async getQr(){
    const rows=await prisma.$queryRaw`SELECT qr_image AS "qrImage", updated_at AS "updatedAt" FROM payment_configuration WHERE id=1`;
    return rows[0]||null;
  },
  async saveQr(qrImage){
    const rows=await prisma.$queryRaw`INSERT INTO payment_configuration(id,qr_image) VALUES (1,${qrImage}) ON CONFLICT(id) DO UPDATE SET qr_image=EXCLUDED.qr_image,updated_at=now() RETURNING qr_image AS "qrImage",updated_at AS "updatedAt"`;
    return rows[0];
  }
};
